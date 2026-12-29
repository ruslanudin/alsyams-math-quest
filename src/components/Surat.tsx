'use client';
import { useState } from 'react';
import { NODE, PULAU_ISI, pulauMain } from '@/lib/engine.ts';
import { BAB, BAB2, kontakOrtu } from '@/lib/bab.ts';
import kapten from '@/gambar/kapten.webp';
import s from './Surat.module.css';

/** Amplop bersegel Kapten Syams. */
export const Amplop = ({ buka }: { buka?: boolean }) => (
  <div className={s.amplop + (buka ? ' ' + s.terbuka : '')} aria-hidden="true">
    <svg viewBox="0 0 240 156"><rect width="240" height="156" rx="12" fill="#fff3d1" /><path d="M2 150 92 74h56l90 76" fill="none" stroke="#e3bd6b" strokeWidth="3" /><path d="M6 8 120 98 234 8" fill="#ffe3a0" stroke="#e3bd6b" strokeWidth="3" strokeLinejoin="round" /></svg>
    <img src={kapten.src} alt="" width={96} height={96} />
  </div>
);

/** Isi surat: yang sudah dikuasai, satu tantangan untuk keluarga, lalu lanjutan ceritanya. Tidak ada harga di sini. */
export function IsiSurat({ kelas, nama }: { kelas: number; nama?: string }) {
  const P = PULAU_ISI[pulauMain(kelas) - 1], [ukur, data] = BAB2[kelas];
  return (
    <article className={s.isi}>
      <h2 className="h3">Ayah Bunda,</h2>
      <p>{nama ?? 'Anak Anda'} sudah menyelesaikan Bab 1 kelas {kelas}. Sekarang ia bisa:</p>
      <ul>{BAB[kelas].map((id) => <li key={id}><b>{NODE[id].title}.</b> {NODE[id].bisa}.</li>)}</ul>
      <p className={s.uji}><b>Biar ia yang mengajari Anda.</b> {NODE[BAB[kelas][0]].rumah}</p>
      <p>Di dermaga, Pak Baso sudah menyiapkan kayu untuk kapal dan mencari juru ukur. Itulah Bab 2: {NODE[ukur].title}, {NODE[data].title}, lalu {P.misi}.</p>
      <p>Salam dari kampung,<br /><b>Kapten Syams</b></p>
    </article>
  );
}

/** Dua jalan untuk orang tua yang ingin membuka versi lengkap. */
export function Kontak({ kelas }: { kelas: number }) {
  const K = kontakOrtu(kelas);
  return (
    <div className={s.kontak}>
      <a className="btn wide" href={K.wa} target="_blank" rel="noopener noreferrer">Minta kode lewat WhatsApp</a>
      <a className="link" href={K.ig} target="_blank" rel="noopener noreferrer">Instagram @alsyams.id</a>
    </div>
  );
}

/** Yang dilihat orang tua saat membuka tautan surat di HP-nya sendiri. */
export default function SuratOrtu({ kelas, tutup }: { kelas: number; tutup: () => void }) {
  const [buka, setBuka] = useState(false);
  return (
    <main className={s.lembar}>
      {buka ? null : <Amplop />}
      <div>
        {buka ? (
          <>
            <h1>Surat dari Kapten Syams</h1>
            <IsiSurat kelas={kelas} />
            <h2 className="h3">Membuka Bab 2</h2>
            <p>Di perangkat anak, tekan gambar orang di kanan atas. Di sana ada piagam dan rapor pembukanya, juga versi lengkap untuk satu keluarga.</p>
            <Kontak kelas={kelas} />
          </>
        ) : (
          <>
            <h1>Surat untuk Ayah Bunda</h1>
            <p className={s.antar}>Kapten Syams menitipkannya kepada anak Anda, yang baru menyelesaikan Bab 1 kelas {kelas}.</p>
            <button className="btn wide" onClick={() => { setBuka(true); try { window.scrollTo(0, 0); } catch { /* abaikan */ } }}>Buka segelnya</button>
          </>
        )}
        <button className="link" onClick={tutup}>Lihat Alsyams Math Quest</button>
      </div>
    </main>
  );
}
