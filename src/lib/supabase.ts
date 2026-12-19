/* Klien Supabase. Hanya dibuat jika NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY diisi.
   Tanpa keduanya, aplikasi tetap jalan dan menyimpan kemajuan di perangkat. */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { State } from './store.ts';

let klien: SupabaseClient | null | undefined;

export function supabase(): SupabaseClient | null {
  if (klien !== undefined) return klien;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  klien = url && key ? createClient(url, key) : null;
  return klien;
}

/** Menyimpan cuplikan kemajuan satu anak ke tabel kemajuan (lihat supabase/migrations).
    Belum dipanggil dari antarmuka: menunggu layar login orang tua dan pilihan anak. */
export async function simpanKemajuan(anakId: string, S: State) {
  const sb = supabase();
  if (!sb) return { error: 'Supabase belum diatur' };
  const { error } = await sb.from('kemajuan').upsert({ anak_id: anakId, data: S, diperbarui: new Date().toISOString() });
  return { error: error?.message ?? null };
}

/** Mencatat satu percobaan soal untuk laporan orang tua dan guru. */
export async function catatPercobaan(anakId: string, node: string, pertamaBenar: boolean, petunjuk: number) {
  const sb = supabase();
  if (!sb) return;
  await sb.from('percobaan').insert({ anak_id: anakId, node, pertama_benar: pertamaBenar, petunjuk });
}
