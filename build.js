#!/usr/bin/env node
/*
 * build.js — dựng toàn bộ website nhiều trang từ phan-*.html, styles.css, site.config.js và các tệp *-data.js (tất cả nằm ở thư mục gốc)
 *
 *   node build.js            dựng HTML (chưa gồm nội dung prerender)
 *   node prerender.js        chạy JS của từng trang để ghi sẵn nội dung vào HTML
 *   npm run build:all        bài viết + dựng + prerender (dùng lệnh này)
 *
 * Mỗi trang có: <title>, description, keywords, hashtag, canonical, Open Graph,
 * Twitter Card, JSON-LD, breadcrumb và liên kết nội bộ riêng.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const slugify = require('./slug.js');
const cfg = require('./site.config.js');
const SUF = slugify.SUFFIX;

const ROOT = __dirname, O = cfg.origin;
const R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => {
  s = String(s).replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const c = s.slice(0, n - 1), i = c.lastIndexOf(' ');
  return c.slice(0, i > n * 0.6 ? i : n - 1).replace(/[,;:.\- ]+$/, '') + '…';
};
const load = (f, name) => vm.runInNewContext(R(f) + '\n;' + name);
const pascal = t => slugify(t).split('-').slice(0, 5).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
const today = new Date().toISOString().slice(0, 10);
const year = new Date().getFullYear();

const courses = load('courses-data.js', 'courseInfo');
const topics = load('topics-data.js', 'topics');
const articles = load('articles-data.js', 'articleData');
const deep = load('deep-articles.js', 'deepArticles');
for (const t of Object.keys(deep)) {
  const a = articles.find(x => x.title === t);
  if (!a) throw new Error('Không tìm thấy bài: ' + t);
  Object.assign(a, deep[t]);
}

// ---- kiểm tra slug không trùng (trình duyệt và build phải sinh cùng đường dẫn)
for (const [name, list] of [['khóa học', courses.map(c => c[0])], ['chuyên mục', Object.values(topics).map(t => t.title)], ['bài viết', articles.map(a => a.title)]]) {
  const s = list.map(slugify);
  if (new Set(s).size !== s.length) throw new Error('Slug trùng ở danh sách ' + name);
}

const jsVer = {};
const jsTag = n => {
  const f = n + '.js';
  jsVer[n] = jsVer[n] || crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
  return `<script src="/${f}?v=${jsVer[n]}"></script>`;
};

const anchorMap = cfg.anchors;
const fixLinks = h => h.replace(/href="(#[a-z-]+)"/g, (m, a) => anchorMap[a] ? `href="${anchorMap[a]}"` : m);
const pageByPath = Object.fromEntries(cfg.pages.map(p => [p.path, p]));

// ---------- khối dùng chung ----------
// CSS dùng chung cho mọi trang: ghi ra site.css (trình duyệt lưu đệm, không nhúng lặp lại trong 140 trang)
const CSS = R('styles.css').replace(/\[href="(#[a-z-]+)"\]/g, (m, a) => cfg.anchors[a] ? `[href="${cfg.anchors[a]}"]` : m);
const cssVer = crypto.createHash('md5').update(CSS).digest('hex').slice(0, 8);
fs.writeFileSync(path.join(ROOT, 'site.css'), CSS);
const TOPLINE = R('phan-topline.html');
const FLOAT = R('phan-floating.html');
let FOOTER = R('phan-footer.html').replace('<span id="year"></span>', `<span id="year">${year}</span>`);
FOOTER = FOOTER.replace(/<div><h3>Explore<\/h3>.*?<\/div>/s,
  '<div><h3>Khám phá</h3><div class="footer-links">' +
  cfg.pages.filter(p => p.path !== '/').map(p => `<a href="${p.path}">${p.nav}</a>`).join('') + '</div></div>');
FOOTER = fixLinks(FOOTER);

const header = active => '<header class="header"><div class="wrap nav"><a class="brand" href="/"><span class="logo">BINEC</span><span class="brand-name">TIẾNG ANH GIAO TIẾP<small>BIÊN HÒA · PRACTICAL ENGLISH</small></span></a>' +
  '<button aria-label="Mở menu" class="mobile-toggle" id="menuToggle">☰</button><nav class="navlinks" id="navLinks" aria-label="Menu chính">' +
  cfg.pages.map(p => `<a href="${p.path}"${p.path === active ? ' class="active" aria-current="page"' : ''}>${p.nav}</a>`).join('') +
  '</nav><a class="nav-cta" href="/lien-he-tieng-anh-giao-tiep-bien-hoa">Liên hệ tư vấn ↗</a></div></header>';

const section = id => fixLinks(R(`phan-${id}.html`));

function head(p) {
  const url = O + (p.path === '/' ? '/' : p.path), img = O + (p.image || cfg.image);
  const tags = (p.hashtags || []).map(h => `<meta property="article:tag" content="${esc(h.replace('#', ''))}">`).join('');
  const graph = [Object.assign({}, cfg.org), {
    '@type': 'WebSite', '@id': O + '/#website', url: O + '/', name: cfg.brand, inLanguage: 'vi-VN', publisher: { '@id': cfg.org['@id'] },
  }];
  const crumbs = p.crumbs || [{ name: 'Trang chủ', path: '/' }, { name: p.nav || p.title, path: p.path }];
  graph.push({
    '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: O + (c.path === '/' ? '/' : c.path) })),
  });
  graph.push(Object.assign({
    '@type': p.schemaType || 'WebPage', '@id': url + '#webpage', url, name: p.title, description: p.description,
    inLanguage: 'vi-VN', isPartOf: { '@id': O + '/#website' }, about: { '@id': cfg.org['@id'] },
    breadcrumb: { '@id': url + '#breadcrumb' }, keywords: (p.keywords || []).join(', '),
    primaryImageOfPage: { '@type': 'ImageObject', url: img },
  }, p.schemaExtra || {}));
  if (p.extraGraph) graph.push(...p.extraGraph);
  return `<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n` +
    `<title>${esc(p.title)}</title>\n<meta name="description" content="${esc(p.description)}">\n` +
    `<meta name="keywords" content="${esc((p.keywords || []).join(', '))}">\n` +
    `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">\n<meta name="author" content="Anh Văn Giao Tiếp Biên Hòa">\n` +
    `<link rel="canonical" href="${url}">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="manifest" href="/site.webmanifest">\n` +
    `<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:type" content="${p.ogType || 'website'}">` +
    `<meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:site_name" content="${esc(cfg.brand)}"><meta property="og:locale" content="vi_VN">${tags}\n` +
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${img}">\n` +
    `<meta name="theme-color" content="#09264d">\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>\n` +
    `<link rel="stylesheet" href="/site.css?v=${cssVer}">\n</head>\n`;
}

const crumbsHtml = list => '<nav class="crumbs" aria-label="Breadcrumb">' + list.map((c, i) =>
  i === list.length - 1 ? `<span aria-current="page">${esc(c.name)}</span>` : `<a href="${c.path}">${esc(c.name)}</a>`).join(' › ') + '</nav>';
const hashtagsHtml = list => (list && list.length) ? '<ul class="hashtags" aria-label="Hashtag">' + list.map(h => `<li>${esc(h)}</li>`).join('') + '</ul>' : '';
const pageHero = (p, crumbs) => `<section class="page-hero"><div class="wrap">${crumbsHtml(crumbs)}<h1>${esc(p.h1)}</h1><p>${esc(p.intro)}</p>${hashtagsHtml(p.hashtags)}</div></section>`;

const exploreCards = list => '<div class="explore-grid">' + list.map(p =>
  `<a class="explore-card" href="${p.path}"><span class="ex-ico" aria-hidden="true">${p.icon}</span><b>${esc(p.nav.replace(' 🎉', ''))}</b><span>${esc(p.blurb)}</span></a>`).join('') + '</div>';
const related = paths => !paths ? '' : '<section class="related"><div class="wrap"><h2>Khám phá thêm</h2>' +
  exploreCards(paths.map(x => pageByPath[x]).filter(Boolean)) + '</div></section>';
const cta = (text) => `<section class="cta-band"><div class="wrap"><div><b>${esc(text || 'Học thử miễn phí tại Biên Hòa')}</b><span>${cfg.address}</span></div><div class="cta-actions"><a class="btn gold" href="tel:${cfg.phoneRaw}">☎ ${cfg.phone}</a><a class="btn light" href="https://zalo.me/${cfg.phoneRaw}" rel="noopener" target="_blank">Chat Zalo</a></div></div></section>`;

function shell(p, bodyMain, scripts, active) {
  return head(p) + `<body>\n${TOPLINE}\n${header(active || p.path)}\n<main id="main">\n${bodyMain}\n</main>\n${FOOTER}${FLOAT}\n` +
    ['common', ...scripts].map(jsTag).join('\n') + '\n</body></html>\n';
}

const out = new Map();           // đường dẫn tệp → nội dung
const manifest = [];             // các trang cần prerender
const add = (file, html, urlPath) => { out.set(file, html); manifest.push({ file, path: urlPath }); };
const sitemap = [];

// ---------- 1. các tab ----------
function dynamicBlock(name) {
  if (name === '@explore') {
    return '<section class="explore" id="explore"><div class="wrap"><div class="section-head"><div><div class="tagline">Khám phá website</div><h2>Mỗi nội dung có một trang riêng</h2><p>Chọn khóa học, thư viện, bài kiểm tra hoặc bài viết bạn cần. Tất cả đều miễn phí, không cần đăng nhập.</p></div></div>' +
      exploreCards(cfg.pages.filter(p => p.path !== '/')) + '</div></section>';
  }
  if (name === '@topic-links') {
    return '<section class="topic-links"><div class="wrap"><div class="section-head"><div><div class="tagline">10 chuyên mục</div><h2>Mỗi chuyên mục có một trang riêng</h2><p>Xem trọn 50 mục của từng chuyên mục trên một trang để đọc, in hoặc chia sẻ.</p></div></div><div class="explore-grid">' +
      Object.values(topics).map(t => `<a class="explore-card" href="/thu-vien-hoc-${slugify(t.title)}${SUF}"><b>${esc(t.title)}</b><span>${t.items.length} mục · ${esc(clip(t.description, 90))}</span></a>`).join('') +
      '</div></div></section>';
  }
  if (name === '@article-links') {
    const cats = [...new Set(articles.map(a => a.category))];
    return '<section class="article-links"><div class="wrap"><div class="section-head"><div><div class="tagline">Tất cả bài viết</div><h2>Danh sách 100 bài theo chuyên mục</h2></div></div>' +
      cats.map(c => `<h3>${esc(c)}</h3><ul>` + articles.filter(a => a.category === c).map(a => `<li><a href="/goc-tieng-anh-${slugify(a.title)}${SUF}">${esc(a.title)}</a></li>`).join('') + '</ul>').join('') +
      '</div></section>';
  }
  throw new Error('Khối động không biết: ' + name);
}

for (const p of cfg.pages) {
  if (p.external) { sitemap.push({ loc: p.path, lastmod: null, skip: true }); continue; }
  const isHome = p.path === '/';
  let main = p.sections.map(s => s.startsWith('@') ? dynamicBlock(s) : section(s)).join('\n');
  if (p.id === 'flashcards') {
    main = main.replace('<div class="flash-controls"', '<label class="flash-topic"><span>Chủ đề</span><select class="select" id="flashTopic" aria-label="Chọn chủ đề flashcards"></select></label><div class="flash-controls"');
  }
  if (!isHome) main = pageHero(p, [{ name: 'Trang chủ', path: '/' }, { name: p.nav.replace(' 🎉', ''), path: p.path }]) + '\n' + main;
  main += '\n' + (isHome ? cta() : related(p.related) + cta());
  const meta = Object.assign({}, p);
  if (p.faqSchema) {
    const faqs = [...R('phan-faq.html').matchAll(/<summary>(.*?)<\/summary><p>(.*?)<\/p>/gs)];
    meta.extraGraph = [{ '@type': 'FAQPage', '@id': O + p.path + '#faq', mainEntity: faqs.map(m => ({ '@type': 'Question', name: m[1].replace(/<[^>]+>/g, ''), acceptedAnswer: { '@type': 'Answer', text: m[2].replace(/<[^>]+>/g, '') } })) }];
  }
  if (p.id === 'courses') meta.schemaType = 'CollectionPage';
  add(p.file || p.path.slice(1) + '.html', shell(meta, main, p.scripts), p.path);
  sitemap.push({ loc: p.path, lastmod: today });
}

// ---------- 2. trang khóa học ----------
const splitList = s => String(s).split(/;\s*/).map(x => x.trim()).filter(Boolean);
const listHtml = s => '<ul class="detail-list">' + splitList(s).map(x => `<li>${esc(x.replace(/\.$/, ''))}</li>`).join('') + '</ul>';
courses.forEach((c, i) => {
  const slug = slugify(c[0]) + SUF, pth = '/khoa-hoc-' + slug, name = c[0];
  const p = {
    path: pth, nav: name, schemaType: 'WebPage',
    title: clip(`${name} tại Biên Hòa | BINEC`, 66),
    description: clip(`${name} tại Biên Hòa: ${c[2]}`, 158),
    keywords: [name.toLowerCase(), `${name.toLowerCase()} biên hòa`, 'tiếng anh giao tiếp biên hòa', 'BINEC', c[1].toLowerCase()],
    hashtags: ['#' + pascal(name), '#KhoaHocTiengAnh', '#TiengAnhBienHoa', '#BINEC'],
    h1: `${name} tại Biên Hòa`, intro: c[2],
    crumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Khóa học', path: '/khoa-hoc-tieng-anh-giao-tiep-bien-hoa' }, { name, path: pth }],
    ogType: 'article',
  };
  p.extraGraph = [{
    '@type': 'Course', '@id': O + pth + '#course', name, description: c[2], inLanguage: name.startsWith('Vietnamese') ? 'vi' : 'vi-VN',
    provider: { '@id': cfg.org['@id'] }, url: O + pth, teaches: splitList(c[6]).slice(0, 8).join('; '),
    educationalLevel: c[1], hasCourseInstance: { '@type': 'CourseInstance', courseMode: ['onsite', 'online'] },
  }];
  const others = courses.map((x, j) => ({ x, j })).filter(o => o.j !== i);
  const rel = others.slice(Math.max(0, Math.min(i - 2, others.length - 4)), Math.max(0, Math.min(i - 2, others.length - 4)) + 4);
  const main = pageHero(p, p.crumbs) + `
<section class="course-page"><div class="wrap course-page-grid">
<article class="course-main">
<div class="course-focus"><span class="pill">${esc(c[1])}</span><p>${esc(c[4])}</p></div>
<h2>Phù hợp với ai?</h2><p>${esc(c[5])}</p>
<h2>Nội dung học</h2>${listHtml(c[6])}
<h2>Hoạt động thực hành</h2>${listHtml(c[7])}
<h2>Kết quả hướng tới</h2><p>${esc(c[8])}</p>
<p class="course-note">Lịch học, hình thức (1 kèm 1, nhóm, trực tiếp hoặc online) và học phí được tư vấn theo mục tiêu của từng học viên. Vui lòng liên hệ để xác nhận.</p>
</article>
<aside class="course-side"><div class="side-card"><h3>Đăng ký học thử miễn phí</h3><p>Kiểm tra trình độ và trao đổi lộ trình với Thầy Trần.</p><a class="btn gold" href="tel:${cfg.phoneRaw}">☎ ${cfg.phone}</a><a class="btn" href="https://zalo.me/${cfg.phoneRaw}" rel="noopener" target="_blank">Nhắn Zalo tư vấn</a><a class="side-link" href="/kiem-tra-trinh-do-tieng-anh-giao-tiep-bien-hoa">Làm bài kiểm tra trình độ →</a></div></aside>
</div></section>
<section class="related"><div class="wrap"><h2>Khóa học khác</h2><div class="explore-grid">${rel.map(o => `<a class="explore-card" href="/khoa-hoc-${slugify(o.x[0])}${SUF}"><span class="ex-ico" aria-hidden="true">${o.x[3]}</span><b>${esc(o.x[0])}</b><span>${esc(clip(o.x[2], 100))}</span></a>`).join('')}</div><p><a class="back-link" href="/khoa-hoc-tieng-anh-giao-tiep-bien-hoa">← Xem cả 16 chương trình</a></p></div></section>
${cta()}`;
  add(`khoa-hoc-${slug}.html`, shell(p, main, [], '/khoa-hoc-tieng-anh-giao-tiep-bien-hoa'), pth);
  sitemap.push({ loc: pth, lastmod: today });
});

// ---------- 3. trang chuyên mục thư viện ----------
Object.values(topics).forEach(t => {
  const slug = slugify(t.title) + SUF, pth = '/thu-vien-hoc-' + slug, n = t.items.length;
  const p = {
    path: pth, nav: t.title,
    title: clip(`${t.title}: ${n} Mẫu Câu & Từ Vựng Tiếng Anh | BINEC`, 66),
    description: clip(`${t.description} Gồm ${n} mục có nghĩa tiếng Việt, ví dụ và ngữ cảnh sử dụng.`, 158),
    keywords: [t.title.toLowerCase(), `${t.title.toLowerCase()} tiếng anh`, 'mẫu câu tiếng anh', 'từ vựng tiếng anh', 'tiếng anh giao tiếp biên hòa'],
    hashtags: ['#' + pascal(t.title), '#MauCauTiengAnh', '#TuVungTiengAnh', '#BienHoa'],
    h1: `${t.title}: ${n} mẫu câu và từ vựng tiếng Anh`, intro: t.description,
    crumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Thư viện học', path: '/thu-vien-hoc-tieng-anh-giao-tiep-bien-hoa' }, { name: t.title, path: pth }],
    schemaType: 'CollectionPage',
  };
  const cards = t.items.map(it => `<article class="phrase"><span class="phrase-no">${it.type === 'phrase' ? 'PHRASE' : 'VOCABULARY'} · ${it.id}</span><h3>${esc(it.en)}</h3><div class="translation">${esc(it.vi)}</div><div class="example"><b>Example:</b> ${esc(it.example)}<br><span>${esc(it.exampleVi)}</span></div><div class="context">Ứng dụng: ${esc(it.context)}</div></article>`).join('');
  const others = Object.values(topics).filter(x => x !== t);
  const main = pageHero(p, p.crumbs) + `<section class="library topic-page"><div class="wrap"><div class="phrase-grid">${cards}</div>
<p class="topic-actions"><a class="btn" href="/flashcards-tieng-anh-giao-tiep-bien-hoa">Ôn bằng flashcards →</a> <a class="btn light" href="/thu-vien-hoc-tieng-anh-giao-tiep-bien-hoa">Tìm trong cả 500 mục</a></p></div></section>
<section class="related"><div class="wrap"><h2>Chuyên mục khác</h2><div class="explore-grid">${others.map(x => `<a class="explore-card" href="/thu-vien-hoc-${slugify(x.title)}${SUF}"><b>${esc(x.title)}</b><span>${x.items.length} mục</span></a>`).join('')}</div></div></section>${cta()}`;
  add(`thu-vien-hoc-${slug}.html`, shell(p, main, [], '/thu-vien-hoc-tieng-anh-giao-tiep-bien-hoa'), pth);
  sitemap.push({ loc: pth, lastmod: today });
});

// ---------- 4. bài viết Góc tiếng Anh ----------
const paragraphs = txt => {
  const s = String(txt).split(/(?<=[.!?])\s+/), out2 = [];
  for (let i = 0; i < s.length; i += 3) out2.push(s.slice(i, i + 3).join(' '));
  return out2;
};
articles.forEach((a, i) => {
  const slug = slugify(a.title) + SUF, pth = '/goc-tieng-anh-' + slug;
  const p = {
    path: pth, nav: a.title, ogType: 'article',
    title: a.seoTitle || clip(`${a.title} | Góc Tiếng Anh BINEC`, 66), description: clip(a.description, 158),
    keywords: String(a.keywords).split(/,\s*/).filter(Boolean), hashtags: String(a.hashtags).split(/\s+/).filter(Boolean),
    h1: a.title, intro: a.description,
    crumbs: [{ name: 'Trang chủ', path: '/' }, { name: 'Góc tiếng Anh', path: '/goc-tieng-anh-tieng-anh-giao-tiep-bien-hoa' }, { name: a.title, path: pth }],
  };
  p.extraGraph = [{
    '@type': 'Article', '@id': O + pth + '#article', headline: a.title, description: a.description, keywords: p.keywords.join(', '),
    articleSection: a.category, inLanguage: 'vi-VN', mainEntityOfPage: { '@id': O + pth + '#webpage' },
    author: { '@type': 'Person', name: 'Thầy Trần' }, publisher: { '@id': cfg.org['@id'] }, image: O + cfg.image,
  }];
  const prev = articles[i - 1], next = articles[i + 1];
  const same = articles.filter(x => x.category === a.category && x !== a).slice(0, 4);
  const main = pageHero(p, p.crumbs) + `
<section class="article-page"><div class="wrap article-wrap"><article class="prose">
<p class="article-cat"><a href="/goc-tieng-anh-tieng-anh-giao-tiep-bien-hoa">Góc tiếng Anh</a> · ${esc(a.category)}</p>
${a.html || paragraphs(a.content).map(x => `<p>${esc(x)}</p>`).join('\n')}
<div class="article-tags"><b>Từ khóa:</b> ${p.keywords.map(esc).join(', ')}</div>
<nav class="article-nav" aria-label="Bài trước và bài sau">${prev ? `<a href="/goc-tieng-anh-${slugify(prev.title)}${SUF}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="/goc-tieng-anh-${slugify(next.title)}${SUF}">${esc(next.title)} →</a>` : '<span></span>'}</nav>
</article>
<aside class="course-side"><div class="side-card"><h3>Muốn luyện cùng giáo viên?</h3><p>Học thử miễn phí và nhận lộ trình theo mục tiêu của bạn tại Biên Hòa.</p><a class="btn gold" href="tel:${cfg.phoneRaw}">☎ ${cfg.phone}</a><a class="btn" href="/khoa-hoc-tieng-anh-giao-tiep-bien-hoa">Xem khóa học</a><a class="side-link" href="/kiem-tra-trinh-do-tieng-anh-giao-tiep-bien-hoa">Kiểm tra trình độ →</a></div>
<div class="side-card"><h3>Cùng chuyên mục</h3><ul class="side-list">${same.map(x => `<li><a href="/goc-tieng-anh-${slugify(x.title)}${SUF}">${esc(x.title)}</a></li>`).join('')}</ul></div></aside>
</div></section>${cta()}`;
  add(`goc-tieng-anh-${slug}.html`, shell(p, main, [], '/goc-tieng-anh-tieng-anh-giao-tiep-bien-hoa'), pth);
  sitemap.push({ loc: pth, lastmod: today });
});

// ---------- 5. ghi tệp ----------
const MAN = path.join(ROOT, 'build-manifest.json');
let prev = { files: [], pages: [] };
try { prev = JSON.parse(fs.readFileSync(MAN, 'utf8')); } catch (e) { /* lần đầu */ }
for (const f of prev.files || []) if (!out.has(f)) { try { fs.unlinkSync(path.join(ROOT, f)); } catch (e) { /* đã xóa */ } }
const prevByPath = Object.fromEntries((prev.pages || []).map(p => [p.path, p]));
// lastmod chỉ đổi khi nội dung trang thật sự đổi (tránh cập nhật ngày cho cả 140 trang mỗi lần build)
for (const m of manifest) {
  m.hash = crypto.createHash('md5').update(out.get(m.file)).digest('hex').slice(0, 10);
  const old = prevByPath[m.path];
  m.lastmod = old && old.hash === m.hash && old.lastmod ? old.lastmod : today;
}
for (const [f, html] of out) fs.writeFileSync(path.join(ROOT, f), html);
fs.writeFileSync(MAN, JSON.stringify({ files: [...out.keys()], pages: manifest }, null, 1));
const lastmodOf = Object.fromEntries(manifest.map(m => [m.path, m.lastmod]));

// ---------- 6. sitemap.xml (tab + khóa học + chuyên mục + bài viết + bài hằng ngày) ----------
const posts = fs.readdirSync(ROOT).filter(f => /^bv-\d{4}-\d{2}-\d{2}-.+\.html$/.test(f)).map(f => ({ loc: '/' + f.replace(/\.html$/, ''), lastmod: f.slice(3, 13) }));
const postsLast = posts.map(x => x.lastmod).sort().pop() || today;
const urls = sitemap.map(s => s.skip ? { loc: s.loc, lastmod: postsLast } : { loc: s.loc, lastmod: lastmodOf[s.loc] || today }).concat(posts);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${O}${u.loc === '/' ? '/' : u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n');

fs.writeFileSync(path.join(ROOT, 'sitemap.txt'), urls.map(u => O + u.loc).join('\n') + '\n');

// ---------- 6b. _redirects: đường dẫn cũ (chưa có hậu tố, kể cả dạng thư mục /khoa-hoc/x) → đường dẫn mới, 301 ----------
const redirects = [];
for (const u of [...manifest.map(m => m.path), ...cfg.pages.filter(p => p.external).map(p => p.path), ...posts.map(p => p.loc)]) {
  if (!u.endsWith(SUF)) continue;                       // trang chủ
  const old = u.slice(0, -SUF.length);
  redirects.push(`${old} ${u} 301`);
  const mm = old.match(/^\/(khoa-hoc|thu-vien-hoc|goc-tieng-anh)-(.+)$/);
  if (mm && !pageByPath[u]) redirects.push(`/${mm[1]}/${mm[2]} ${u} 301`);
}
fs.writeFileSync(path.join(ROOT, '_redirects'), '# Tự sinh bởi build.js — không sửa tay\n' + redirects.join('\n') + '\n');

// ---------- 7. llms.txt ----------
const line = p => `- ${p.nav.replace(' 🎉', '')}: ${O}${p.path} — ${p.blurb}`;
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# Anh Văn Giao Tiếp Biên Hòa (BINEC)

> Website đào tạo tiếng Anh giao tiếp tại Biên Hòa, Đồng Nai. Nội dung hướng đến người mất gốc, người đi làm và người cần dùng tiếng Anh trong đời sống, học tập và công việc.

## Các trang chính
${cfg.pages.map(line).join('\n')}

## Khóa học (mỗi khóa một trang)
${courses.map(c => `- ${c[0]}: ${O}/khoa-hoc-${slugify(c[0])}${SUF}`).join('\n')}

## Chuyên mục thư viện (mỗi chuyên mục một trang)
${Object.values(topics).map(t => `- ${t.title}: ${O}/thu-vien-hoc-${slugify(t.title)}${SUF}`).join('\n')}

## Bài viết Góc tiếng Anh
Danh sách đầy đủ 100 bài: ${O}/goc-tieng-anh${SUF}

## Liên hệ
- Điện thoại / Zalo: ${cfg.phone}
- Email: ${cfg.email}
- Địa chỉ: ${cfg.address}

## Lưu ý
Thông tin khóa học, lịch học và học phí cần được xác nhận trực tiếp với trung tâm. Tài liệu này chỉ hỗ trợ hệ thống đọc hiểu cấu trúc website; không thay thế nội dung từng trang.
`);

console.log(`Đã dựng ${out.size} trang: ${cfg.pages.filter(p => !p.external).length} tab, ${courses.length} khóa học, ${Object.keys(topics).length} chuyên mục, ${articles.length} bài viết; sitemap ${urls.length} URL.`);
