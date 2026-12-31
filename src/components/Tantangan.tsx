'use client';
import { useState } from 'react';
import { tekaHari } from '@/lib/bab.ts';
import { today } from '@/lib/store.ts';
import balon from '@/gambar/balon.webp';
import s from './Tantangan.module.css';

/** Yang dilihat keluarga saat membuka tautan tantangan. Tidak ada nama anak, akun, atau isian lain. */
export default function Tantangan({ kelas, tanggal, mulai, tutup }: { kelas: number; tanggal: string; mulai: () => void; tutup: () => void }) {
  const T = tekaHari(kelas, tanggal), [isi, setIsi] = useState(''), [pesan, setPesan] = useState(''), [benar, setBenar] = useState(false);
  return (
    <main className={s.lembar}>
      <img src={balon.src} alt="Kapten Syams sebagai balon udara" width={800} height={800} />
      <div>
        <h1>{benar ? 'Betul!' : 'Teka-teki dari Kapten Syams'}</h1>
        <p className={s.tanya}>{T.tanya}</p>
        {benar ? (
          <>
            <p>{T.bahas} Sekarang tanyakan ke anak bagaimana caranya. Mungkin jalannya berbeda.</p>
            <button className="btn wide" onClick={mulai}>Main Bab 1 gratis</button>
            <p className="small">Pilih kelas anak, lalu langsung main tanpa akun.</p>
          </>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (!isi) return; if (Number(isi) === T.jawab) setBenar(true); else setPesan('Belum tepat. ' + T.bantu); }}>
            <label className="sr" htmlFor="jawabTantang">Jawaban</label>
            <input id="jawabTantang" className="field" inputMode="numeric" autoComplete="off" maxLength={6} value={isi} onChange={(e) => setIsi(e.target.value.replace(/\D/g, ''))} />
            <span>{T.satuan}</span>
            <button className="btn" type="submit">Jawab</button>
          </form>
        )}
        <p aria-live="polite">{benar ? '' : pesan}</p>
        <p className="small">Teka-teki kelas {kelas}{tanggal === today() ? ', hari ini' : ''}.</p>
        <button className="link" onClick={tutup}>Lihat Alsyams Math Quest</button>
      </div>
    </main>
  );
}
