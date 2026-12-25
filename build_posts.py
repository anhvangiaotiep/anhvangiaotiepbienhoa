#!/usr/bin/env python3
"""Tạo trang riêng cho từng bài viết từ bai-viet.txt. Chạy: python3 build_posts.py
Định dạng mỗi bài:
=== 2026-12-18 | Tiêu đề bài
Mô tả: ...        (tùy chọn)
Từ khóa: a, b, c  (tùy chọn)
Hashtag: #a #b    (tùy chọn)
Ảnh: ten-anh.webp (tùy chọn, file nằm cùng thư mục gốc)
<dòng trống>
Nội dung bài..."""
import re,html,json,unicodedata,glob,os
U='https://anhvangiaotiepbienhoa.pages.dev/'
SUFFIX='-tieng-anh-giao-tiep-bien-hoa'   # phải giống slugify.SUFFIX trong slug.js
def slug(t):
    t=unicodedata.normalize('NFD',t.replace('đ','d').replace('Đ','D')); t=''.join(c for c in t if unicodedata.category(c)!='Mn')
    return re.sub(r'[^a-z0-9]+','-',t.lower()).strip('-')[:60]
E_=html.escape
CSS='body{margin:0;font:17px/1.75 system-ui,sans-serif;background:#f4f7fb;color:#1c2b40}main{max-width:720px;margin:auto;padding:20px 16px}h1,h2{color:#08264d;line-height:1.3}.card{background:#fff;border:1px solid #dde5ef;border-radius:14px;padding:18px 20px;margin:16px 0;overflow-wrap:anywhere}p{white-space:pre-line}a{color:#0757a6}time,.tags{font-size:14px;color:#5a6b82}img{max-width:100%;height:auto;border-radius:10px}.cta{background:#08264d;color:#fff;border-radius:14px;padding:16px 20px}.cta a{color:#ffd36d}'
def page(title,desc,url,body,extra='',og='article'):
    return f'''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E_(title)}</title><meta name="description" content="{E_(desc)}"><link rel="canonical" href="{url}">
<meta property="og:title" content="{E_(title)}"><meta property="og:description" content="{E_(desc)}"><meta property="og:type" content="{og}"><meta property="og:url" content="{url}"><meta property="og:image" content="{U}banner-anh-van-giao-tiep-bien-hoa.webp"><meta property="og:locale" content="vi_VN">
<link rel="icon" href="favicon.svg">{extra}<style>{CSS}</style></head><body><main><a href="/">← Trung tâm Anh văn giao tiếp Biên Hòa</a>{body}
<div class="cta"><b>Học thử miễn phí tại Biên Hòa</b><br>19/6 Đường Thầy Trần, KP6, phường Long Bình · <a href="tel:0903774745">0903 774 745</a> · <a href="https://zalo.me/0903774745">Zalo</a></div></main></body></html>'''
posts=[]
for blk in re.split(r'^===',open('bai-viet.txt',encoding='utf-8').read().replace('\r',''),flags=re.M)[1:]:
    head,*rest=blk.split('\n'); date,_,title=head.partition('|'); date,title=date.strip(),title.strip()
    meta={}; i=0
    while i<len(rest) and re.match(r'^(Mô tả|Từ khóa|Hashtag|Ảnh):',rest[i]): k,_,v=rest[i].partition(':'); meta[k]=v.strip(); i+=1
    body='\n'.join(rest[i:]).strip(); desc=meta.get('Mô tả') or re.sub(r'\s+',' ',body)[:155]
    posts.append(dict(date=date,title=title,body=body,desc=desc,kw=meta.get('Từ khóa',''),tags=meta.get('Hashtag',''),img=meta.get('Ảnh',''),file=f'bv-{date}-{slug(title)}{SUFFIX}'))
posts.sort(key=lambda p:p['date'],reverse=True)
for f in glob.glob('bv-*.html'): os.remove(f)
for p in posts:
    url=U+p['file']; d='/'.join(reversed(p['date'].split('-')))
    ld={"@context":"https://schema.org","@type":"Article","headline":p['title'],"description":p['desc'],"datePublished":p['date'],"inLanguage":"vi-VN","mainEntityOfPage":url,"author":{"@type":"Person","name":"Thầy Trần"},"publisher":{"@type":"Organization","name":"Tiếng Anh Giao Tiếp Biên Hòa"}}
    if p['img']: ld["image"]=U+p['img']
    img=f'<img src="{E_(p["img"])}" alt="{E_(p["title"])}">' if p['img'] else ''
    b=f'<article class="card"><time datetime="{p["date"]}">{d}</time><h1>{E_(p["title"])}</h1>{img}'+''.join(f'<p>{E_(x)}</p>' for x in p['body'].split('\n\n'))+(f'<div class="tags">{E_(p["tags"])}</div>' if p['tags'] else '')+'</article><a href="/bai-viet-tieng-anh-giao-tiep-bien-hoa">← Tất cả bài viết</a>'
    extra=(f'<meta name="keywords" content="{E_(p["kw"])}">' if p['kw'] else '')+f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>'
    open(p['file']+'.html','w',encoding='utf-8').write(page(p['title'],p['desc'],url,b,extra))
items=''.join(f'<article class="card"><time datetime="{p["date"]}">{"/".join(reversed(p["date"].split("-")))}</time><h2><a href="/{p["file"]}">{E_(p["title"])}</a></h2><p>{E_(p["desc"])}</p></article>' for p in posts)
LIST_KW='bài viết tiếng anh giao tiếp, mẫu câu tiếng anh mỗi ngày, học tiếng anh hằng ngày, tiếng anh giao tiếp biên hòa'
LIST_TAGS='#BaiVietTiengAnh #MauCauMoiNgay #TiengAnhGiaoTiep #BienHoa'
open(f'bai-viet{SUFFIX}.html','w',encoding='utf-8').write(page('Bài viết tiếng Anh giao tiếp hằng ngày | Tiếng Anh Giao Tiếp Biên Hòa','Mẫu câu và bài học tiếng Anh giao tiếp mỗi ngày từ trung tâm anh văn giao tiếp Biên Hòa.',U+'bai-viet'+SUFFIX,'<h1>Bài viết hằng ngày</h1><div class="tags">'+LIST_TAGS+'</div>'+items,'<meta name="keywords" content="'+LIST_KW+'">',og='website'))
print(len(posts),'bài,',[p['file'] for p in posts])
