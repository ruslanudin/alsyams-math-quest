'use client';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { LENCANA, SYARAT_MISI, TARGET_DETIK, bonusWajib, gerbangLulus, kuasai, misiSelesai, misiTerbuka, pelindungAda, persenZona, posisi, pulauAwal, posisiZona, pulauSelesai, pulauTerbuka, terbuka, today, zonaSelesai, zonaTerbuka, lencanaDi, pulauDi } from '@/lib/store.ts';
import { namaTempat } from '@/lib/tempat.ts';
import { JALUR_DUNIA, namaJalur } from '@/lib/jalur.ts';
import { KEMBAR } from '@/lib/gabungan.ts';
import { daftarKasus } from '@/lib/pola.ts';
import { flushSync } from 'react-dom';
import { Kaki, Svg, TopBar, useGame } from '../ui.tsx';
import { KartuKampung } from './Kampung.tsx';
import { PetaPulau } from '../PetaPulau.tsx';
import { BINTANG, BINTANG0, GERBANG, KAPTEN, MISI3D, gambarTempat, latarJalan, latarLaut } from '@/lib/gambarPeta.ts';
import s3 from '../Peta3D.module.css';

/** Pulau yang ditekan membesar menjadi kepala halaman pulau. Browser lama langsung berpindah seperti biasa. */
function masukPulau(gambar: HTMLElement | null, pindah: () => void) {
  const d = document as Document & { startViewTransition?: (f: () => void) => unknown };
  if (!gambar || !d.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) { pindah(); return; }
  gambar.style.viewTransitionName = 'pulau';
  d.startViewTransition(() => flushSync(pindah));
}

export function Dunia() {
  const { S, go, toast } = useGame();
  const pos = posisi(S);
  const level = E.NODE[pos.id as NodeId];
  const det = S.waktu[today()] || 0;
  const kini = Math.min(pos.pulau, E.PULAU_ISI.length);
  const kasus = daftarKasus(S);
  const kunci = (no: number) => {
    if (no <= E.PULAU_ISI.length) toast(pulauDi(S, no).nama + ' terbuka setelah kamu lulus gerbangnya. Gerbangnya ada di peta ' + pulauDi(S, no - 1).nama + ', dan boleh dicoba kapan saja.');
    else toast(namaTempat(no) + ' masih dibangun.');
  };
  return (
    <>
      <TopBar />
      <section className={'map ' + s3.laut} style={latarLaut}>
        <div className="map-isi">
          <div className="card lanjutkan">
            <img className="tokoh" src={KAPTEN} alt="" width={96} height={96} />
            <div className="kt">
              <h1>Halo, {S.profil?.nama || 'Petualang'}!</h1>
              {S.profil ? <p className="kelasku"><span>Kelas {S.profil.kelas}</span><span>{E.faseKelas(S.profil.kelas)}</span><span>{namaJalur(S.profil.mode)}</span></p> : null}
              <p>{level ? <>Berikutnya: <b>{level.title}</b> di {pulauDi(S, kini).nama}.</> : <>Berikutnya: <b>{pos.nama}</b>.</>}</p>
              <div className="goal"><span className="small">Hari ini {Math.floor(det / 60)} dari {TARGET_DETIK / 60} menit</span><div className="bar"><i style={{ width: Math.min(100, Math.round((det / TARGET_DETIK) * 100)) + '%' }} /></div></div>
            </div>
            <button className="btn" onClick={() => (level ? go('level', { node: pos.id }) : go('pulau', { pulau: kini }))}>Lanjutkan <Svg html={G.icon('next', 20)} /></button>
            <div className="pintas">
              {S.hasilUji || S.tes?.zona ? <button className="link" onClick={() => go('tesHasil')}>Hasil uji awal</button>
                : <button className="link" onClick={() => go('tesIntro')}>{S.ujiJalan?.catatan.length ? 'Lanjutkan uji awal' : 'Ikuti uji awal'}</button>}
              <button className="link" onClick={() => go('kurikulum')}>Peta jalur</button>
              <button className="link" onClick={() => go('detektif')}>Kantor Detektif</button>
              {(S.profil?.kelas ?? 1) >= 5 || S.tka ? <button className="link" onClick={() => go('tka')}>Simulasi TKA</button> : null}
              <button className="link" onClick={() => go('pemain')}>Ganti pemain</button>
            </div>
          </div>
          {kasus.length ? (
            <div className="card temuan-peta">
              <Svg html={G.detektif(84)} />
              <div><h2 className="h3">{kasus[0].pola.nama}</h2><p>Jebakan ini sering menipumu. Mau menangkapnya? Cukup 5 soal.</p></div>
              <button className="btn alt" onClick={() => go(kasus.length > 1 ? 'detektif' : 'latihan', { pola: kasus[0].pola.id })}>{kasus.length > 1 ? 'Lihat ' + kasus.length + ' kasus' : 'Selidiki'}</button>
            </div>
          ) : null}
          <KartuKampung />
          <PetaPulau mode={S.profil?.mode ?? 'nasional'} kini={kini} onPilih={(no, g) => masukPulau(g, () => go('pulau', { pulau: no }))} onKunci={kunci}
            status={(no) => (no > E.PULAU_ISI.length ? 'segera' : no === kini ? 'kini' : pulauTerbuka(S, no) ? 'buka' : 'kunci')} />
        </div>
      </section>
      <Kaki />
    </>
  );
}

/** Menggeser tab yang sedang dipilih ke dalam layar HP. */
const tampakkan = (el: HTMLElement | null) => el?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'instant' });

export function Pulau() {
  const { S, ubah, go, toast, data } = useGame();
  const det = S.waktu[today()] || 0;
  const pct = Math.min(100, Math.round((det / TARGET_DETIK) * 100));
  const zData = data.zona ? E.ZONA_BY[data.zona as E.ZonaId] : null;
  let no = Number(data.pulau) || zData?.pulau || S.pulau || 1;
  if (!pulauTerbuka(S, no)) no = 1;
  const P = pulauDi(S, no), mode = S.profil?.mode;
  const zs = E.zonaPulau(no);
  const zSimpan = S.zona ? E.ZONA_BY[S.zona] : null;
  const zona = zData && zData.pulau === no ? zData : zSimpan && zSimpan.pulau === no ? zSimpan : zs.find((z) => zonaTerbuka(S, z)) ?? zs[0];
  const buka = zonaTerbuka(S, zona);
  const pos = posisiZona(S, zona);
  const pilihZona = (id: E.ZonaId) => { ubah((S2) => { S2.zona = id; S2.pulau = no; }); go('pulau', { zona: id, pulau: no }); };
  const pilihPulau = (n: number) => { ubah((S2) => { S2.pulau = n; }); go('pulau', { pulau: n }); };
  const kunciPesan = (id: NodeId) => {
    const lebihAwal = !buka && S.tes?.zona ? E.tangga(zona.elemen)[(S.tes.zona[zona.elemen] ?? 1) - 1] : null;
    if (lebihAwal && no <= pulauAwal(S)) return 'Di bidang ' + zona.nama + ' kamu mulai lebih awal, dari ' + E.NODE[lebihAwal].title + ' di ' + pulauDi(S, E.ZONA_BY[E.NODE[lebihAwal].zona].pulau).nama + '. Zona ini terbuka setelah Gerbang ke ' + P.nama + '.';
    if (!buka) return 'Zona ini terbuka setelah kamu lulus Gerbang ke ' + P.nama + ' di peta ' + pulauDi(S, no - 1).nama + '.';
    const syarat = zona.syarat[id];
    return syarat ? 'Level ini terbuka setelah ' + E.NODE[syarat].title + ' dikuasai.' : 'Kuasai level sebelumnya dulu (minimal 2 bintang).';
  };
  const awal = pulauAwal(S), padu = S.profil?.mode === 'padu';
  const misiBuka = misiTerbuka(S, no);
  const tampilMisi = no === 1 ? zona.id === 'bilangan' : no === 2 ? zona.id === 'bilangan2' || zona.id === 'data2' : no === 3 ? zona.id === 'ukur3' || zona.id === 'geo3' : no === 4 ? zona.id === 'bilangan4' || zona.id === 'geo4' : no === 5 ? zona.id === 'aljabar5' || zona.id === 'data5' : zona.id === 'geo6' || zona.id === 'ukur6';
  const layarMisi = (['misi', 'pesta', 'taman', 'harta', 'paket', 'pemadam'] as const)[no - 1];
  const berikut = E.PULAU_ISI[no], namaBerikut = namaTempat(no + 1, mode);
  const syaratMisi = SYARAT_MISI[no].map((id) => E.NODE[id].title).join(', ');
  const pulauIni = E.PULAU_ISI.filter((p) => pulauTerbuka(S, p.no));
  // Jalan level: tiap baris setinggi BARIS px. Letaknya sama dengan lingkaran jalan di gambar (lihat latarJalan), yang berulang tiap 4 baris.
  const GESER = [0, 86, 0, -86], BARIS = 172, WARNA = ['bilangan', 'aljabar', 'ukur', 'geo', 'data'].indexOf(zona.elemen);
  const simpul: React.ReactNode[] = [];
  const taruh = (st: { tutup?: boolean; jadi?: boolean; kini?: boolean }, muka: React.ReactNode, isi: React.ReactNode, tekan: () => void, label: string, benda?: string) => {
    const i = simpul.length, t = st.tutup ? 11 : st.kini ? 10 : st.jadi ? WARNA : 5 + WARNA;
    simpul.push(
      <button key={i} className={[s3.simpul, st.tutup ? s3.tutup : st.kini ? s3.sekarang : st.jadi ? s3.jadi : s3.terbuka, i % 4 === 1 ? s3.kiri : ''].join(' ')}
        style={{ '--dx': GESER[i % 4], '--t': t, top: i * BARIS - 10 } as React.CSSProperties} onClick={tekan} aria-label={label}>
        {benda ? <img className={s3.benda} src={benda} alt="" /> : <span className={s3.muka}><i>{muka}</i></span>}
        {st.kini ? <img className={s3.pandu} src={KAPTEN} alt="" width={74} height={74} /> : null}
        {isi}
      </button>);
  };
  for (const id of zona.seq) {
    const N = E.NODE[id], n = S.nodes[id], open = terbuka(S, id), ok = kuasai(S, id), b = n?.bintang ?? 0;
    const kembar = padu ? KEMBAR[id] : undefined;
    const tag = kembar ? 'Nanti di ' + E.PULAU_ISI[E.ZONA_BY[E.NODE[kembar].zona].pulau - 1].kelas.toLowerCase() : N.bonus && padu ? 'Tantangan dunia' + (no >= awal ? '' : ', pilihan') : N.bonus ? JALUR_DUNIA + (bonusWajib(S) && no >= awal ? ', wajib' : ', pilihan') : n?.tes && !n.bintang ? 'Lulus tes' : '';
    taruh({ tutup: !open, jadi: ok, kini: pos === id && buka },
      !open ? <Svg html={G.icon('lock', 28)} /> : N.bonus || zona.sisip?.includes(id) ? <span style={{ fontSize: id === 'bonus' ? 19 : N.short.length > 8 ? 13 : 17 }}>{id === 'bonus' ? '2·5·10' : N.short}</span> : zona.main.indexOf(id) + 1,
      <>
        {open && (b || !tag) ? <span className={s3.bintang}>{[1, 2, 3].map((x) => <img key={x} src={x <= b ? BINTANG : BINTANG0} alt="" />)}</span> : null}
        <span className={s3.nama}>{N.title}</span>
        {tag ? <span className={s3.tanda}>{tag}</span> : null}
      </>, () => (open ? go('level', { node: id }) : toast(kunciPesan(id))), N.title + (open ? ', ' + b + ' bintang' : ', terkunci'));
  }
  const P0 = posisi(S);
  if (tampilMisi) taruh({ tutup: !misiBuka, kini: P0.id === 'misi' && P0.pulau === no }, null, (
    <><span className={s3.nama}>{misiBuka ? null : <Svg html={G.icon('lock', 16)} />}{P.misi}{misiSelesai(S, no) ? <Svg html={G.icon('check', 18, '#1a7f45')} /> : null}</span><span className={s3.tanda}>Misi proyek</span></>
  ), () => (misiBuka ? go(layarMisi) : toast(P.misi + ' terbuka setelah ' + syaratMisi + ' dikuasai.')), P.misi + (misiBuka ? '' : ', terkunci'), MISI3D[no - 1]);
  if (berikut) taruh({ kini: P0.id === 'gerbang' && P0.pulau === no }, null, (
    <><span className={s3.nama}>Gerbang ke {namaBerikut}{gerbangLulus(S, no + 1) ? <Svg html={G.icon('check', 18, '#1a7f45')} /> : null}</span><span className={s3.tanda}>{gerbangLulus(S, no + 1) ? 'Sudah lulus' : 'Tantangan 10 soal'}</span></>
  ), () => go('gerbang', { pulau: no + 1 }), 'Gerbang ke ' + namaBerikut, GERBANG);
  else taruh({ tutup: true }, null, (
    <><span className={s3.nama}><Svg html={G.icon('lock', 16)} />Gerbang ke {namaBerikut}</span><span className={s3.tanda}>Segera hadir</span></>
  ), () => toast(pulauSelesai(S, no) ? 'Kamu sudah menjelajahi ' + P.nama + '! ' + namaBerikut + ' masih dibangun.' : 'Gerbang ke ' + namaBerikut + ' masih dibangun.'), 'Gerbang ke ' + namaBerikut + ', segera hadir', GERBANG);
  const tinggi = simpul.length * BARIS + 14;

  return (
    <>
      <TopBar />
      <section className={s3.laut + ' ' + s3.kepala} style={latarLaut}>
        <div className={s3.kepalaIsi}>
          <div className={s3.kt}>
            <h1>{P.nama}</h1>
            <p className="chips"><span className="chip">{P.kelas}</span><span className="chip">{P.fase}</span><button className="chip tekan" onClick={() => go('kurikulum', { pulau: no, elemen: zona.elemen, dari: 'pulau' })}>Lihat jalurnya</button></p>
          </div>
          <span className={s3.foto} style={{ viewTransitionName: 'pulau' }}><img src={gambarTempat(no, mode)} alt="" width={476} height={482} />{padu ? <img className={s3.kedua} src={gambarTempat(no, 'dunia')} alt="" width={476} height={482} /> : null}</span>
        </div>
      </section>
      <div className="wrap lebar">
        {pulauIni.length > 1 ? (
          <div className="pulau-tab" role="group" aria-label="Pilih pulau">
            {pulauIni.map((p) => <button key={p.no} ref={p.no === no ? tampakkan : undefined} aria-pressed={p.no === no} onClick={() => pilihPulau(p.no)}>{p.no}. {pulauDi(S, p.no).nama}</button>)}
          </div>
        ) : null}
        {no < awal ? (
          <div className="card latihan">
            <p><b>{P.nama} adalah latihan tambahan.</b> Bonus dan misinya boleh dimainkan, tapi tidak wajib. Tujuanmu sekarang {pulauDi(S, awal).nama}.</p>
            <button className="btn alt" onClick={() => pilihPulau(awal)}>Ke {pulauDi(S, awal).nama}</button>
          </div>
        ) : null}
        <div className="zones" role="tablist" aria-label={'Zona ' + P.nama}>
          {zs.map((z) => {
            const on = z.id === zona.id, selesai = zonaTerbuka(S, z) && zonaSelesai(S, z), tutup = !zonaTerbuka(S, z);
            return (
              <button key={z.id} ref={on ? tampakkan : undefined} role="tab" aria-selected={on} className={'zone z-' + z.elemen + (on ? ' on' : tutup ? ' off' : '')} onClick={() => pilihZona(z.id)}>
                <Svg html={G.lencana(z.elemen, 34)} />
                <span>{z.nama}<span className="zpct">{selesai ? 'Selesai' : tutup ? 'Terkunci' : persenZona(S, z) + '%'}</span></span>
              </button>
            );
          })}
        </div>
        <div className={'dualajur z-' + zona.elemen}>
          <div className={s3.panggung} style={latarLaut}>
            <div className={s3.jalan} role="tabpanel" aria-label={'Zona ' + zona.nama} style={{ ...latarJalan(no), height: tinggi }}>{simpul}</div>
          </div>
          <aside>
            <div className="card">
              <h2 className="h3">Target hari ini</h2>
              <div className="goal" style={{ marginTop: 10 }}><div className="bar"><i style={{ width: pct + '%' }} /></div><b>{Math.floor(det / 60)} dari 10 menit</b></div>
              <p className="small muted" style={{ marginTop: 10 }}><Svg html={G.icon('shield', 16)} /> Pelindung rangkaian minggu ini: {pelindungAda(S) ? '1 tersedia' : 'sudah terpakai'}</p>
            </div>
            <div className="card">
              <h2 className="h3">Lencanaku</h2>
              <div className="badges" style={{ marginTop: 10 }}>
                {Object.entries(LENCANA).filter(([, l]) => l.pulau === no)
                  .map(([key]) => {
                  const l = lencanaDi(S, key), punya = S.lencana.includes(key);
                  return (
                    <div key={key} className={'badge' + (punya ? '' : ' no')}>
                      <Svg html={G.lencana(key, 44)} />
                      <div>{l.nama}{punya ? null : <span className="small">{l.cara}</span>}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
      <Kaki />
    </>
  );
}
