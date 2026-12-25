import { useMemo } from 'react';

/** Memasang string SVG milik aplikasi (src/lib/seni.ts dan src/lib/gfx.ts), bukan masukan pengguna.
    Objeknya diingat supaya React tidak memasang ulang gambar (dan mengulang animasinya) di setiap render. */
export function Svg({ html, className, style }: { html: string; className?: string; style?: React.CSSProperties }) {
  const isi = useMemo(() => ({ __html: html }), [html]);
  return <span className={className} style={{ display: 'inline-flex', ...style }} dangerouslySetInnerHTML={isi} />;
}
