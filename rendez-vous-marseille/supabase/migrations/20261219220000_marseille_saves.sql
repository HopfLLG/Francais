-- „Rendez-vous à Marseille“: ein Spielstand je anonymer Sitzung.
-- NOCH NICHT ANGEWENDET. Erst nach Freigabe im SQL-Editor des vorhandenen Projekts ausführen.
-- Die Migration legt nur Neues an und ändert keine vorhandene Tabelle.

begin;

create table public.marseille_saves (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  hints text[] not null default '{}'
    check (hints <@ array['heure', 'lieu', 'chemin']::text[] and cardinality(hints) <= 3),
  position text not null default 'depart'
    check (position in ('depart', 'gauche', 'panneau', 'camille', 'droite', 'gymnase', 'place')),
  finished boolean not null default false,
  updated_at timestamptz not null default now()
);

comment on table public.marseille_saves is
  'Rendez-vous à Marseille: gelesene Hinweise, letzte Position, Abschluss. Keine personenbezogenen Angaben.';

create function public.marseille_saves_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.marseille_saves_touch() from public, anon, authenticated;

create trigger marseille_saves_touch before insert or update on public.marseille_saves
  for each row execute function public.marseille_saves_touch();

-- Zugriff: Jede angemeldete (auch anonym angemeldete) Sitzung sieht und ändert nur die eigene Zeile.
alter table public.marseille_saves enable row level security;
revoke all on public.marseille_saves from public, anon, authenticated;
grant select, insert, update on public.marseille_saves to authenticated;

create policy "marseille: eigenen Stand lesen" on public.marseille_saves
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "marseille: eigenen Stand anlegen" on public.marseille_saves
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "marseille: eigenen Stand ändern" on public.marseille_saves
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

commit;
