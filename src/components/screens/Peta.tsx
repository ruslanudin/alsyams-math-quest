'use client';
import * as G from '@/lib/gfx.ts';
import * as E from '@/lib/engine.ts';
import type { NodeId } from '@/lib/engine.ts';
import { LENCANA, MAIN, TARGET_DETIK, bonusWajib, misiTerbuka, pelindungAda, posisi, terbuka, today } from '@/lib/store.ts';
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

const SEQ: NodeId[] = ['n1', 'n2', 'bonus', 'n3', 'n4', 'n5', 'n6'];

export function Pulau() {
  const { S, go, toast } = useGame();
  const det = S.waktu[today()] || 0;
  const pct = Math.min(100, Math.round((det / TARGET_DETIK) * 100));
  const pos = posisi(S).id;
  const misiBuka = misiTerbuka(S);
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
        <div className="zones" role="list">
          {['Bilangan', 'Aljabar', 'Pengukuran', 'Geometri', 'Data dan Peluang'].map((z, i) => (
            <span key={z} role="listitem" className={'zone ' + (i === 0 ? 'on' : 'off')}>
              {i ? <Svg html={G.icon('lock', 16)} /> : null}{z}{i ? ' · segera' : ''}
            </span>
          ))}
        </div>
        <div className="path">
          {SEQ.map((id, i) => {
            const N = E.NODE[id], n = S.nodes[id], open = terbuka(S, id);
            const tag = N.bonus ? 'Bonus Cambridge' + (bonusWajib(S) ? ', wajib' : ', pilihan') : n?.tes && !n.bintang ? 'Lulus tes' : '';
            return (
              <button key={id} className={'node p' + (i % 4) + (open ? '' : ' lock') + (pos === id ? ' now' : '')}
                onClick={() => open ? go('level', { node: id }) : toast(N.bonus ? 'Level bonus ini terbuka setelah Bilangan sampai 100 dikuasai.' : 'Kuasai level sebelumnya dulu (minimal 2 bintang).')}
                aria-label={N.title + (open ? ', ' + (n?.bintang ?? 0) + ' bintang' : ', terkunci')}>
                <span className="dot">{!open ? <Svg html={G.icon('lock', 28)} /> : N.bonus ? <span style={{ fontSize: 17 }}>2·5·10</span> : MAIN.indexOf(id) + 1}</span>
                <span className="nm">{N.title}</span>
                {tag ? <span className="tag">{tag}</span> : null}
                <span className="st">{open ? <Bintang n={n?.bintang ?? 0} size={18} /> : null}</span>
              </button>
            );
          })}
          <button className={'node misi p3' + (misiBuka ? '' : ' lock') + (pos === 'misi' ? ' now' : '')}
            onClick={() => misiBuka ? go('misi') : toast('Misi terbuka setelah Tambah dan Kurang sampai 20 dikuasai.')} aria-label="Misi Warung Mini">
            <span className="dot"><Svg html={misiBuka ? G.item('kue', 46) : G.icon('lock', 28)} /></span>
            <span className="nm">Misi Warung Mini</span><span className="tag">Misi proyek</span>
            <span className="st">{S.misi.selesai ? <Svg html={G.icon('check', 18, 'var(--ok)')} /> : null}</span>
          </button>
          <button className="node lock p0" onClick={() => toast('Gerbang ke Kepulauan Kali-Bagi akan berisi tantangan campuran lima zona. Segera hadir.')}>
            <span className="dot"><Svg html={G.icon('lock', 28)} /></span><span className="nm">Gerbang Pulau 2</span><span className="tag">Segera</span><span className="st" />
          </button>
        </div>
        <div className="card">
          <h3>Lencanaku</h3>
          <div className="badges" style={{ marginTop: 10 }}>
            {Object.entries(LENCANA).map(([k, l]) => {
              const punya = S.lencana.includes(k);
              return (
                <div key={k} className={'badge' + (punya ? '' : ' no')}>
                  <Svg html={G.lencana(k, 40)} />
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
