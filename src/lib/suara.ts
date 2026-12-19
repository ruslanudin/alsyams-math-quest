/* Membacakan soal dengan suara bawaan browser (Web Speech API).
   Nanti diganti rekaman suara untuk kelas 1, seperti di cetak biru. */
import { lisan } from './engine.ts';

export function ucap(teks: string, aktif: boolean, paksa = false): boolean {
  if (!paksa && !aktif) return true;
  try {
    const ss = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!ss) return false;
    ss.cancel();
    const u = new SpeechSynthesisUtterance(lisan(teks));
    u.lang = 'id-ID';
    u.rate = 0.9;
    const v = ss.getVoices().find((x) => /^id/i.test(x.lang));
    if (v) u.voice = v;
    ss.speak(u);
    return true;
  } catch {
    return false;
  }
}
