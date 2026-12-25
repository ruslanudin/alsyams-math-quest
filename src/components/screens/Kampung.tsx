'use client';
import { useEffect, useRef, useState } from 'react';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import { BAGIAN, HIASAN, TAHAP_AKHIR, WARNA_LAYAR, bagian, baruTumbuh, hiasanKampung, jumlahKuasai, kurangBerapa, levelUntuk, rapikanNama, tahapKampung, tandaiDilihat, warnaLayar, type Elemen } from '@/lib/kampung.ts';
import { LETAK_KAMPUNG, gambarBagian, pemandangan } from '@/lib/seniKampung.ts';
import { kembangApi } from '@/lib/perayaan.ts';
import { Kaki, Kembali, Svg, TopBar, useGame } from '../ui.tsx';

/** Kartu di peta dunia: pulau anak dalam ukuran kecil. */
export function KartuKampung() {
  const { S, go } = useGame();
  const t = tahapKampung(S), baru = baruTumbuh(S), mulai = Object.values(t).some((n) => n > 0);
  return (
    <div className="card kartu-kampung">
      <Svg className="kecilan" html={pemandangan(t, { warna: warnaLayar(S), hias: hiasanKampung(S) })} />
      <div>
        <h2 className="h3">Kampung Nusantara</h2>
        <p>{baru.length ? <><b className="capbaru">Baru tumbuh</b> {baru.slice(0, 2).map((id) => bagian(id)!.tahap[t[id]]).join(baru.length > 2 ? ', ' : ' dan ')}{baru.length > 2 ? ', dan ' + (baru.length - 2) + ' lagi' : ''}.</> : mulai ? 'Setiap level yang kamu kuasai membuat kampungmu tumbuh.' : 'Pulau kosong ini milikmu. Kuasai satu level, lalu lihat apa yang tumbuh.'}</p>
      </div>
      <button className="btn alt" onClick={() => go('kampung')}>Kunjungi</button>
    </div>
  );
}

const Tahapan = ({ n, warna }: { n: number; warna: string }) => (
  <div className={'tahapan ' + warna} role="img" aria-label={'Tahap ' + n + ' dari ' + TAHAP_AKHIR}>{Array.from({ length: TAHAP_AKHIR }, (_, i) => <i key={i} className={i < n ? 'penuhi' : ''} />)}</div>
);

export function Kampung() {
  const { S, ubah, go, data, toast } = useGame();
  const [baru] = useState<Elemen[]>(() => baruTumbuh(S));
  const [pilih, setPilih] = useState<Elemen | null>(() => (data.bagian as Elemen) ?? baru[0] ?? null);
  const [nama, setNama] = useState(S.kampung?.kapal ?? '');
  const panel = useRef<HTMLElement>(null);
  useEffect(() => { if (baru.length) { ubah(tandaiDilihat); kembangApi('kecil'); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const t = tahapKampung(S), warna = warnaLayar(S), hias = hiasanKampung(S), B = pilih ? bagian(pilih)! : null;
  const total = Object.values(t).reduce((a, b) => a + b, 0), hiasBerikut = hias.indexOf(false);
  const buka = (id: Elemen) => { setPilih(id); setTimeout(() => panel.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }), 30); };
  const simpanNama = () => {
    const n = rapikanNama(nama);
    setNama(n);
    if (n === (S.kampung?.kapal ?? '')) return;
    ubah((x) => { x.kampung = { ...(x.kampung ?? {}), kapal: n || undefined }; });
    toast(n ? 'Kapalmu sekarang bernama ' + n + '.' : 'Nama kapal dihapus.');
  };
  const maju = B ? kurangBerapa(S, B.id) : null, level = B ? levelUntuk(S, B.id) : null;
  return (
    <>
      <TopBar />
      <div className="wrap lebar">
        <Kembali ke={() => go('dunia')} judul="Kampung Nusantara" />
        <div className="kampung">
          <div className="pulauku">
            <Svg html={pemandangan(t, { warna, hias, baru })} />
            {BAGIAN.map((b) => {
              const [kiri, atas, l, h] = LETAK_KAMPUNG[b.id].kotak;
              return (
                <button key={b.id} className="tekanan" aria-pressed={pilih === b.id} style={{ left: kiri + '%', top: atas + '%', width: l + '%', height: h + '%' }} onClick={() => buka(b.id)}
                  aria-label={b.nama + ', ' + b.tahap[t[b.id]] + (baru.includes(b.id) ? ', baru tumbuh' : '')}>
                  {baru.includes(b.id) ? <span className="capbaru">Baru</span> : null}
                </button>
              );
            })}
            {S.kampung?.kapal && t.ukur > 0 ? <span className="namakapal">{S.kampung.kapal}</span> : null}
          </div>
          <div className="sisi">
            <div className="zones" role="group" aria-label="Bagian kampung">
              {BAGIAN.map((b) => (
                <button key={b.id} aria-pressed={pilih === b.id} className={'zone z-' + b.id + (pilih === b.id ? ' on' : '')} onClick={() => setPilih(b.id)}>
                  <Svg html={G.lencana(b.id, 34)} /><span>{b.nama}<span className="zpct">{b.bidang}</span></span>
                </button>
              ))}
            </div>
            <section className="card sudut" ref={panel} aria-live="polite">
              {B ? (
                <>
                  <div className="sudut-atas">
                    <Svg className={'gbrsudut z-' + B.id} html={gambarBagian(B.id, t[B.id], warna)} />
                    <div><h2 className="h3">{B.tahap[t[B.id]]}</h2><p className="small">{jumlahKuasai(S, B.id)} level {B.bidang} kamu kuasai</p><Tahapan n={t[B.id]} warna={'z-' + B.id} /></div>
                  </div>
                  <blockquote><b>{B.warga}</b>{B.cerita[t[B.id]]}</blockquote>
                  {B.id === 'ukur' && t.ukur > 0 ? (
                    <div className="milikku">
                      <label htmlFor="namaKapal">Nama kapalmu</label>
                      <div className="barisnama"><input id="namaKapal" className="field" value={nama} maxLength={18} autoComplete="off" onChange={(e) => setNama(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} onBlur={simpanNama} placeholder="Misalnya Elang Laut" /><button className="kecil" onClick={simpanNama}>Simpan</button></div>
                      <div className="warnawarni" role="group" aria-label="Warna layar">
                        {WARNA_LAYAR.map(([w, n], i) => <button key={w} aria-label={'Layar ' + n.toLowerCase()} aria-pressed={(S.kampung?.layar ?? 0) === i} style={{ background: w }} onClick={() => ubah((x) => { x.kampung = { ...(x.kampung ?? {}), layar: i }; })} />)}
                      </div>
                    </div>
                  ) : null}
                  <p>{maju ? <><b>{maju} level {B.bidang} lagi</b> sampai menjadi {B.tahap[t[B.id] + 1].toLowerCase()}.</> : 'Bagian ini sudah tumbuh sepenuhnya. Terima kasih, juragan kampung!'}</p>
                  {maju && level ? <button className="btn" onClick={() => go('level', { node: level })}>Main {E.NODE[level].title}</button> : null}
                  {maju && !level ? <button className="btn alt" onClick={() => go('dunia')}>Buka pulau baru di peta</button> : null}
                </>
              ) : (
                <>
                  <h2 className="h3">{total ? 'Selamat datang di kampungmu' : 'Pulau kecil tanpa nama'}</h2>
                  <p>{total ? 'Dulu pulau ini kosong. Lima warga membangunnya bersamamu, sedikit demi sedikit.' : 'Kapten Syams menemukan pulau kecil yang masih kosong. Lima warga ingin membangun kampung di sini, dan mereka butuh teman yang suka matematika.'}</p>
                  <p>Setiap level yang kamu kuasai (minimal 2 bintang) menumbuhkan satu bagian. Yang sudah tumbuh tidak pernah hilang. Ketuk satu bagian untuk bertemu warganya.</p>
                </>
              )}
            </section>
            {B ? (
              <section className={'card tahukah z-' + B.id}>
                {t[B.id] >= 3 ? <><h2 className="h3">Tahukah kamu? {B.tahu.judul}</h2><p>{B.tahu.isi}</p></>
                  : <><h2 className="h3">{B.tahu.judul}</h2><p>{B.warga} akan bercerita tentang ini saat kamu sampai di tahap 3.</p></>}
              </section>
            ) : null}
            <section className="card">
              <h2 className="h3">Hiasan dari misi</h2>
              {hias.some(Boolean) ? <ul className="hiasan">{HIASAN.map((h, i) => (hias[i] ? <li key={h}><Svg html={G.icon('check', 18, 'var(--ok)')} />{h}</li> : null))}</ul> : null}
              <p className="small">{hiasBerikut >= 0 ? 'Selesaikan ' + E.PULAU_ISI[hiasBerikut].misi + ' untuk mendapat ' + HIASAN[hiasBerikut].charAt(0).toLowerCase() + HIASAN[hiasBerikut].slice(1) + '.' : 'Semua hiasan sudah terpasang.'}</p>
            </section>
            {total >= TAHAP_AKHIR * BAGIAN.length ? <p className="center"><b>Kampungmu lengkap!</b></p> : null}
          </div>
        </div>
      </div>
      <Kaki />
    </>
  );
}
