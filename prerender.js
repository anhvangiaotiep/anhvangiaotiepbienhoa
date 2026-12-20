/*
 * prerender.js — ghi sẵn nội dung do JavaScript tạo ra vào HTML của TỪNG trang.
 *
 * build.js dựng khung từng trang (khóa học, thư viện, quiz, bài viết…) với các khối rỗng.
 * Script này mở từng trang trong jsdom, chờ JS chạy xong, rồi chép HTML của các khối bên dưới
 * vào lại tệp, nằm giữa <!--ssr--> … <!--/ssr--> để Google đọc được mà không cần chạy JS.
 * Khi trình duyệt tải trang, JS vẫn chạy và dựng lại đúng nội dung đó (không nhân đôi).
 *
 *   node prerender.js           ghi vào các tệp
 *   node prerender.js --check   chỉ kiểm tra (exit 1 nếu nội dung cần prerender lại)
 */
const fs = require('fs');
const path = require('path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');

const ROOT = __dirname;
const ORIGIN = 'https://anhvangiaotiepbienhoa.pages.dev';
const CHECK = process.argv.includes('--check');
const MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'build-manifest.json'), 'utf8')).pages;

// Các khối được dựng sẵn (id phần tử); trang nào không có khối nào thì bỏ qua khối đó.
const TARGETS = [
  'courseGrid',
  'topicTabs', 'topicIntro', 'itemCount', 'phraseGrid',
  'flashTopic', 'flashFront', 'flashBack', 'flashProgress',
  'quizArea',
  'structureGrid', 'tenseSelect',
  'articleCategory', 'articleCount', 'articleGrid',
  'funDailyText', 'funCategory', 'funCount', 'funPage', 'funGrid',
  'oeCount', 'oeItems',
];
const START = '<!--ssr-->', END = '<!--/ssr-->';

function innerRange(src, id) {
  const m = new RegExp('<([a-zA-Z0-9]+)\\b[^>]*\\bid="' + id + '"[^>]*>').exec(src);
  if (!m) return null;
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

async function render(html, urlPath) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String(e.detail || e.message || e).split('\n')[0]));
  vc.on('error', e => errors.push('console.error: ' + e));
  class Loader extends ResourceLoader {
    fetch(url) {
      const u = new URL(url);
      if (u.origin !== ORIGIN) return null;
      return Promise.resolve(fs.readFileSync(path.join(ROOT, decodeURIComponent(u.pathname))));
    }
  }
  const dom = new JSDOM(html, {
    url: ORIGIN + urlPath, runScripts: 'dangerously', resources: new Loader(),
    pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.alert = () => { errors.push('alert() được gọi khi tải trang'); };
      w.Element.prototype.scrollIntoView = function () {};
      // Math.random cố định để mỗi lần prerender ra cùng một kết quả.
      let a = 20261219;
      w.Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    },
  });
  await new Promise(r => dom.window.addEventListener('load', r));
  await new Promise(r => setTimeout(r, 150));
  return { dom, errors };
}

(async () => {
  let changedFiles = 0, totalErrors = 0;
  for (const { file, path: urlPath } of MANIFEST) {
    const full = path.join(ROOT, file);
    const src = fs.readFileSync(full, 'utf8');
    const present = TARGETS.filter(id => innerRange(src, id));
    if (!present.length) continue;                        // trang không có khối động
    const { dom, errors } = await render(src, urlPath);
    const doc = dom.window.document;
    let out = src, changed = 0;
    for (const id of present) {
      const el = doc.getElementById(id);
      if (!el) { errors.push('Sau khi chạy JS không thấy #' + id); continue; }
      const html = START + el.innerHTML.split(START).join('').split(END).join('') + END;
      const [a, b] = innerRange(out, id);
      if (out.slice(a, b) !== html) { out = out.slice(0, a) + html + out.slice(b); changed++; }
    }
    dom.window.close();
    if (errors.length) { totalErrors += errors.length; console.error(`✗ ${urlPath}\n   - ` + [...new Set(errors)].join('\n   - ')); }
    if (changed) { changedFiles++; if (!CHECK) fs.writeFileSync(full, out); }
    console.log(`${changed ? '•' : '='} ${urlPath} (${present.length} khối${changed ? ', cập nhật ' + changed : ''})`);
  }
  console.log(CHECK ? (changedFiles ? `LỆCH: ${changedFiles} trang cần prerender lại` : 'OK: nội dung tĩnh khớp với JS')
                    : `Xong. Đã cập nhật ${changedFiles} trang.`);
  process.exit(totalErrors || (CHECK && changedFiles) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
