'use client';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { LENCANA, SYARAT_MISI, TARGET_DETIK, bonusWajib, gerbangLulus, kuasai, misiSelesai, misiTerbuka, pelindungAda, persenZona, posisi, pulauAwal, posisiZona, pulauSelesai, pulauTerbuka, terbuka, today, zonaSelesai, zonaTerbuka } from '@/lib/store.ts';
import { daftarKasus } from '@/lib/pola.ts';
import { Bintang, Kaki, Svg, TopBar, useGame } from '../ui.tsx';
import { KartuKampung } from './Kampung.tsx';
import { PetaPulau } from '../PetaPulau.tsx';
import { hiasan, pulau as gambarPulau } from '@/lib/seni.ts';

export function Dunia() {
  const { S, go, toast } = useGame();
  const pos = posisi(S);
  const level = E.NODE[pos.id as NodeId];
  const det = S.waktu[today()] || 0;
  const kini = Math.min(pos.pulau, E.PULAU_ISI.length);
  const kasus = daftarKasus(S);
  const kunci = (no: number) => {
    if (no <= E.PULAU_ISI.length) toast(E.PULAU_ISI[no - 1].nama + ' terbuka setelah kamu lulus Gerbang Pulau ' + no + '. Gerbangnya ada di peta ' + E.PULAU_ISI[no - 2].nama + ', dan boleh dicoba kapan saja.');
    else toast(G.PULAU[no - 1].n + ' masih dibangun.');
  };
  return (
    <>
      <TopBar />
      <section className="map">
        <div className="map-isi">
          <div className="card lanjutkan">
            <Svg className="tokoh" html={G.syamsi(96)} />
            <div className="kt">
              <h1>Halo, {S.profil?.nama || 'Petualang'}!</h1>
              {S.profil ? <p className="kelasku"><span>Kelas {S.profil.kelas}</span><span>{E.faseKelas(S.profil.kelas)}</span><span>Kurikulum {S.profil.mode}</span></p> : null}
              <p>{level ? <>Berikutnya: <b>{level.title}</b> di {E.PULAU_ISI[kini - 1].nama}.</> : <>Berikutnya: <b>{pos.nama}</b>.</>}</p>
              <div className="goal"><span className="small">Hari ini {Math.floor(det / 60)} dari {TARGET_DETIK / 60} menit</span><div className="bar"><i style={{ width: Math.min(100, Math.round((det / TARGET_DETIK) * 100)) + '%' }} /></div></div>
            </div>
            <button className="btn" onClick={() => (level ? go('level', { node: pos.id }) : go('pulau', { pulau: kini }))}>Lanjutkan <Svg html={G.icon('next', 20)} /></button>
            <div className="pintas">
              {S.hasilUji || S.tes?.zona ? <button className="link" onClick={() => go('tesHasil')}>Hasil uji awal</button>
                : <button className="link" onClick={() => go('tesIntro')}>{S.ujiJalan?.catatan.length ? 'Lanjutkan uji awal' : 'Ikuti uji awal'}</button>}
              <button className="link" onClick={() => go('kurikulum')}>Dua kurikulum</button>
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
          <PetaPulau onPilih={(no) => go('pulau', { pulau: no })} onKunci={kunci}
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
  const P = E.PULAU_ISI[no - 1];
  const zs = E.zonaPulau(no);
  const zSimpan = S.zona ? E.ZONA_BY[S.zona] : null;
  const zona = zData && zData.pulau === no ? zData : zSimpan && zSimpan.pulau === no ? zSimpan : zs.find((z) => zonaTerbuka(S, z)) ?? zs[0];
  const buka = zonaTerbuka(S, zona);
  const pos = posisiZona(S, zona);
  const pilihZona = (id: E.ZonaId) => { ubah((S2) => { S2.zona = id; S2.pulau = no; }); go('pulau', { zona: id, pulau: no }); };
  const pilihPulau = (n: number) => { ubah((S2) => { S2.pulau = n; }); go('pulau', { pulau: n }); };
  const kunciPesan = (id: NodeId) => {
    const lebihAwal = !buka && S.tes?.zona ? E.tangga(zona.elemen)[(S.tes.zona[zona.elemen] ?? 1) - 1] : null;
    if (lebihAwal && no <= pulauAwal(S)) return 'Di bidang ' + zona.nama + ' kamu mulai lebih awal, dari ' + E.NODE[lebihAwal].title + ' di ' + E.PULAU_ISI[E.ZONA_BY[E.NODE[lebihAwal].zona].pulau - 1].nama + '. Zona ini terbuka setelah Gerbang Pulau ' + no + '.';
    if (!buka) return 'Zona ini terbuka setelah kamu lulus Gerbang Pulau ' + no + ' di peta ' + E.PULAU_ISI[no - 2].nama + '.';
    const syarat = zona.syarat[id];
    return syarat ? 'Level bonus ini terbuka setelah ' + E.NODE[syarat].title + ' dikuasai.' : 'Kuasai level sebelumnya dulu (minimal 2 bintang).';
  };
  const awal = pulauAwal(S);
  const misiBuka = misiTerbuka(S, no);
  const tampilMisi = no === 1 ? zona.id === 'bilangan' : no === 2 ? zona.id === 'bilangan2' || zona.id === 'data2' : no === 3 ? zona.id === 'ukur3' || zona.id === 'geo3' : no === 4 ? zona.id === 'bilangan4' || zona.id === 'geo4' : no === 5 ? zona.id === 'aljabar5' || zona.id === 'data5' : zona.id === 'geo6' || zona.id === 'ukur6';
  const layarMisi = (['misi', 'pesta', 'taman', 'harta', 'paket', 'pemadam'] as const)[no - 1];
  const berikut = E.PULAU_ISI[no], namaBerikut = E.NAMA_PULAU[no];
  const syaratMisi = SYARAT_MISI[no].map((id) => E.NODE[id].title).join(', ');
  const pulauIni = E.PULAU_ISI.filter((p) => pulauTerbuka(S, p.no));
  // Jalur level: tiap baris setinggi BARIS, letak mendatar mengikuti pola berkelok.
  const LAJUR = [50, 74, 50, 26], BARIS = 172;
  const simpul: React.ReactNode[] = [];
  const taruh = (kelas: string, isi: React.ReactNode, tekan: () => void, label?: string) => {
    const i = simpul.length;
    simpul.push(<button key={i} className={'node ' + kelas} style={{ left: LAJUR[i % 4] + '%', top: i * BARIS }} onClick={tekan} aria-label={label}>{isi}</button>);
  };
  for (const id of zona.seq) {
    const N = E.NODE[id], n = S.nodes[id], open = terbuka(S, id), ok = kuasai(S, id);
    const tag = N.bonus ? 'Bonus Cambridge' + (bonusWajib(S) && no >= awal ? ', wajib' : ', pilihan') : n?.tes && !n.bintang ? 'Lulus tes' : '';
    taruh((open ? (ok ? 'jadi' : 'buka') : 'lock') + (pos === id && buka ? ' now' : ''), (
      <>
        <span className="dot">{!open ? <Svg html={G.icon('lock', 26)} /> : N.bonus ? <span style={{ fontSize: id === 'bonus' ? 17 : 15 }}>{id === 'bonus' ? '2·5·10' : N.short}</span> : zona.main.indexOf(id) + 1}</span>
        {open ? <span className="st"><Bintang n={n?.bintang ?? 0} size={18} /></span> : null}
        <span className="nm">{N.title}</span>
        {tag ? <span className="tag">{tag}</span> : null}
      </>
    ), () => (open ? go('level', { node: id }) : toast(kunciPesan(id))), N.title + (open ? ', ' + (n?.bintang ?? 0) + ' bintang' : ', terkunci'));
  }
  const P0 = posisi(S);
  if (tampilMisi) taruh('misi' + (misiBuka ? '' : ' lock') + (P0.id === 'misi' && P0.pulau === no ? ' now' : ''), (
    <>
      <span className="dot"><Svg html={misiBuka ? (no === 1 ? G.item('kue', 46) : G.lencana(layarMisi, 50)) : G.icon('lock', 26)} /></span>
      <span className="nm">{P.misi}{misiSelesai(S, no) ? <Svg html={G.icon('check', 18, 'var(--ok)')} /> : null}</span><span className="tag">Misi proyek</span>
    </>
  ), () => (misiBuka ? go(layarMisi) : toast(P.misi + ' terbuka setelah ' + syaratMisi + ' dikuasai.')), P.misi);
  if (berikut) taruh('gerbang' + (P0.id === 'gerbang' && P0.pulau === no ? ' now' : ''), (
    <>
      <span className="dot"><Svg html={G.lencana('gerbang' + (no + 1), 54)} /></span>
      <span className="nm">Gerbang Pulau {no + 1}{gerbangLulus(S, no + 1) ? <Svg html={G.icon('check', 18, 'var(--ok)')} /> : null}</span>
      <span className="tag">{gerbangLulus(S, no + 1) ? 'Sudah lulus' : 'Tantangan 10 soal'}</span>
    </>
  ), () => go('gerbang', { pulau: no + 1 }), 'Gerbang ke ' + berikut.nama);
  else taruh('lock', (
    <><span className="dot"><Svg html={G.icon('lock', 26)} /></span><span className="nm">Gerbang Pulau {no + 1}</span><span className="tag">Segera hadir</span></>
  ), () => toast(pulauSelesai(S, no) ? 'Kamu sudah menjelajahi ' + P.nama + '! ' + namaBerikut + ' masih dibangun.' : 'Gerbang ke ' + namaBerikut + ' masih dibangun.'));
  const jalur = simpul.slice(1).reduce<string>((d, _, j) => {
    const x0 = LAJUR[j % 4], x = LAJUR[(j + 1) % 4], y0 = j * BARIS + 44, y = y0 + BARIS;
    return d + ' C' + x0 + ' ' + (y0 + 90) + ' ' + x + ' ' + (y - 90) + ' ' + x + ' ' + y;
  }, 'M' + LAJUR[0] + ' 44');
  const tinggi = simpul.length * BARIS;

  return (
    <>
      <TopBar />
      <section className="spanduk">
        <div className="spanduk-isi">
          <div className="kt">
            <h1>{P.nama}</h1>
            <p className="chips"><span className="chip">{P.kelas}</span><span className="chip">{P.fase}</span><span className="chip">{P.cam}</span><button className="chip tekan" onClick={() => go('kurikulum', { pulau: no, elemen: zona.elemen, dari: 'pulau' })}>Lihat dua kurikulum</button></p>
          </div>
          <Svg className="gbr" html={gambarPulau(no)} />
        </div>
      </section>
      <div className="wrap lebar">
        {pulauIni.length > 1 ? (
          <div className="pulau-tab" role="group" aria-label="Pilih pulau">
            {pulauIni.map((p) => <button key={p.no} ref={p.no === no ? tampakkan : undefined} aria-pressed={p.no === no} onClick={() => pilihPulau(p.no)}>{p.no}. {p.nama}</button>)}
          </div>
        ) : null}
        {no < awal ? (
          <div className="card latihan">
            <p><b>{P.nama} adalah latihan tambahan.</b> Bonus dan misinya boleh dimainkan, tapi tidak wajib. Pulaumu sekarang {E.PULAU_ISI[awal - 1].nama}.</p>
            <button className="btn alt" onClick={() => pilihPulau(awal)}>Ke {E.PULAU_ISI[awal - 1].nama}</button>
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
          <div className="path" role="tabpanel" aria-label={'Zona ' + zona.nama} style={{ height: tinggi }}>
            <svg className="jalan" viewBox={'0 0 100 ' + tinggi} preserveAspectRatio="none" aria-hidden="true"><path d={jalur} /><path d={jalur} className="putus" /></svg>
            {simpul.map((_, i) => (i % 2 ? <Svg key={i} className="hias" style={{ left: (LAJUR[i % 4] > 50 ? 16 : 84) + '%', top: i * BARIS + 34 }} html={hiasan((i - 1) / 2 + no)} /> : null))}
            {simpul}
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
                {Object.entries(LENCANA).filter(([, l]) => l.pulau === no).map(([key, l]) => {
                  const punya = S.lencana.includes(key);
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
