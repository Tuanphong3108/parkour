/* Service worker để chơi offline.
   - Thêm file mới vào game thì thêm vào SHELL (hoặc MEDIA) bên dưới.
   - Đổi nội dung một file trong MEDIA thì tăng số của MEDIA_CACHE.
   - Đổi danh sách SHELL thì tăng số của SHELL_CACHE. */
const PREFIX = 'parkour-'; // origin github.io dùng chung với app khác, chỉ đụng cache của game này
const SHELL_CACHE = PREFIX + 'shell-v8';
const MEDIA_CACHE = PREFIX + 'media-v1';

const SHELL = [
  './index.html', './style.css', './textures.js', './game.js', './favicon.svg', './ui.css', './ui.js',
  './fonts/gsf-latin.woff2', './fonts/gsf-latin-ext.woff2', './fonts/gsf-vietnamese.woff2',
  './fonts/opensans-latin.woff2', './fonts/opensans-latin-ext.woff2', './fonts/opensans-vietnamese.woff2', './minecraft.ttf', './minecraft_ten.ttf',
  './in.ogg', './out.ogg', './click_stereo.mp3', './release.mp3',
  './challenge_complete.ogg', './nether_portal_ambient.ogg', './portal_teleportation.ogg',
  ...['chet', 'dia_nguk', 'diem_hoi_sinh', 'hard', 'hardcore', 'howdidwegethere', 'ket_thuc',
    'ko_dung_lenh', 'ko_the_nhan', 'menu_context', 'thu_thach_moi', 'tu_do'].map(n => `./ACHIEVEMENTS/${n}.png`)
];
// Nhạc nền nặng (~23 MB): để cache riêng, khỏi tải lại mỗi lần cập nhật game
const MEDIA = ['./Nhac_Chill_Minecraft.mp3', './Mark_Rober_Boss_Theme.mp3', './Mark Rober.ogg', './mark boss.mp3'];

const abs = path => new URL(path, self.registration.scope).href;
const MEDIA_URLS = new Set(MEDIA.map(abs));
const PAGE_URL = abs('./index.html');
const FILES = [...SHELL.map(p => [SHELL_CACHE, abs(p)]), ...MEDIA.map(p => [MEDIA_CACHE, abs(p)])];

let filling = null;
// Tải những file còn thiếu; lỗi file nào thì lần mở sau tải lại file đó
function fillCaches() {
  filling ||= (async () => {
    let missing = 0;
    for (const [name, url] of FILES) {
      try {
        const cache = await caches.open(name);
        if (await cache.match(url)) continue;
        const res = await fetch(url, { cache: 'no-cache' });
        if (res.status !== 200) throw new Error(res.status);
        await cache.put(url, res);
      } catch (e) { missing++; }
    }
    return missing;
  })().finally(() => { filling = null; });
  return filling;
}

self.addEventListener('install', event => {
  event.waitUntil(fillCaches().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(n => n.startsWith(PREFIX) && n !== SHELL_CACHE && n !== MEDIA_CACHE);
    await Promise.all(old.map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'CACHE_ALL') return;
  event.waitUntil(fillCaches().then(missing => event.source.postMessage({ type: 'OFFLINE_STATUS', missing })));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  url.search = url.hash = '';

  if (req.mode === 'navigate') {
    if (url.href === self.registration.scope || url.href === PAGE_URL) event.respondWith(fresh(event, PAGE_URL));
    return;
  }
  // <audio> xin từng khúc (Range): phải tự cắt từ bản đã lưu, không thì offline bị câm
  if (req.headers.has('range')) event.respondWith(ranged(req, url.href));
  else if (/\.(js|css)$/.test(url.pathname)) event.respondWith(fresh(event, url.href));
  else event.respondWith(asset(event, url.href));
});

// Trang và code (html/js/css): ưu tiên mạng để các file không bị lệch bản nhau,
// mất mạng hoặc mạng lag quá 3 giây thì lấy bản đã lưu
async function fresh(event, key) {
  const cache = await caches.open(SHELL_CACHE);
  const network = fetch(event.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.status === 200) await cache.put(key, res.clone());
    return res;
  });
  event.waitUntil(network.catch(() => {}));
  const saved = await cache.match(key);
  if (!saved) return network;
  const timeout = new Promise(resolve => setTimeout(resolve, 3000, saved.clone()));
  return Promise.race([network.then(res => res.ok ? res : saved), timeout]).catch(() => saved);
}

// File khác: dùng bản đã lưu ngay; file nhẹ thì cập nhật ngầm
async function asset(event, url) {
  const media = MEDIA_URLS.has(url);
  const cache = await caches.open(media ? MEDIA_CACHE : SHELL_CACHE);
  const saved = await cache.match(url);
  if (saved && media) return saved;
  const network = fetch(event.request, { cache: 'no-cache' }).then(async res => {
    if (res.status === 200) await cache.put(url, res.clone()).catch(() => {});
    return res;
  });
  if (!saved) return network;
  event.waitUntil(network.catch(() => {}));
  return saved;
}

async function ranged(req, url) {
  const saved = await caches.match(url);
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range'));
  if (!saved || !m || (!m[1] && !m[2])) return fetch(req);
  const blob = await saved.blob();
  const size = blob.size;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  const contentType = saved.headers.get('Content-Type') || (/\.mp3$/i.test(url) ? 'audio/mpeg' : /\.ogg$/i.test(url) ? 'audio/ogg' : '');
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': contentType,
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}
