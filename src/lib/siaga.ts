/* Penjaga halaman awal selama skrip utamanya masih diunduh. Teks SIAGA dipasang langsung di <head>, jadi ditulis
   dengan gaya lama yang dimengerti semua browser.
   1. Ketukan pada tombol dicatat dan ditandai [data-tunggu], lalu dijalankan oleh App begitu halaman siap.
   2. Kalau satu berkas skrip gagal diunduh, seluruh tombol mati. Halaman dimuat ulang sekali; kalau gagal lagi, pesan .macet tampil. */
export const SIAGA = `(function(w,d){var q=[],siap=0,K='amq-ulang';
d.addEventListener('click',function(e){var b=!siap&&e.target.closest&&e.target.closest('button');if(!b)return;q=q.filter(function(x){return x!==b});q.push(b);b.setAttribute('data-tunggu','')},true);
w.addEventListener('error',function(e){var t=e.target;if(siap||!t||t.tagName!=='SCRIPT'||(t.src||'').indexOf('/_next/static/')<0)return;
try{if(navigator.onLine!==false&&!sessionStorage.getItem(K)){sessionStorage.setItem(K,'1');siap=1;setTimeout(function(){location.reload()},600);return}}catch(x){}
d.documentElement.setAttribute('data-macet','')},true);
w.amqSiap=function(){siap=1;d.documentElement.removeAttribute('data-macet');try{sessionStorage.removeItem(K)}catch(x){}
var L=q;q=[];L.forEach(function(b){b.removeAttribute('data-tunggu');setTimeout(function(){if(b.isConnected)b.click()})})}})(window,document)`;

/** Dipanggil App setelah tombol-tombolnya hidup. */
export const siapDitekan = () => { (window as { amqSiap?: () => void }).amqSiap?.(); };
