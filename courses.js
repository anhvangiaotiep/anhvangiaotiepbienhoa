(function(){
const courseGrid=document.getElementById('courseGrid');if(!courseGrid)return;
courseGrid.innerHTML=''; // markup tĩnh được dựng sẵn (tools/prerender.js); xóa để gắn lại sự kiện, tránh nhân đôi
courseInfo.forEach((c,i)=>{
 let d=document.createElement('article');
 d.className='course'+(i===2?' course-featured':'');
 d.innerHTML=`<div class="num">CHƯƠNG TRÌNH ${String(i+1).padStart(2,'0')} <span>${c[3]}</span></div>
 <h3>${c[0]}</h3><span class="pill">${c[1]}</span><p>${c[2]}</p>
 <button type="button" aria-expanded="false">Khám phá nội dung khóa học <span aria-hidden="true">＋</span></button>
 <a class="course-link" href="/khoa-hoc-${slugify(c[0])}${slugify.SUFFIX}">Xem trang riêng của khóa học →</a>
<div class="course-detail">
 <div class="course-detail-block"><b>Phù hợp với</b><p>${c[5]}</p></div>
 <div class="course-detail-block"><b>Nội dung học</b><p>${c[6]}</p></div>
 <div class="course-detail-block"><b>Hoạt động thực hành</b><p>${c[7]}</p></div>
 <div class="course-detail-outcome"><b>Kết quả hướng tới</b><p>${c[8]}</p></div>
 </div>`;
 let btn=d.querySelector('button');
 btn.onclick=()=>{let detail=d.querySelector('.course-detail');detail.classList.toggle('open');btn.setAttribute('aria-expanded',detail.classList.contains('open'));btn.innerHTML=detail.classList.contains('open')?'Thu gọn nội dung <span aria-hidden="true">−</span>':'Khám phá nội dung khóa học <span aria-hidden="true">＋</span>'};
 courseGrid.appendChild(d);
});
})();
