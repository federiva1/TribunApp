-- Exclusivo de un proyecto de pruebas VACÍO. Nunca aplicar sobre una base en uso.
-- Si ya existe una tabla se revierte la transacción completa.
begin;
create table public.formaciones(
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  club text not null, rival text not null, jugadores jsonb not null, likes int default 0, dislikes int default 0,
  device_id text, user_id uuid references auth.users(id) on delete set null,
  equipo_hincha text, match_date date not null
);
create table public.puntajes(
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  club text not null, rival text not null, puntajes jsonb not null,
  user_id uuid references auth.users(id) on delete set null, equipo_hincha text, match_date date not null
);
create table public.formacion_likes(
  formacion_id uuid references public.formaciones(id) on delete cascade, device_id text,
  primary key(formacion_id,device_id)
);
create table public.perfiles(
  id uuid primary key references auth.users(id) on delete cascade, publico boolean not null default false,
  username text not null, equipo_hincha text not null, actualizado_at timestamptz default now(),
  created_at timestamptz default now()
);
create table public.planteles_usuario(
  user_id uuid references auth.users(id) on delete cascade, club text, datos jsonb not null,
  actualizado_at timestamptz not null default now(), primary key(user_id,club)
);
alter table public.formaciones enable row level security;
alter table public.puntajes enable row level security;
alter table public.formacion_likes enable row level security;
alter table public.perfiles enable row level security;
alter table public.planteles_usuario enable row level security;
revoke all on public.formaciones, public.puntajes, public.formacion_likes,
  public.perfiles, public.planteles_usuario from public, anon, authenticated;
commit;
