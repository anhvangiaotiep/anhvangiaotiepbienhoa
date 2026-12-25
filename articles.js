(function(){
if(!document.getElementById('articleGrid'))return;
const $=id=>document.getElementById(id);
function safeText(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// 100 searchable articles
const cats=[...new Set(articleData.map(x=>x.category))];while($('articleCategory').options.length>1)$('articleCategory').remove(1);cats.forEach(c=>{let o=document.createElement('option');o.value=c;o.textContent=c;$('articleCategory').appendChild(o)});
let articlePage=0;
function renderArticles(){
 let q=$('articleSearch').value.toLowerCase().trim(),cat=$('articleCategory').value;
 let arr=articleData.filter(a=>(!cat||a.category===cat)&&(!q||[a.title,a.description,a.hashtags,a.keywords,a.content].join(' ').toLowerCase().includes(q)));
 let start=articlePage*12,view=arr.slice(start,start+12);
 $('articleCount').textContent=`Hiển thị ${view.length} / ${arr.length} bài viết phù hợp · Tổng thư viện ${articleData.length} bài`;
 $('articleGrid').innerHTML=view.map((a,i)=>`<article class="article-card"><div class="meta">${safeText(a.category)} · BÀI ${start+i+1}</div><h3><a href="/goc-tieng-anh-${slugify(a.title)}${slugify.SUFFIX}">${safeText(a.title)}</a></h3><p>${safeText(a.description)}</p><div class="hashtags">${safeText(a.hashtags)}</div><p style="font-size:11px;color:#6b8299"><b>Keywords:</b> ${safeText(a.keywords)}</p><details><summary>Đọc nội dung bài viết</summary><div class="body-copy">${safeText(a.content)}</div></details></article>`).join('')||'<div class="empty">Không tìm thấy bài viết phù hợp.</div>';
 $('articlePrev').disabled=articlePage===0;$('articleNext').disabled=start+12>=arr.length;
}
$('articleSearch').addEventListener('input',()=>{articlePage=0;renderArticles()});
$('articleCategory').addEventListener('change',()=>{articlePage=0;renderArticles()});
$('articlePrev').onclick=()=>{articlePage=Math.max(0,articlePage-1);renderArticles()};
$('articleNext').onclick=()=>{articlePage++;renderArticles()};
renderArticles();
})();
