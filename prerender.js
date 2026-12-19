/*
 * prerender.js — dựng sẵn nội dung do JavaScript tạo ra vào index.html.
 *
 * Vấn đề: khóa học, thư viện, flashcards, quiz, cấu trúc câu, bài viết, Fun Zone, Encyclopedia
 * đều do library.js / grammar-test.js / fun.js / encyclopedia.js tạo bằng JS nên HTML gốc rỗng
 * ("Đang tải…"). Bot chưa chạy JS (hoặc chạy chậm) sẽ không thấy gì.
 *
 * Cách làm: nạp index.html + toàn bộ JS vào jsdom, chờ JS chạy xong, lấy HTML của các khối
 * bên dưới và ghi lại vào index.html, nằm giữa 2 dấu <!--ssr--> … <!--/ssr-->.
 * Khi trình duyệt tải trang, JS vẫn chạy và dựng lại đúng nội dung đó (gắn sự kiện, không nhân đôi).
 *
 * Dùng:   cd tools && npm install && npm run prerender     (ghi đè index.html)
 *         npm run check                                    (chỉ kiểm tra, không ghi; exit 1 nếu lệch)
 * Chạy lại mỗi khi sửa library.js, grammar-test.js, fun.js, encyclopedia.js hoặc khung HTML.
 */
const fs = require('fs');
const path = require('path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const INDEX = path.join(ROOT, 'index.html');
const ORIGIN = 'https://anhvangiaotiepbienhoa.pages.dev';
const CHECK = process.argv.includes('--check');

// Các khối được dựng sẵn (id phần tử). Bỏ qua bài test 50 câu vì thứ tự câu hỏi được xáo ngẫu nhiên.
const TARGETS = [
  'courseGrid',                                              // 16 khóa học
  'topicTabs', 'topicIntro', 'itemCount', 'phraseGrid',      // thư viện 500 mục (trang đầu)
  'flashFront', 'flashBack', 'flashProgress',                // flashcards
  'quizArea',                                                // quiz phản xạ
  'structureGrid', 'tenseSelect',                            // 100 cấu trúc câu + 12 thì
  'articleCategory', 'articleCount', 'articleGrid',          // Góc tiếng Anh
  'funDailyText', 'funCategory', 'funCount', 'funPage', 'funGrid', // Fun Zone
  'oeCount', 'oeItems',                                      // Encyclopedia
  'year',
];

const START = '<!--ssr-->', END = '<!--/ssr-->';

// Tìm [vị trí sau thẻ mở, vị trí trước thẻ đóng] của phần tử có id, có đếm thẻ lồng nhau.
function innerRange(src, id) {
  const m = new RegExp('<([a-zA-Z0-9]+)\\b[^>]*\\bid="' + id + '"[^>]*>').exec(src);
  if (!m) throw new Error('Không thấy phần tử #' + id + ' trong index.html');
  const tag = m[1].toLowerCase(), from = m.index + m[0].length;
  const re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
  re.lastIndex = from;
  let depth = 1, t;
  while ((t = re.exec(src))) {
    depth += t[1] ? -1 : 1;
    if (!depth) return [from, t.index];
  }
  throw new Error('Không tìm được thẻ đóng của #' + id);
}

async function render(html) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.detail || e.message || e).split('\n')[0]));
  vc.on('error', e => errors.push('console.error: ' + e));
  class Loader extends ResourceLoader {
    fetch(url) {
      const u = new URL(url);
      if (u.origin !== ORIGIN) return null;                   // không tải gì từ bên ngoài
      return Promise.resolve(fs.readFileSync(path.join(ROOT, decodeURIComponent(u.pathname))));
    }
  }
  const dom = new JSDOM(html, {
    url: ORIGIN + '/', runScripts: 'dangerously', resources: new Loader(),
    pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.alert = () => { errors.push('alert() được gọi khi tải trang'); };
      w.Element.prototype.scrollIntoView = function () {};
      // Math.random cố định (mulberry32) để mỗi lần prerender ra cùng một kết quả ("Thử thách hôm nay" không đổi mỗi lần build).
      let a = 20261219;
      w.Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    },
  });
  await new Promise(r => dom.window.addEventListener('load', r));
  await new Promise(r => setTimeout(r, 300));
  return { dom, errors };
}

(async () => {
  let src = fs.readFileSync(INDEX, 'utf8');
  const { dom, errors } = await render(src);
  const doc = dom.window.document;

  let out = src, changed = 0;
  for (const id of TARGETS) {
    const el = doc.getElementById(id);
    if (!el) throw new Error('Sau khi chạy JS không thấy #' + id);
    const html = START + el.innerHTML.split(START).join('').split(END).join('') + END; // <select> giữ lại comment cũ vì JS chỉ thêm option
    const [a, b] = innerRange(out, id);
    if (out.slice(a, b) !== html) { out = out.slice(0, a) + html + out.slice(b); changed++; console.log('  • khác: #' + id); }
  }
  dom.window.close();

  if (errors.length) { console.error('Lỗi khi chạy JS của trang:\n - ' + [...new Set(errors)].join('\n - ')); }
  if (CHECK) {
    console.log(changed ? `LỆCH: ${changed} khối cần prerender lại (chạy: npm run prerender)` : 'OK: nội dung tĩnh khớp với JS');
    process.exit(changed || errors.length ? 1 : 0);
  }
  fs.writeFileSync(INDEX, out);
  console.log(`Đã ghi index.html — cập nhật ${changed}/${TARGETS.length} khối (${Buffer.byteLength(src)} → ${Buffer.byteLength(out)} bytes).`);
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
