# Tiếng Anh Giao Tiếp Biên Hòa (BINEC) — website nhiều trang

Mỗi **tab = một đường dẫn riêng** với `title`, `description`, `keywords`, hashtag, canonical, Open Graph và JSON-LD riêng.
**Tất cả tệp nằm ở thư mục gốc** (chỉ riêng `.github/workflows/build.yml` phải nằm trong thư mục `.github` theo quy định của GitHub).

## Tự động chạy trên GitHub
Mỗi lần bạn đẩy mã (hoặc sửa tệp trực tiếp trên GitHub) lên nhánh `main`, GitHub Actions tự động:
1. cài thư viện (`npm ci`),
2. tạo bài viết hằng ngày từ `bai-viet.txt`,
3. dựng 140 trang + `sitemap.xml` + `llms.txt` + `_redirects`,
4. prerender nội dung do JavaScript tạo ra,
5. commit kết quả vào repo.

Cloudflare Pages (đã nối với repo) thấy commit mới và tự triển khai. Không cần thêm khóa bí mật nào.

**Thiết lập một lần:** vào *Settings → Actions → General → Workflow permissions* và chọn **Read and write permissions**.
Có thể bấm chạy tay ở tab *Actions → Build website → Run workflow*.

## Các loại trang
| Loại trang | Đường dẫn | Số trang |
|---|---|---|
| Tab chính | `/`, `/khoa-hoc-tieng-anh-giao-tiep-bien-hoa`, `/thay-tran-tieng-anh-giao-tiep-bien-hoa`, `/danh-gia-tieng-anh-giao-tiep-bien-hoa`, `/thu-vien-hoc-tieng-anh-giao-tiep-bien-hoa`, `/bach-khoa-tieng-anh-tieng-anh-giao-tiep-bien-hoa`, `/flashcards-tieng-anh-giao-tiep-bien-hoa`, `/quiz-tieng-anh-giao-tiep-bien-hoa`, `/ngu-phap-12-thi-tieng-anh-giao-tiep-bien-hoa`, `/kiem-tra-trinh-do-tieng-anh-giao-tiep-bien-hoa`, `/goc-tieng-anh-tieng-anh-giao-tiep-bien-hoa`, `/tieng-anh-vui-nhon-tieng-anh-giao-tiep-bien-hoa`, `/bai-viet-tieng-anh-giao-tiep-bien-hoa`, `/hoi-dap-tieng-anh-giao-tiep-bien-hoa`, `/lien-he-tieng-anh-giao-tiep-bien-hoa` | 15 |
| Từng khóa học | `/khoa-hoc-<tên-khóa>-tieng-anh-giao-tiep-bien-hoa` | 16 |
| Từng chuyên mục thư viện | `/thu-vien-hoc-<chuyên-mục>-tieng-anh-giao-tiep-bien-hoa` | 10 |
| Từng bài Góc tiếng Anh | `/goc-tieng-anh-<tên-bài>-tieng-anh-giao-tiep-bien-hoa` | 100 |
| Bài viết hằng ngày | `/bv-YYYY-MM-DD-<tên-bài>-tieng-anh-giao-tiep-bien-hoa` | theo `bai-viet.txt` |

Mọi đường dẫn (trừ trang chủ) kết thúc bằng `-tieng-anh-giao-tiep-bien-hoa` (đặt ở `slug.js` và `build_posts.py`). Đường dẫn cũ được chuyển hướng 301 sang đường dẫn mới bằng `_redirects`.

## Sửa SEO của một tab
Sửa `title`, `description`, `keywords`, `hashtags`, `h1`, `intro` trong **`site.config.js`** rồi commit. GitHub tự dựng lại.
Muốn chạy thử trên máy: `npm ci` rồi `npm run build:all`.

## Các tệp nguồn (sửa tay) và tệp tự sinh (đừng sửa)
| Sửa tay | Vai trò |
|---|---|
| `site.config.js` | cấu hình SEO, đường dẫn, hashtag từng tab |
| `phan-*.html` | khung nội dung từng khối (hero, khóa học, quiz, FAQ, chân trang…) |
| `styles.css` | giao diện chung |
| `*-data.js` | dữ liệu khóa học, thư viện, bài viết |
| `courses.js`, `library.js`, `flashcards.js`, `quiz.js`, `grammar.js`, `level.js`, `articles.js`, `fun.js`, `encyclopedia.js`, `common.js`, `slug.js` | mã chạy theo từng trang |
| `bai-viet.txt` | bài viết hằng ngày |
| `build.js`, `prerender.js`, `build_posts.py` | trình dựng |

Tự sinh: mọi `*.html` ở gốc (trừ `phan-*.html`, `404.html`, các tệp xác minh), `site.css`, `sitemap.xml`, `llms.txt`, `_redirects`, `build-manifest.json`. Các tệp `phan-*` được gắn `noindex` trong `_headers`.

## Thêm một bài viết hằng ngày
Thêm khối bài vào `bai-viet.txt` (định dạng xem đầu `build_posts.py`) rồi commit.

## Thêm / đổi một tab
Thêm một mục vào `pages` trong `site.config.js` (và `phan-<tên>.html` nếu là nội dung mới) rồi commit.
