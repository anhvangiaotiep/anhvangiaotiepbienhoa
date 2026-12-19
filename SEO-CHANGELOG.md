# Nhật ký tối ưu SEO/AEO – Anh Văn Giao Tiếp Biên Hòa

## Đã chỉnh sửa
- Tối ưu title, meta description (rút gọn), robots meta, Open Graph và Twitter Card cho trang chủ.
- Bổ sung `areaServed`, `knowsAbout`, `sameAs` và `contactPoint` vào JSON-LD hiện có; giữ nguyên các thông tin doanh nghiệp đã có trong website.
- Tạo `llms.txt` với các URL/anchor đang tồn tại. Đây là tài liệu bổ trợ, không bảo đảm được AI lập chỉ mục hay trích dẫn.
- Cập nhật `sitemap.xml` với ngày sửa đổi trang chủ; giữ các URL bài viết hiện có.
- Thêm `404.html` có `noindex`.
- Bổ sung một số HTTP security headers an toàn trong `_headers`, không thêm CSP có thể làm hỏng inline JS/CSS hiện tại.
- Sửa đường dẫn gốc trong `prerender.js`: script nằm ở thư mục gốc dự án, vì vậy `ROOT` phải là `__dirname` (bản cũ trỏ nhầm lên thư mục cha). Cập nhật hướng dẫn trong README.
- Bổ sung robots meta cho trang danh sách bài viết và bài viết hiện tại.
- Loại khỏi bản deploy tệp `danh-gia-cu-chua-xac-minh.html`: đây là kho đánh giá cũ có ghi chú chưa xác minh và không nên được xuất bản công khai.

## Kiểm tra đã thực hiện
- `node --check` cho tất cả tệp JavaScript: đạt.
- Phân tích cú pháp JSON-LD: đạt.
- Kiểm tra ID trùng lặp trong HTML đầy đủ: đạt.
- Kiểm tra `lang="vi"`: đạt (ngoại trừ tệp xác minh Yandex).
- Kiểm tra XML sitemap: đạt.
- Kiểm tra các liên kết/tài nguyên nội bộ trong HTML: đạt.

## Chưa thể xác nhận trong môi trường xử lý
- Chưa chạy được `npm run check` / `npm run prerender` vì môi trường không tải hoàn tất dependency `jsdom` khi chạy `npm ci`.
- Chưa kiểm tra trực tiếp trạng thái index của Google/Bing, DNS, Cloudflare dashboard, hay quyền truy cập crawler ngoài Internet.
- Chưa deploy lên Cloudflare Pages; bản ZIP này chỉ là mã nguồn đã chỉnh sửa.

## Việc cần làm sau khi tải ZIP
1. Giải nén, chạy `npm ci`.
2. Chạy `npm run check`. Nếu báo các khối SSR lệch sau khi thay đổi nội dung JS, chạy `npm run prerender`, rồi chạy lại `npm run check`.
3. Deploy thư mục dự án lên Cloudflare Pages.
4. Mở thử `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/404.html`.
5. Gửi sitemap trong Google Search Console và Bing Webmaster Tools.
6. Xác nhận thông tin địa chỉ, số điện thoại, hồ sơ Google Business Profile và mọi thông tin thương hiệu trước khi phát hành.

## Lưu ý SEO nội dung
Bài viết mẫu hiện tại còn rất ngắn. Nên mở rộng thành bài hướng dẫn có ví dụ, ngữ cảnh sử dụng, cách phát âm/biến thể và liên kết tới khóa học liên quan. Không tạo đánh giá học viên, chứng chỉ, kết quả học tập hoặc thông tin doanh nghiệp không có bằng chứng.
