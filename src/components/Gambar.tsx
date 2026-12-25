/** Memasang string SVG milik aplikasi (src/lib/seni.ts dan src/lib/gfx.ts), bukan masukan pengguna. */
export function Svg({ html, className, style }: { html: string; className?: string; style?: React.CSSProperties }) {
  return <span className={className} style={{ display: 'inline-flex', ...style }} dangerouslySetInnerHTML={{ __html: html }} />;
}
