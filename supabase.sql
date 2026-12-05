-- Ranking global de La Tribuna. Pégalo en Supabase → SQL Editor → Run.
-- Requisito: Authentication → Sign In / Providers → activa "Allow anonymous sign-ins".

create table if not exists public.jugadores (
  id uuid primary key references auth.users(id) on delete cascade,
  alias text not null default 'Anónimo' check (char_length(alias) between 1 and 24),
  rating integer not null default 1200 check (rating between 0 and 4000),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  games integer not null default 0 check (games = wins + losses),
  updated_at timestamptz not null default now()
);

alter table public.jugadores enable row level security;

-- Acceso desde la web (necesario si el proyecto no expone las tablas nuevas automáticamente).
grant select on public.jugadores to anon, authenticated;
grant insert, update on public.jugadores to authenticated;

-- Todo el mundo ve el ranking; cada navegador solo escribe su propia fila.
create policy "ranking visible" on public.jugadores for select using (true);
create policy "alta propia" on public.jugadores for insert with check (auth.uid() = id);
create policy "edición propia" on public.jugadores for update using (auth.uid() = id) with check (auth.uid() = id);

-- Antitrampas básico: el ELO solo puede moverse 45 puntos por partida jugada (el máximo real es 40).
-- Al darse de alta se admite el historial que el jugador ya tuviera en su navegador (hasta 30 partidas).
-- Así una partida que no se pudo guardar (sin conexión) no bloquea al jugador para siempre.
create or replace function public.jugadores_guard() returns trigger language plpgsql as $$
declare d integer;
begin
  if tg_op = 'INSERT' then
    if new.games > 30 or abs(new.rating - 1200) > 45 * new.games then
      raise exception 'Alta no válida';
    end if;
  else
    d := new.games - old.games;
    if d < 0 or d > 30 or abs(new.rating - old.rating) > 45 * d
       or new.wins < old.wins or new.losses < old.losses then
      raise exception 'Cambio no válido';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists jugadores_guard on public.jugadores;
create trigger jugadores_guard before insert or update on public.jugadores
for each row execute function public.jugadores_guard();
