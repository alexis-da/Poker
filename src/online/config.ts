/**
 * Adresse et clé publique du projet Supabase (jeu en ligne et comptes). Ces valeurs sont publiques :
 * la sécurité repose sur les règles d'accès de la base. Ce module n'importe pas le client Supabase,
 * pour que l'application puisse savoir si les comptes existent sans le charger.
 */
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL ?? '';
export const SUPABASE_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

// La page autonome (artefact claude.ai) ne peut pas joindre le serveur : jeu en ligne et comptes se font sur le site.
export const onlineConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY) && import.meta.env.MODE !== 'artifact';
