-- Ejecuta este archivo en Supabase: SQL Editor > New query > Run.
-- El servidor usa la clave "service_role", por eso las tablas quedan cerradas (RLS sin políticas).

create table if not exists rutas (
  id uuid primary key default gen_random_uuid(),
  destino text not null check (destino in ('aventureros','conquistadores','guias','iglesia')),
  titulo text, archivo_path text, archivo_nombre text,
  creado_en timestamptz default now()
);
create table if not exists actividades (   -- lista de la ruta (fecha + qué hacer) para ver y avisar 7 días antes
  id uuid primary key default gen_random_uuid(),
  destino text not null check (destino in ('aventureros','conquistadores','guias','iglesia')),
  numero int, fecha date, actividad text not null, descripcion text, puntos int, recordado boolean default false
);
create table if not exists juntas (
  id uuid primary key default gen_random_uuid(),
  fecha timestamptz not null, titulo text not null, tema text,
  destino text not null check (destino in ('iglesia','clubes','todos')),
  creado_en timestamptz default now()
);
create table if not exists avisos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null, descripcion text,
  destino text not null check (destino in ('iglesia','clubes','todos')),
  club text check (club in ('aventureros','conquistadores','guias')),
  autor text, creado_en timestamptz default now()
);
create table if not exists especialidades (
  id uuid primary key default gen_random_uuid(),
  club text not null check (club in ('aventureros','conquistadores')),
  nombre text not null, fecha timestamptz, lugar text
);
create table if not exists conexion_biblica (
  id uuid primary key default gen_random_uuid(),
  club text not null check (club in ('aventureros','conquistadores','guias')),
  libro text not null, contenido text
);
create table if not exists push_subs (
  id uuid primary key default gen_random_uuid(),
  endpoint text unique not null, claves jsonb not null,
  audiencia text not null,  -- 'iglesia' o el nombre del club
  creado_en timestamptz default now()
);

alter table rutas enable row level security;
alter table actividades enable row level security;
alter table juntas enable row level security;
alter table avisos enable row level security;
alter table especialidades enable row level security;
alter table conexion_biblica enable row level security;
alter table push_subs enable row level security;

insert into storage.buckets (id, name, public) values ('rutas', 'rutas', false) on conflict do nothing;

-- Si ya ejecutaste la versión anterior de este archivo:
alter table actividades add column if not exists recordado boolean default false;
