/* Chức năng dùng chung: năm ở chân trang, nút menu trên điện thoại. */
(function(){
  var y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
  var t=document.getElementById('menuToggle'),n=document.getElementById('navLinks');
  if(t&&n){
    t.onclick=function(){n.classList.toggle('open')};
    n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){n.classList.remove('open')})});
  }
})();
