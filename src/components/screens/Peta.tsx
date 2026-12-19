'use client';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { LENCANA, TARGET_DETIK, bonusWajib, misiTerbuka, pelindungAda, persenZona, posisi, posisiZona, terbuka, today, zonaSelesai } from '@/lib/store.ts';
import { Bintang, Kaki, Svg, TopBar, useGame } from '../ui.tsx';

export function Dunia() {
  const { S, go, toast } = useGame();
  const klik = (e: React.MouseEvent | React.KeyboardEvent) => {
    const g = (e.target as Element).closest('[data-act]') as SVGGElement | null;
    if (!g) return;
    if ('key' in e) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
    if (g.dataset.act === 'island') go('pulau');
    else toast(G.PULAU[Number(g.dataset.arg)].n + ' terbuka setelah Gerbang Pulau 1. Pulau ini masih dibangun.');
  };
  return (
    <>
      <TopBar />
      <section className="map">
        <div style={{ padding: '14px 16px 0', color: '#fff' }}>
          <h2>Halo, {S.profil?.nama || 'Petualang'}!</h2>
          <p>Ketuk Pulau Hitung untuk melanjutkan.</p>
        </div>
        <div onClick={klik} onKeyDown={klik} dangerouslySetInnerHTML={{ __html: G.peta({ pin: true }) }} />
      </section>
      <Kaki />
    </>
  );
}

export function Pulau() {
  const { S, ubah, go, toast, data } = useGame();
  const det = S.waktu[today()] || 0;
  const pct = Math.min(100, Math.round((det / TARGET_DETIK) * 100));
  const misiBuka = misiTerbuka(S);
  const zona = E.ZONA_BY[(data.zona as E.ZonaId) || S.zona || 'bilangan'];
  const pos = posisiZona(S, zona);
  const pilihZona = (id: E.ZonaId) => { ubah((S2) => { S2.zona = id; }); go('pulau', { zona: id }); };
  const kunciPesan = (id: NodeId) => {
    const syarat = zona.syarat[id];
    return syarat ? 'Level bonus ini terbuka setelah ' + E.NODE[syarat].title + ' dikuasai.' : 'Kuasai level sebelumnya dulu (minimal 2 bintang).';
  };
  const semuaSelesai = E.ZONA.every((z) => zonaSelesai(S, z)) && S.misi.selesai;
  let k = 0;
  return (
    <>
      <TopBar />
      <section className="hero" style={{ padding: '18px 16px 16px', textAlign: 'left', alignItems: 'stretch' }}>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <div style={{ flex: 1 }}><h2>Pulau Hitung</h2><p>Kelas 1–2 · Fase A · Cambridge Stage 1–2</p></div>
          <Svg html={G.syamsi(64)} />
        </div>
        <div className="goal">
          <span className="small" style={{ fontWeight: 800 }}>Target hari ini: {Math.floor(det / 60)} dari 10 menit</span>
          <div className="bar" style={{ background: 'rgba(255,255,255,.35)' }}><i style={{ width: pct + '%' }} /></div>
        </div>
      </section>
      <div className="wrap">
        <div className="zones" role="tablist" aria-label="Zona Pulau Hitung">
          {E.ZONA.map((z) => {
            const on = z.id === zona.id, selesai = zonaSelesai(S, z);
            return (
              <button key={z.id} role="tab" aria-selected={on} className={'zone ' + (on ? 'on' : '')} onClick={() => pilihZona(z.id)}>
                {selesai ? <Svg html={G.icon('check', 16, on ? '#fff' : 'var(--ok)')} /> : null}{z.nama}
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
              <button key={id} className={'node p' + (i % 4) + (open ? '' : ' lock') + (pos === id ? ' now' : '')}
                onClick={() => open ? go('level', { node: id }) : toast(kunciPesan(id))}
                aria-label={N.title + (open ? ', ' + (n?.bintang ?? 0) + ' bintang' : ', terkunci')}>
                <span className="dot">{!open ? <Svg html={G.icon('lock', 28)} /> : N.bonus ? <span style={{ fontSize: id === 'bonus' ? 17 : 15 }}>{id === 'bonus' ? '2·5·10' : N.short}</span> : zona.main.indexOf(id) + 1}</span>
                <span className="nm">{N.title}</span>
                {tag ? <span className="tag">{tag}</span> : null}
                <span className="st">{open ? <Bintang n={n?.bintang ?? 0} size={18} /> : null}</span>
              </button>
            );
          })}
          {zona.id === 'bilangan' ? (
            <button className={'node misi p' + (k++ % 4) + (misiBuka ? '' : ' lock') + (posisi(S).id === 'misi' ? ' now' : '')}
              onClick={() => misiBuka ? go('misi') : toast('Misi terbuka setelah Tambah dan Kurang sampai 20 dikuasai.')} aria-label="Misi Warung Mini">
              <span className="dot"><Svg html={misiBuka ? G.item('kue', 46) : G.icon('lock', 28)} /></span>
              <span className="nm">Misi Warung Mini</span><span className="tag">Misi proyek</span>
              <span className="st">{S.misi.selesai ? <Svg html={G.icon('check', 18, 'var(--ok)')} /> : null}</span>
            </button>
          ) : null}
          <button className={'node lock p' + (k++ % 4)} onClick={() => toast(semuaSelesai ? 'Kamu sudah menyelesaikan Pulau Hitung! Gerbang ke Kepulauan Kali-Bagi masih dibangun.' : 'Gerbang ke Kepulauan Kali-Bagi terbuka setelah kelima zona dan misi Warung Mini selesai. Pulau 2 masih dibangun.')}>
            <span className="dot"><Svg html={G.icon('lock', 28)} /></span><span className="nm">Gerbang Pulau 2</span><span className="tag">Segera</span><span className="st" />
          </button>
        </div>
        <div className="card">
          <h3>Lencanaku</h3>
          <div className="badges" style={{ marginTop: 10 }}>
            {Object.entries(LENCANA).map(([key, l]) => {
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
