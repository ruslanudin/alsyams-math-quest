-- Alsyams Math Quest: akun orang tua.
-- Satu akun orang tua (auth.users) memegang satu atau beberapa anak. Data anak dibuat seminimal mungkin.
-- Data anak hanya bisa ditulis selama izin orang tua berlaku, dan aturan itu dijaga di sini, bukan hanya di tampilan.
-- Aman dijalankan berulang kali.

-- ---------- tabel ----------
-- Izin orang tua (UU 27/2022 pasal 20 sampai 25). Baris yang dicabut tidak dihapus, supaya riwayat izinnya tetap ada
-- sampai akunnya dihapus.
create table if not exists public.izin (
  id uuid primary key default gen_random_uuid(),
  keluarga_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  versi text not null check (char_length(versi) between 1 and 20),
  diberi timestamptz not null default now(),
  dicabut timestamptz
);
create unique index if not exists izin_berlaku_idx on public.izin (keluarga_id) where dicabut is null;

create table if not exists public.anak (
  id uuid primary key default gen_random_uuid(),
  keluarga_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nama_panggilan text not null,
  kelas smallint not null check (kelas between 1 and 12),
  mode text not null default 'dunia' check (mode in ('nasional', 'dunia')),
  minat text,
  dibuat timestamptz not null default now()
);
-- Anak boleh dibuat tanpa nama panggilan.
alter table public.anak drop constraint if exists anak_nama_panggilan_check;
alter table public.anak add constraint anak_nama_panggilan_check check (char_length(nama_panggilan) <= 20);
alter table public.anak drop constraint if exists anak_minat_check;
alter table public.anak add constraint anak_minat_check check (minat is null or char_length(minat) <= 20);
create index if not exists anak_keluarga_idx on public.anak (keluarga_id);

-- Cuplikan kemajuan per anak (bentuknya sama dengan State di src/lib/store.ts).
-- `versi` naik setiap kali disimpan, supaya dua perangkat tidak saling menimpa.
create table if not exists public.kemajuan (
  anak_id uuid primary key references public.anak (id) on delete cascade,
  data jsonb not null,
  diperbarui timestamptz not null default now()
);
alter table public.kemajuan add column if not exists versi integer not null default 1;
alter table public.kemajuan drop constraint if exists kemajuan_data_check;
alter table public.kemajuan add constraint kemajuan_data_check check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1000000);

-- ---------- fungsi bantu ----------
create or replace function public.izin_berlaku() returns boolean
  language sql stable security invoker set search_path = ''
  as $$ select exists (select 1 from public.izin i where i.keluarga_id = (select auth.uid()) and i.dicabut is null) $$;

create or replace function public.batas_anak() returns trigger
  language plpgsql security invoker set search_path = ''
  as $$ begin
    if (select count(*) from public.anak a where a.keluarga_id = new.keluarga_id) >= 10 then
      raise exception 'batas_anak' using errcode = 'P0001';
    end if;
    return new;
  end $$;
drop trigger if exists batas_anak on public.anak;
create trigger batas_anak before insert on public.anak for each row execute function public.batas_anak();

create or replace function public.stempel_kemajuan() returns trigger
  language plpgsql security invoker set search_path = ''
  as $$ begin new.diperbarui := now(); return new; end $$;
drop trigger if exists stempel_kemajuan on public.kemajuan;
create trigger stempel_kemajuan before insert or update on public.kemajuan for each row execute function public.stempel_kemajuan();

-- Mencabut izin dan menghapus data semua anak dari akun, dalam satu langkah.
create or replace function public.cabut_izin() returns void
  language plpgsql security definer set search_path = ''
  as $$ begin
    if auth.uid() is null then raise exception 'belum_masuk' using errcode = 'P0001'; end if;
    delete from public.anak where keluarga_id = auth.uid();
    update public.izin set dicabut = now() where keluarga_id = auth.uid() and dicabut is null;
  end $$;

-- Menghapus akun beserta semua datanya. Hanya boleh dalam 10 menit setelah benar-benar masuk,
-- supaya perangkat yang tertinggal dalam keadaan masuk tidak bisa dipakai menghapus akun.
create or replace function public.hapus_akun() returns void
  language plpgsql security definer set search_path = ''
  as $$ declare masuk bigint; begin
    if auth.uid() is null then raise exception 'belum_masuk' using errcode = 'P0001'; end if;
    select max((x ->> 'timestamp')::bigint) into masuk from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) x;
    if masuk is null or masuk < extract(epoch from now()) - 600 then raise exception 'perlu_masuk_lagi' using errcode = 'P0001'; end if;
    delete from auth.users where id = auth.uid();
  end $$;

-- ---------- hak akses ----------
revoke all on public.izin, public.anak, public.kemajuan from anon, authenticated;
grant select, insert on public.izin to authenticated;
grant select, insert, update, delete on public.anak to authenticated;
grant select, insert, update on public.kemajuan to authenticated;
revoke execute on function public.izin_berlaku(), public.batas_anak(), public.stempel_kemajuan(), public.cabut_izin(), public.hapus_akun() from public, anon;
grant execute on function public.izin_berlaku(), public.cabut_izin(), public.hapus_akun() to authenticated;

alter table public.izin enable row level security;
alter table public.anak enable row level security;
alter table public.kemajuan enable row level security;

drop policy if exists "izin: baca" on public.izin;
create policy "izin: baca" on public.izin for select to authenticated using (keluarga_id = (select auth.uid()));
drop policy if exists "izin: beri" on public.izin;
create policy "izin: beri" on public.izin for insert to authenticated
  with check (keluarga_id = (select auth.uid()) and dicabut is null and diberi between now() - interval '1 minute' and now() + interval '1 minute');

drop policy if exists "anak milik keluarga" on public.anak;
create policy "anak milik keluarga" on public.anak for all to authenticated
  using (keluarga_id = (select auth.uid()))
  with check (keluarga_id = (select auth.uid()) and (select public.izin_berlaku()));

drop policy if exists "kemajuan anak keluarga" on public.kemajuan;
create policy "kemajuan anak keluarga" on public.kemajuan for all to authenticated
  using (exists (select 1 from public.anak a where a.id = anak_id and a.keluarga_id = (select auth.uid())))
  with check ((select public.izin_berlaku()) and exists (select 1 from public.anak a where a.id = anak_id and a.keluarga_id = (select auth.uid())));

-- Tabel dari skema lama yang tidak pernah dipakai aplikasi. Hanya dihapus kalau benar-benar kosong.
do $$ declare isi bigint; begin
  if to_regclass('public.percobaan') is not null then
    execute 'select count(*) from public.percobaan' into isi;
    if isi = 0 then execute 'drop table public.percobaan'; end if;
  end if;
end $$;
