import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { onlineConfigured } from '../online/config';
import { currentProfile, forgetAccountCache, guestData, hasProgress, importGuestStats, normalize, switchProfile, type AppData } from '../store/store';
import { guestEvents, importEvents, switchTrainingAccount, type EventsTable } from '../training/db';

/**
 * Comptes Coach Hold'em (Supabase Auth, e-mail et mot de passe) : chaque joueur retrouve ses
 * exercices, statistiques, points faibles et réglages sur tous ses appareils, séparés de ceux des
 * autres. Sans compte, tout reste enregistré sur l'appareil, comme avant.
 */

export interface Account {
  id: string;
  email: string;
  name: string;
}

export interface AccountState {
  /** « indisponible » : version sans serveur (page autonome). */
  status: 'chargement' | 'invite' | 'connecte' | 'indisponible';
  account: Account | null;
  /** Progression trouvée sur l'appareil, à proposer d'importer dans un compte encore vide. */
  importable: { answers: number; hands: number; events: number } | null;
  /** Dernier enregistrement dans le compte en échec (hors ligne…). */
  syncError: boolean;
}

export const accountsAvailable = onlineConfigured;

let state: AccountState = {
  status: accountsAvailable ? 'chargement' : 'indisponible',
  account: null,
  importable: null,
  syncError: false,
};
const listeners = new Set<() => void>();
const set = (patch: Partial<AccountState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

export function useAccount(): AccountState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export const getAccount = () => state.account;

export class AccountError extends Error {}

let sbPromise: Promise<SupabaseClient> | null = null;
/** Le client Supabase n'est chargé qu'au besoin (il ne ralentit pas l'ouverture de l'application). */
function client(): Promise<SupabaseClient> {
  if (!sbPromise) sbPromise = import('../online/client').then((m) => m.supabase());
  return sbPromise;
}

// ——— Enregistrement des statistiques et réglages dans le compte (différé, groupé) ———

let pending: AppData | null = null;
let timer: number | undefined;

function scheduleSync(d: AppData) {
  pending = d;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void flush(), 1200);
}

async function flush() {
  const uid = state.account?.id;
  const d = pending;
  if (!uid || !d) return;
  pending = null;
  const sb = await client();
  const { error } = await sb.from('profiles').update({ data: d, updated_at: new Date().toISOString() }).eq('user_id', uid);
  if (error) {
    // Hors ligne ou serveur indisponible : on réessaie un peu plus tard (sauf si plus récent en attente).
    pending = pending ?? d;
    set({ syncError: true });
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void flush(), 10_000);
  } else if (state.syncError) {
    set({ syncError: false });
  }
}

if (typeof document !== 'undefined') {
  // En quittant la page ou en changeant d'onglet : on enregistre sans attendre.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && pending) void flush();
  });
}

// ——— Session ———

let currentUid: string | null = null;

async function apply(session: Session | null) {
  const sb = await client();
  const user = session?.user;
  // Les sessions anonymes (invités du jeu en ligne) ne sont pas des comptes.
  if (!user || user.is_anonymous) {
    const shown = currentUid ?? currentProfile();
    if (shown) {
      if (currentUid) await flush();
      forgetAccountCache(shown);
      currentUid = null;
      switchProfile(null, null, null);
      await switchTrainingAccount(null, null);
    }
    set({ status: 'invite', account: null, importable: null, syncError: false });
    return;
  }
  if (currentUid === user.id) return;
  currentUid = user.id;
  const { data: profile } = await sb.from('profiles').select('name, data').eq('user_id', user.id).maybeSingle();
  const metaName = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : '';
  const name = (profile?.name as string | undefined) || metaName || (user.email ?? 'Joueur').split('@')[0].slice(0, 20);
  if (!profile) await sb.from('profiles').insert({ user_id: user.id, name });
  const remote = (profile?.data as Partial<AppData> | undefined) ?? null;
  const accountEmpty = !hasProgress(normalize(remote));
  switchProfile(user.id, remote, scheduleSync);
  await switchTrainingAccount(sb as unknown as EventsTable, user.id);
  // Compte encore vide et progression sur l'appareil : on proposera de la reprendre.
  let importable: AccountState['importable'] = null;
  if (accountEmpty) {
    const g = guestData();
    const events = (await guestEvents()).length;
    const answers = Object.values(g.quizzes).reduce((a, q) => a + q.attempts, 0);
    if (answers || g.play.hands || events) importable = { answers, hands: g.play.hands, events };
  }
  set({ status: 'connecte', account: { id: user.id, email: user.email ?? '', name }, importable, syncError: false });
}

let started = false;

/** Au démarrage : retrouve la session enregistrée dans le navigateur et suit ses changements. */
export async function initAccount() {
  if (started || !accountsAvailable) return;
  started = true;
  try {
    const sb = await client();
    const { data } = await sb.auth.getSession();
    await apply(data.session);
    sb.auth.onAuthStateChange((event, session) => {
      // Pas d'appel Supabase directement dans ce rappel (recommandation de la bibliothèque).
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') window.setTimeout(() => void apply(session), 0);
    });
  } catch {
    set({ status: 'invite' });
  }
}

function frenchError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-mail ou mot de passe incorrect.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Un compte existe déjà avec cet e-mail : connectez-vous.';
  if (m.includes('email not confirmed')) return 'Confirmez d’abord votre adresse e-mail (lien reçu par e-mail).';
  if (m.includes('password') && (m.includes('at least') || m.includes('weak') || m.includes('short')))
    return 'Mot de passe trop faible : au moins 6 caractères (8 ou plus conseillés).';
  if (m.includes('invalid') && m.includes('email')) return 'Adresse e-mail invalide.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Trop de tentatives : réessayez dans quelques minutes.';
  if (m.includes('signups not allowed') || m.includes('signup is disabled')) return 'Les inscriptions sont fermées sur ce serveur.';
  if (m.includes('fetch') || m.includes('network')) return 'Serveur injoignable : vérifiez votre connexion.';
  return 'L’opération a échoué. Réessayez dans un instant.';
}

const cleanName = (name: string) =>
  name
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);

/** Création de compte. Renvoie « confirmer » si le serveur exige de valider l'e-mail d'abord. */
export async function signUp(email: string, password: string, name: string): Promise<'connecte' | 'confirmer'> {
  const pseudo = cleanName(name);
  if (!pseudo) throw new AccountError('Choisissez un pseudo.');
  const sb = await client();
  const { data: cur } = await sb.auth.getSession();
  // Une session anonyme (jeu en ligne en invité) est remplacée par le compte.
  if (cur.session?.user.is_anonymous) await sb.auth.signOut();
  const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { data: { name: pseudo } } });
  if (error) throw new AccountError(frenchError(error.message));
  if (!data.session) return 'confirmer';
  await apply(data.session);
  return 'connecte';
}

export async function signIn(email: string, password: string) {
  const sb = await client();
  const { data: cur } = await sb.auth.getSession();
  if (cur.session?.user.is_anonymous) await sb.auth.signOut();
  const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new AccountError(frenchError(error.message));
  await apply(data.session);
}

export async function signOut() {
  const sb = await client();
  await flush();
  await sb.auth.signOut();
  await apply(null);
}

export async function rename(name: string) {
  const pseudo = cleanName(name);
  const uid = state.account?.id;
  if (!pseudo) throw new AccountError('Choisissez un pseudo.');
  if (!uid) return;
  const sb = await client();
  const { error } = await sb.from('profiles').update({ name: pseudo }).eq('user_id', uid);
  if (error) throw new AccountError(frenchError(error.message));
  set({ account: { ...state.account!, name: pseudo } });
}

/** Reprend dans le compte la progression enregistrée sur cet appareil sans compte. */
export async function importDeviceProgress() {
  if (!state.account) return;
  importGuestStats();
  await importEvents(await guestEvents());
  set({ importable: null });
}

export function dismissImport() {
  set({ importable: null });
}
