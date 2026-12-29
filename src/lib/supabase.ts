/* Klien Supabase untuk akun orang tua. Baru diunduh saat akun benar-benar dipakai, supaya halaman awal dan permainan tidak bertambah berat.
   Tanpa NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY, tidak ada yang dibuat dan aplikasi berjalan seperti biasa. */
import type { SupabaseClient } from '@supabase/supabase-js';

let klien: Promise<SupabaseClient> | undefined;
export function supabase(): Promise<SupabaseClient> {
  if (klien) return klien;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Promise.reject(new Error('Supabase belum diatur'));
  klien = import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key, { auth: { flowType: 'pkce' } }));
  klien.catch(() => { klien = undefined; });
  return klien;
}
/** Untuk uji: memakai klien lain. */
export const pasangKlien = (k: SupabaseClient | undefined) => { klien = k && Promise.resolve(k); };
