-- Jalur ketiga ('padu', Jalur Gabungan) boleh disimpan di akun. Aman dijalankan lebih dari sekali.
alter table public.anak drop constraint if exists anak_mode_check;
alter table public.anak add constraint anak_mode_check check (mode in ('nasional', 'padu', 'dunia'));
