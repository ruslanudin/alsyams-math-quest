-- Alsyams Math Quest: skema awal.
-- Satu akun orang tua (auth.users) memegang satu atau beberapa anak. Data anak dibuat seminimal mungkin
-- (nama panggilan dan kelas saja) sesuai UU Pelindungan Data Pribadi. Semua tabel dikunci per keluarga dengan RLS.

create table if not exists public.anak (
  id uuid primary key default gen_random_uuid(),
  keluarga_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nama_panggilan text not null check (char_length(nama_panggilan) between 1 and 20),
  kelas smallint not null check (kelas between 1 and 12),
  mode text not null default 'gabungan' check (mode in ('nasional', 'cambridge', 'gabungan')),
  minat text,
  dibuat timestamptz not null default now()
);
create index if not exists anak_keluarga_idx on public.anak (keluarga_id);

-- Cuplikan kemajuan per anak (bentuknya sama dengan State di src/lib/store.ts).
create table if not exists public.kemajuan (
  anak_id uuid primary key references public.anak (id) on delete cascade,
  data jsonb not null,
  diperbarui timestamptz not null default now()
);

-- Setiap soal yang selesai, untuk laporan orang tua dan peta panas guru nanti.
create table if not exists public.percobaan (
  id bigint generated always as identity primary key,
  anak_id uuid not null references public.anak (id) on delete cascade,
  node text not null,
  pertama_benar boolean not null,
  petunjuk smallint not null default 0 check (petunjuk between 0 and 5),
  dibuat timestamptz not null default now()
);
create index if not exists percobaan_anak_idx on public.percobaan (anak_id, dibuat desc);

alter table public.anak enable row level security;
alter table public.kemajuan enable row level security;
alter table public.percobaan enable row level security;

create policy "anak milik keluarga" on public.anak
  for all to authenticated
  using (keluarga_id = (select auth.uid()))
  with check (keluarga_id = (select auth.uid()));

create policy "kemajuan anak keluarga" on public.kemajuan
  for all to authenticated
  using (exists (select 1 from public.anak a where a.id = anak_id and a.keluarga_id = (select auth.uid())))
  with check (exists (select 1 from public.anak a where a.id = anak_id and a.keluarga_id = (select auth.uid())));

create policy "percobaan anak keluarga: baca" on public.percobaan
  for select to authenticated
  using (exists (select 1 from public.anak a where a.id = anak_id and a.keluarga_id = (select auth.uid())));
create policy "percobaan anak keluarga: tambah" on public.percobaan
  for insert to authenticated
  with check (exists (select 1 from public.anak a where a.id = anak_id and a.keluarga_id = (select auth.uid())));
