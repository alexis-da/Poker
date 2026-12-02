import { useSyncExternalStore } from 'react';

/**
 * Petit magasin persistant (localStorage) pour les statistiques et les réglages.
 * Si le stockage est indisponible (navigation privée…), tout fonctionne en mémoire.
 */
export type QuizId = 'preflop' | 'outs' | 'potodds' | 'winner' | 'equity';

export interface QuizStats {
  attempts: number;
  correct: number;
  streak: number;
  bestStreak: number;
  /** Derniers résultats (true = bonne réponse), 50 au plus. */
  recent: boolean[];
}

export interface PlayStats {
  hands: number;
  handsWon: number;
  /** Gain net cumulé en BB. */
  netBB: number;
  vpip: number;
  pfr: number;
  sawFlop: number;
  showdowns: number;
  showdownsWon: number;
  /** Gain cumulé en BB après chaque main (300 dernières). */
  curve: number[];
  coach: { bon: number; discutable: number; erreur: number };
  biggestPotBB: number;
}

export interface Settings {
  fourColor: boolean;
  /** « lisible » : gros index façon salles en ligne ; « illustre » : cartes traditionnelles. */
  cardStyle: 'lisible' | 'illustre';
  /** Thème : celui du système (ou de la page hôte), clair ou sombre. */
  appearance: 'system' | 'light' | 'dark';
  botSpeed: 'lent' | 'normal' | 'rapide';
  coachMode: 'visible' | 'apres' | 'off';
  opponents: number;
  startingBB: number;
  autoNext: boolean;
  /** Votre main reste de dos (écran visible par d'autres) ; on la regarde en maintenant dessus. */
  hideCards: boolean;
}

export interface AppData {
  version: 1;
  play: PlayStats;
  quizzes: Record<QuizId, QuizStats>;
  settings: Settings;
}

const KEY = 'poker-coach:v1';

const emptyQuiz = (): QuizStats => ({ attempts: 0, correct: 0, streak: 0, bestStreak: 0, recent: [] });

export const emptyPlay = (): PlayStats => ({
  hands: 0,
  handsWon: 0,
  netBB: 0,
  vpip: 0,
  pfr: 0,
  sawFlop: 0,
  showdowns: 0,
  showdownsWon: 0,
  curve: [],
  coach: { bon: 0, discutable: 0, erreur: 0 },
  biggestPotBB: 0,
});

export const defaultSettings = (): Settings => ({
  fourColor: true,
  cardStyle: 'lisible',
  appearance: 'system',
  botSpeed: 'normal',
  coachMode: 'visible',
  opponents: 5,
  startingBB: 100,
  autoNext: false,
  hideCards: false,
});

function fresh(): AppData {
  return {
    version: 1,
    play: emptyPlay(),
    quizzes: { preflop: emptyQuiz(), outs: emptyQuiz(), potodds: emptyQuiz(), winner: emptyQuiz(), equity: emptyQuiz() },
    settings: defaultSettings(),
  };
}

/** Complète une sauvegarde (locale ou du compte) avec les valeurs par défaut. */
export function normalize(parsed: Partial<AppData> | null | undefined): AppData {
  const base = fresh();
  if (!parsed || typeof parsed !== 'object') return base;
  return {
    version: 1,
    play: { ...base.play, ...parsed.play, coach: { ...base.play.coach, ...parsed.play?.coach } },
    quizzes: Object.fromEntries(
      (Object.keys(base.quizzes) as QuizId[]).map((k) => [k, { ...base.quizzes[k], ...parsed.quizzes?.[k] }]),
    ) as Record<QuizId, QuizStats>,
    settings: { ...base.settings, ...parsed.settings },
  };
}

function load(key: string): AppData {
  try {
    const raw = localStorage.getItem(key);
    return normalize(raw ? (JSON.parse(raw) as Partial<AppData>) : null);
  } catch {
    return fresh();
  }
}

/**
 * Profil en cours : l'invité (sauvegarde de l'appareil) ou un compte. Pour un compte, la sauvegarde
 * locale n'est qu'un cache ; chaque modification est aussi transmise au compte par `remoteSync`.
 */
const LAST_ACCOUNT = `${KEY}:dernier-compte`;
const accountKey = (uid: string) => `${KEY}:compte:${uid}`;

function lastAccount(): string | null {
  try {
    return localStorage.getItem(LAST_ACCOUNT);
  } catch {
    return null;
  }
}

// Au démarrage, le dernier compte connecté sur l'appareil s'affiche tout de suite (depuis son cache),
// le temps que la session soit vérifiée.
let profileUid: string | null = lastAccount();
let storageKey = profileUid ? accountKey(profileUid) : KEY;
let remoteSync: ((d: AppData) => void) | null = null;
let data: AppData = load(storageKey);
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Stockage indisponible : on garde les données en mémoire.
  }
  remoteSync?.(data);
}

/** A-t-on déjà joué ou fait des exercices ? */
export function hasProgress(d: AppData): boolean {
  return d.play.hands > 0 || Object.values(d.quizzes).some((q) => q.attempts > 0);
}

/** Progression enregistrée sur cet appareil sans compte. */
export function guestData(): AppData {
  return storageKey === KEY ? data : load(KEY);
}

/**
 * Passe sur le profil d'un compte (données du compte, ou cache de l'appareil si le compte est vide)
 * ou revient à l'invité (`uid` null). Un nouveau compte garde les réglages de l'appareil.
 */
export function switchProfile(uid: string | null, remote: Partial<AppData> | null, sync: ((d: AppData) => void) | null) {
  profileUid = uid;
  try {
    if (uid) localStorage.setItem(LAST_ACCOUNT, uid);
    else localStorage.removeItem(LAST_ACCOUNT);
  } catch {
    // stockage indisponible
  }
  if (uid === null) {
    storageKey = KEY;
    remoteSync = null;
    data = load(KEY);
  } else {
    const fromAccount = remote && Object.keys(remote).length ? normalize(remote) : null;
    storageKey = accountKey(uid);
    remoteSync = null;
    data = fromAccount ?? { ...fresh(), settings: load(KEY).settings };
    save();
    remoteSync = sync;
  }
  emit();
}

/** Compte dont la progression est affichée (null : invité). */
export function currentProfile(): string | null {
  return profileUid;
}

/** À la déconnexion : on ne laisse pas la progression du compte sur l'appareil. */
export function forgetAccountCache(uid: string) {
  try {
    localStorage.removeItem(accountKey(uid));
  } catch {
    // rien à effacer
  }
}

/** Reprend dans le compte les statistiques enregistrées sur l'appareil sans compte. */
export function importGuestStats() {
  const g = load(KEY);
  update((d) => ({ ...d, play: g.play, quizzes: g.quizzes }));
}

function emit() {
  for (const l of listeners) l();
}

export function update(fn: (d: AppData) => AppData) {
  data = fn(data);
  save();
  emit();
}

export function getData(): AppData {
  return data;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, getData, getData);
}

export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const d = useAppData();
  return [d.settings, (patch) => update((x) => ({ ...x, settings: { ...x.settings, ...patch } }))];
}

export function recordQuiz(id: QuizId, ok: boolean) {
  update((d) => {
    const q = d.quizzes[id];
    const streak = ok ? q.streak + 1 : 0;
    return {
      ...d,
      quizzes: {
        ...d.quizzes,
        [id]: {
          attempts: q.attempts + 1,
          correct: q.correct + (ok ? 1 : 0),
          streak,
          bestStreak: Math.max(q.bestStreak, streak),
          recent: [...q.recent, ok].slice(-50),
        },
      },
    };
  });
}

export interface HandRecord {
  netBB: number;
  won: boolean;
  vpip: boolean;
  pfr: boolean;
  sawFlop: boolean;
  showdown: boolean;
  wonShowdown: boolean;
  potBB: number;
}

export function recordHand(h: HandRecord) {
  update((d) => {
    const p = d.play;
    const netBB = Math.round((p.netBB + h.netBB) * 10) / 10;
    return {
      ...d,
      play: {
        ...p,
        hands: p.hands + 1,
        handsWon: p.handsWon + (h.won ? 1 : 0),
        netBB,
        vpip: p.vpip + (h.vpip ? 1 : 0),
        pfr: p.pfr + (h.pfr ? 1 : 0),
        sawFlop: p.sawFlop + (h.sawFlop ? 1 : 0),
        showdowns: p.showdowns + (h.showdown ? 1 : 0),
        showdownsWon: p.showdownsWon + (h.wonShowdown ? 1 : 0),
        curve: [...p.curve, netBB].slice(-300),
        biggestPotBB: Math.max(p.biggestPotBB, h.potBB),
      },
    };
  });
}

export function recordCoach(verdict: 'bon' | 'discutable' | 'erreur') {
  update((d) => ({
    ...d,
    play: { ...d.play, coach: { ...d.play.coach, [verdict]: d.play.coach[verdict] + 1 } },
  }));
}

export function resetStats(what: 'play' | 'quizzes' | 'all') {
  update((d) => {
    const f = fresh();
    return {
      ...d,
      play: what === 'quizzes' ? d.play : f.play,
      quizzes: what === 'play' ? d.quizzes : f.quizzes,
    };
  });
}
