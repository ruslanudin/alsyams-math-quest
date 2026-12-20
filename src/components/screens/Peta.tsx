'use client';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { LENCANA, SYARAT_MISI, TARGET_DETIK, bonusWajib, gerbangLulus, misiSelesai, misiTerbuka, pelindungAda, persenZona, posisi, posisiZona, pulauSelesai, pulauTerbuka, terbuka, today, zonaSelesai, zonaTerbuka } from '@/lib/store.ts';
import { Bintang, Kaki, Svg, TopBar, useGame } from '../ui.tsx';

export function Dunia() {
  const { S, go, toast } = useGame();
  const buka = E.PULAU_ISI.filter((p) => pulauTerbuka(S, p.no)).map((p) => p.no);
  const pos = posisi(S);
  const klik = (e: React.MouseEvent | React.KeyboardEvent) => {
    const g = (e.target as Element).closest('[data-act]') as SVGGElement | null;
    if (!g) return;
    if ('key' in e) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
    const no = Number(g.dataset.arg) + 1;
    if (g.dataset.act === 'island') go('pulau', { pulau: no });
    else if (no <= E.PULAU_ISI.length) toast(E.PULAU_ISI[no - 1].nama + ' terbuka setelah kamu lulus Gerbang Pulau ' + no + '. Gerbangnya ada di peta ' + E.PULAU_ISI[no - 2].nama + ', dan boleh dicoba kapan saja.');
    else toast(G.PULAU[no - 1].n + ' masih dibangun.');
  };
  const nama = E.PULAU_ISI[Math.min(pos.pulau, E.PULAU_ISI.length) - 1]?.nama ?? 'Pulau Hitung';
  return (
    <>
      <TopBar />
      <section className="map">
        <div style={{ padding: '14px 16px 0', color: '#fff' }}>
          <h2>Halo, {S.profil?.nama || 'Petualang'}!</h2>
          <p>{buka.length > 1 ? 'Ketuk pulau yang ingin kamu jelajahi. Sekarang kamu di ' + nama + '.' : 'Ketuk Pulau Hitung untuk melanjutkan.'}</p>
        </div>
        <div onClick={klik} onKeyDown={klik} dangerouslySetInnerHTML={{ __html: G.peta({ pin: true, buka, pinDi: Math.max(1, Math.min(pos.pulau, buka[buka.length - 1])) }) }} />
      </section>
      <Kaki />
    </>
  );
}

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
    if (!buka) return 'Zona ini terbuka setelah kamu lulus Gerbang Pulau ' + no + ' di peta ' + E.PULAU_ISI[no - 2].nama + '.';
    const syarat = zona.syarat[id];
    return syarat ? 'Level bonus ini terbuka setelah ' + E.NODE[syarat].title + ' dikuasai.' : 'Kuasai level sebelumnya dulu (minimal 2 bintang).';
  };
  const misiBuka = misiTerbuka(S, no);
  const tampilMisi = no === 1 ? zona.id === 'bilangan' : no === 2 ? zona.id === 'bilangan2' || zona.id === 'data2' : no === 3 ? zona.id === 'ukur3' || zona.id === 'geo3' : no === 4 ? zona.id === 'bilangan4' || zona.id === 'geo4' : zona.id === 'aljabar5' || zona.id === 'data5';
  const layarMisi = no === 1 ? 'misi' : no === 2 ? 'pesta' : no === 3 ? 'taman' : no === 4 ? 'harta' : 'paket';
  const berikut = E.PULAU_ISI[no], namaBerikut = E.NAMA_PULAU[no];
  const syaratMisi = SYARAT_MISI[no].map((id) => E.NODE[id].title).join(', ');
  const pulauIni = E.PULAU_ISI.filter((p) => pulauTerbuka(S, p.no));
  let k = 0;
  return (
    <>
      <TopBar />
      <section className="hero" style={{ padding: '18px 16px 16px', textAlign: 'left', alignItems: 'stretch' }}>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <div style={{ flex: 1 }}><h2>{P.nama}</h2><p>{P.kelas} · {P.fase} · {P.cam}</p></div>
          <Svg html={G.syamsi(64)} />
        </div>
        <div className="goal">
          <span className="small" style={{ fontWeight: 800 }}>Target hari ini: {Math.floor(det / 60)} dari 10 menit</span>
          <div className="bar" style={{ background: 'rgba(255,255,255,.35)' }}><i style={{ width: pct + '%' }} /></div>
        </div>
      </section>
      <div className="wrap">
        {pulauIni.length > 1 ? (
          <div className="pulau-tab" role="group" aria-label="Pilih pulau">
            {pulauIni.map((p) => <button key={p.no} aria-pressed={p.no === no} onClick={() => pilihPulau(p.no)}>{p.no}. {p.nama}</button>)}
          </div>
        ) : null}
        <div className="zones" role="tablist" aria-label={'Zona ' + P.nama}>
          {zs.map((z) => {
            const on = z.id === zona.id, selesai = zonaTerbuka(S, z) && zonaSelesai(S, z), tutup = !zonaTerbuka(S, z);
            return (
              <button key={z.id} role="tab" aria-selected={on} className={'zone ' + (on ? 'on' : tutup ? 'off' : '')} onClick={() => pilihZona(z.id)}>
                {selesai ? <Svg html={G.icon('check', 16, on ? '#fff' : 'var(--ok)')} /> : tutup ? <Svg html={G.icon('lock', 15)} /> : null}{z.nama}
                <span className="zpct">{persenZona(S, z)}%</span>
              </button>
            );
          })}
        </div>
        <div className="path" role="tabpanel" aria-label={'Zona ' + zona.nama}>
          {zona.seq.map((id) => {
            const N = E.NODE[id], n = S.nodes[id], open = terbuka(S, id), i = k++;
            const tag = N.bonus ? 'Bonus Cambridge' + (bonusWajib(S) ? ', wajib' : ', pilihan') : n?.tes && !n.bintang ? 'Lulus tes' : '';
            return (
              <button key={id} className={'node p' + (i % 4) + (open ? '' : ' lock') + (pos === id && buka ? ' now' : '')}
                onClick={() => open ? go('level', { node: id }) : toast(kunciPesan(id))}
                aria-label={N.title + (open ? ', ' + (n?.bintang ?? 0) + ' bintang' : ', terkunci')}>
                <span className="dot">{!open ? <Svg html={G.icon('lock', 28)} /> : N.bonus ? <span style={{ fontSize: id === 'bonus' ? 17 : 15 }}>{id === 'bonus' ? '2·5·10' : N.short}</span> : zona.main.indexOf(id) + 1}</span>
                <span className="nm">{N.title}</span>
                {tag ? <span className="tag">{tag}</span> : null}
                <span className="st">{open ? <Bintang n={n?.bintang ?? 0} size={18} /> : null}</span>
              </button>
            );
          })}
          {tampilMisi ? (
            <button className={'node misi p' + (k++ % 4) + (misiBuka ? '' : ' lock') + (posisi(S).id === 'misi' && posisi(S).pulau === no ? ' now' : '')}
              onClick={() => misiBuka ? go(layarMisi) : toast(P.misi + ' terbuka setelah ' + syaratMisi + ' dikuasai.')} aria-label={P.misi}>
              <span className="dot"><Svg html={misiBuka ? (no === 1 ? G.item('kue', 46) : G.lencana(no === 2 ? 'pesta' : no === 3 ? 'taman' : no === 4 ? 'harta' : 'paket', 50)) : G.icon('lock', 28)} /></span>
              <span className="nm">{P.misi}</span><span className="tag">Misi proyek</span>
              <span className="st">{misiSelesai(S, no) ? <Svg html={G.icon('check', 18, 'var(--ok)')} /> : null}</span>
            </button>
          ) : null}
          {berikut ? (
            <button className={'node gerbang p' + (k++ % 4) + (posisi(S).id === 'gerbang' && posisi(S).pulau === no ? ' now' : '')} onClick={() => go('gerbang', { pulau: no + 1 })} aria-label={'Gerbang ke ' + berikut.nama}>
              <span className="dot"><Svg html={G.lencana('gerbang' + (no + 1), 54)} /></span><span className="nm">Gerbang Pulau {no + 1}</span>
              <span className="tag">{gerbangLulus(S, no + 1) ? 'Sudah lulus' : 'Tantangan 10 soal'}</span>
              <span className="st">{gerbangLulus(S, no + 1) ? <Svg html={G.icon('check', 18, 'var(--ok)')} /> : null}</span>
            </button>
          ) : (
            <button className={'node lock p' + (k++ % 4)} onClick={() => toast(pulauSelesai(S, no) ? 'Kamu sudah menjelajahi ' + P.nama + '! ' + namaBerikut + ' masih dibangun.' : 'Gerbang ke ' + namaBerikut + ' masih dibangun.')}>
              <span className="dot"><Svg html={G.icon('lock', 28)} /></span><span className="nm">Gerbang Pulau {no + 1}</span><span className="tag">Segera</span><span className="st" />
            </button>
          )}
        </div>
        <div className="card">
          <h3>Lencanaku</h3>
          <div className="badges" style={{ marginTop: 10 }}>
            {Object.entries(LENCANA).filter(([, l]) => l.pulau === no).map(([key, l]) => {
              const punya = S.lencana.includes(key);
              return (
                <div key={key} className={'badge' + (punya ? '' : ' no')}>
                  <Svg html={G.lencana(key, 40)} />
                  <div>{l.nama}{punya ? null : <><br /><span className="small">{l.cara}</span></>}</div>
                </div>
              );
            })}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}><Svg html={G.icon('shield', 16)} /> Pelindung rangkaian minggu ini: {pelindungAda(S) ? '1 tersedia' : 'sudah terpakai'}</p>
        </div>
      </div>
      <Kaki />
    </>
  );
}
