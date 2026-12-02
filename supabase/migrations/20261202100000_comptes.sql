-- Comptes : profil et progression personnelle de chaque joueur (exercices, statistiques, réglages,
-- historique d'entraînement). Chacun ne lit et n'écrit que ses propres lignes. Les invités du jeu en
-- ligne (sessions anonymes) n'y écrivent pas : leur progression reste sur leur appareil.

-- Vrai compte (et non session anonyme du jeu en ligne).
create function public.is_account () returns boolean
language sql stable set search_path = public as $$
  select auth.uid() is not null and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false;
$$;

create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  -- Statistiques et réglages, au format de la sauvegarde locale de l'application.
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 262144),
  updated_at timestamptz not null default now()
);

create table public.training_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Date de l'événement, en millisecondes depuis l'époque (comme dans l'application).
  t bigint not null,
  src text not null check (src in ('quiz', 'jeu')),
  skill text not null check (char_length(skill) <= 40),
  ok real not null check (ok in (0, 0.5, 1)),
  tag text check (char_length(tag) <= 40),
  note text check (char_length(note) <= 200)
);
create index training_events_user_t_idx on public.training_events (user_id, t desc);

alter table public.profiles enable row level security;
alter table public.training_events enable row level security;

create policy "compte : lire son profil" on public.profiles
  for select to authenticated using (user_id = auth.uid());
create policy "compte : créer son profil" on public.profiles
  for insert to authenticated with check (user_id = auth.uid() and public.is_account ());
create policy "compte : modifier son profil" on public.profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_account ());

create policy "compte : lire son historique" on public.training_events
  for select to authenticated using (user_id = auth.uid());
create policy "compte : ajouter à son historique" on public.training_events
  for insert to authenticated with check (user_id = auth.uid() and public.is_account ());
create policy "compte : effacer son historique" on public.training_events
  for delete to authenticated using (user_id = auth.uid());

-- Droits explicites (les projets récents n'en donnent aucun par défaut).
revoke all on public.profiles, public.training_events from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.training_events to authenticated;
grant all on public.profiles, public.training_events to service_role;
grant execute on function public.is_account () to authenticated;

notify pgrst, 'reload schema';
