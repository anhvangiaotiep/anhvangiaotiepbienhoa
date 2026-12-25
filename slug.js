/* Tạo đường dẫn (slug) từ tiêu đề tiếng Việt. Dùng chung cho trình duyệt và build.js. */
(function(root){
  function slugify(t){
    var s=String(t).replace(/đ/g,'d').replace(/Đ/g,'D').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
    if(s.length>70){s=s.slice(0,70);var i=s.lastIndexOf('-');if(i>30)s=s.slice(0,i)}
    return s;
  }
  /* Hậu tố SEO gắn vào cuối mọi đường dẫn (trừ trang chủ). Nhớ sửa cả SUFFIX trong build_posts.py. */
  slugify.SUFFIX='-tieng-anh-giao-tiep-bien-hoa';
  if(typeof module!=='undefined'&&module.exports)module.exports=slugify;else root.slugify=slugify;
})(typeof window!=='undefined'?window:this);
