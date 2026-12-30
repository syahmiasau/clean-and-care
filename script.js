// ---- Tetapan: ubah nombor dan harga di sini ----
const WHATSAPP = '60148138485';
const SESI = ' / sesi', BULAN = ' / bulan';
// [label, harga minimum, harga maksimum (null = "Dari"), skop, unit]. Minimum null = sebut harga.
const HARGA = {
  rumah: [
    ['Apartment / kondominium', 160, 160, '2 cleaner, sehingga 3 jam. Ruang utama, 1–2 bilik dan 1 tandas.', SESI],
    ['Rumah teres 1 tingkat', 190, 190, '2 cleaner, sehingga 3 jam. Ruang utama, bilik, dapur dan tandas.', SESI],
    ['Rumah teres 2 tingkat', 280, 280, '2 cleaner, sehingga 4 jam. Ruang utama, bilik, dapur dan tandas.', SESI],
    ['Semi-D / banglo', 350, null, 'Sebut harga selepas semakan gambar atau lawatan.', SESI]
  ],
  pejabat: [
    ['Kecil, hingga ±1,000 kaki²', 180, 180, '2 cleaner, sehingga 3 jam.', SESI],
    ['Sederhana, ±1,001–2,500 kaki²', 280, 280, '2 cleaner, sehingga 4 jam.', SESI],
    ['Lebih besar', null, null, 'Harga berdasarkan keluasan, tandas, pantry dan kekerapan.', ''],
    ['Kontrak 5 hari seminggu', null, null, 'Jadual pekerja dan skop khusus.', '']
  ],
  deep: [
    ['Apartment / kondominium', 350, 550, 'Bergantung keluasan dan tahap kekotoran.', ''],
    ['Rumah teres', 550, 950, 'Bergantung keluasan dan tahap kekotoran.', ''],
    ['Premis lain', null, null, 'Hantar gambar untuk sebut harga.', '']
  ],
  langganan: [
    ['Home Basic, 2 sesi', 320, 320, 'Skop dan tempoh standard yang dipersetujui bagi setiap lawatan.', BULAN],
    ['Home Premium, 4 sesi', 600, 600, 'Skop dan tempoh standard yang dipersetujui bagi setiap lawatan.', BULAN],
    ['Office Basic, 2 sesi', 360, 360, 'Untuk pejabat kecil.', BULAN],
    ['Office Premium, 4 sesi', 680, 680, 'Untuk pejabat kecil.', BULAN],
    ['Office Plus, 8 sesi', 1280, null, 'Skop dan jam dipersetujui bersama.', BULAN]
  ]
};
const RENO = { min: 1.2, max: 2, minimum: 450 };
const TAMBAHAN = { peti: ['Dalam peti sejuk', 35, 60], oven: ['Dalam oven', 40, 70], kaca: ['Tingkap tambahan', 30, null], jam: ['Tambah 1 jam', 45, 45] };

const $ = s => document.querySelector(s);
const waLink = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
$('#tahun').textContent = new Date().getFullYear();

// ---- Menu telefon ----
const menu = $('#menu'), menuBtn = $('.menu-btn');
const setMenu = o => { menu.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); menuBtn.textContent = o ? 'Tutup' : 'Menu'; };
menuBtn.onclick = () => setMenu(!menu.classList.contains('open'));
// Submenu servis
const drop = $('.drop'), dropBtn = $('.drop button');
const setDrop = o => { drop.classList.toggle('open', o); dropBtn.setAttribute('aria-expanded', o); };
dropBtn.onclick = () => setDrop(!drop.classList.contains('open'));
document.addEventListener('click', e => { if (!drop.contains(e.target)) setDrop(false); });
drop.addEventListener('keydown', e => { if (e.key === 'Escape' && drop.classList.contains('open')) { e.stopPropagation(); setDrop(false); dropBtn.focus(); } });
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

// ---- Borang pertanyaan ----
$('#tanya').addEventListener('submit', e => {
  e.preventDefault();
  const t = e.target.elements, n = t.nama.value.trim();
  window.open(waLink(`Hai Clean & Care${n ? `, saya ${n}` : ''}.\n\n${t.mesej.value.trim()}`), '_blank', 'noopener');
});

// ---- Kalkulator (laman utama sahaja) ----
if ($('#calc')) {
const f = $('#calc').elements;
const rm = n => 'RM' + Math.round(n).toLocaleString('en-MY');
function isiJenis() {
  const s = f.servis.value, reno = s === 'reno';
  $('#f-jenis').hidden = reno; $('#f-luas').hidden = !reno;
  $('#f-jenis span').textContent = s === 'langganan' ? 'Pakej' : 'Jenis premis';
  // Tambahan dikira setiap sesi, jadi tidak dicampur dengan harga bulanan.
  $('#f-extra').hidden = s === 'langganan';
  f.luas.disabled = !reno;
  if (!reno) f.jenis.replaceChildren(...HARGA[s].map((j, i) => new Option(j[0], i)));
  kira();
}
function extras() {
  return f.servis.value === 'langganan' ? [] : [...document.querySelectorAll('[name=extra]:checked')].map(c => TAMBAHAN[c.value]);
}
function kira() {
  let label, lo, hi, skop, unit = '';
  if (f.servis.value === 'reno') {
    const l = Math.max(0, +f.luas.value || 0);
    label = `${l.toLocaleString('en-MY')} kaki²`;
    lo = Math.max(RENO.minimum, l * RENO.min); hi = Math.max(RENO.minimum, l * RENO.max);
    skop = 'RM1.20–RM2.00 sekaki persegi, minimum RM450. Penilaian tapak diperlukan.';
  } else [label, lo, hi, skop, unit] = HARGA[f.servis.value][+f.jenis.value];
  let teks = 'Sebut harga';
  if (lo !== null) {
    for (const [, a, b] of extras()) { lo += a; hi = hi === null || b === null ? null : hi + b; }
    teks = (hi === null ? 'Dari ' + rm(lo) : lo === hi ? rm(lo) : `${rm(lo)}–${rm(hi)}`) + unit;
  }
  $('#jumlah').textContent = teks; $('#skop').textContent = skop;
  return { label, teks };
}
f.servis.onchange = isiJenis;
$('#calc').addEventListener('input', e => { if (e.target !== f.servis) kira(); });
const kini = new Date();
f.tarikh.min = [kini.getFullYear(), String(kini.getMonth() + 1).padStart(2, '0'), String(kini.getDate()).padStart(2, '0')].join('-');
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => { f.servis.value = a.dataset.pick; isiJenis(); }));
$('#calc').addEventListener('submit', e => {
  e.preventDefault();
  const k = kira(), x = extras().map(t => t[0]).join(', ');
  const t = f.tarikh.value && f.tarikh.value.split('-').reverse().join('/');
  const baris = [
    'Hai Clean & Care, saya ingin membuat tempahan.', '',
    `Servis: ${f.servis.selectedOptions[0].text}`, `Butiran: ${k.label}`,
    x && `Tambahan: ${x}`, `Anggaran di laman web: ${k.teks}`,
    f.nama.value.trim() && `Nama: ${f.nama.value.trim()}`, f.kawasan.value.trim() && `Kawasan: ${f.kawasan.value.trim()}`,
    t && `Tarikh pilihan: ${t}`, f.nota.value.trim() && `Catatan: ${f.nota.value.trim()}`
  ].filter(b => b || b === '');
  window.open(waLink(baris.filter((b, i) => b || i === 1).join('\n')), '_blank', 'noopener');
});
const minta = new URLSearchParams(location.search).get('servis');
if ([...f.servis.options].some(o => o.value === minta)) f.servis.value = minta;
isiJenis();
}

// ---- Tab harga ----
const tabs = [...document.querySelectorAll('[role=tab]')];
function pilih(t, fokus) {
  tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
  if (fokus) t.focus();
}
tabs.forEach((t, i) => {
  t.onclick = () => pilih(t);
  t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) pilih(tabs[(i + d + tabs.length) % tabs.length], true); };
});

// ---- Tingkap berhabuk di bahagian atas ----
(() => {
  if (!$('.pane')) return;
  const pane = $('.pane'), cv = pane.querySelector('canvas'), cloth = $('.cloth'), cap = $('.window figcaption');
  const siap = () => { cap.textContent = 'Bersih & kemas sentiasa.'; };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { cv.remove(); siap(); return; }
  const c = cv.getContext('2d', { willReadFrequently: true });
  const W = cv.width = 720, H = cv.height = 600;
  c.fillStyle = 'rgba(158,150,132,.8)'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = Math.random() < .5 ? 'rgba(96,86,66,.28)' : 'rgba(222,214,196,.35)';
    c.beginPath(); c.arc(Math.random() * W, Math.random() * H, Math.random() * 3.2, 0, 7); c.fill();
  }
  for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(92,82,62,.13)'; c.fillRect(Math.random() * W, 0, 2 + Math.random() * 7, H * (.3 + Math.random() * .7)); }
  c.globalCompositeOperation = 'destination-out'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 118;
  let last = null, auto = true, n = 0;
  function lap(x, y) {
    c.beginPath(); c.moveTo(...(last || [x, y])); c.lineTo(x + .1, y); c.stroke(); last = [x, y];
    cloth.style.opacity = 1;
    cloth.style.transform = `translate(${x / W * pane.clientWidth - cloth.clientWidth / 2}px,${y / H * pane.clientHeight - cloth.clientHeight / 2}px)`;
    if (!auto && ++n % 12 === 0) {
      const d = c.getImageData(0, 0, W, H).data; let k = 0, all = 0;
      for (let i = 3; i < d.length; i += 400) { all++; if (d[i] < 40) k++; }
      if (k / all > .9) { c.fillRect(0, 0, W, H); siap(); }
    }
  }
  // Satu lapan automatik, kemudian pelawat boleh sambung sendiri.
  const jalur = [[40, 70], [660, 90], [60, 200], [650, 270], [80, 370], [430, 420]];
  let mula;
  function gerak(t) {
    if (!auto) return;
    mula ??= t + 500;
    const p = Math.max(0, Math.min(1, (t - mula) / 2600)) * (jalur.length - 1), i = Math.min(jalur.length - 2, Math.floor(p)), q = p - i;
    if (t >= mula) lap(jalur[i][0] + (jalur[i + 1][0] - jalur[i][0]) * q, jalur[i][1] + (jalur[i + 1][1] - jalur[i][1]) * q);
    if (p < jalur.length - 1) requestAnimationFrame(gerak); else { auto = false; last = null; }
  }
  requestAnimationFrame(gerak);
  pane.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && !e.buttons) return;
    if (auto) { auto = false; last = null; }
    const r = cv.getBoundingClientRect(); lap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H);
  });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(v => pane.addEventListener(v, () => { last = null; }));
})();
