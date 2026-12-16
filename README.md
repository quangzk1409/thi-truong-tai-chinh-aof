# Thị trường tài chính AOF

Trang ôn môn Thị trường tài chính: lý thuyết 7 chương, công thức, bài tập có lời giải từng bước, trắc nghiệm, tài khoản lưu tiến độ. HTML/CSS/JS thuần.

- Trang đang chạy: https://lms-thi-truong-tai-chinh.vercel.app
- `work/lms/`: mã nguồn và nội dung
- `work/lms/supabase/`: bảng tiến độ và hàm đăng ký
- `outputs/web/`: bản đã dựng, mở `index.html` là xem được

Đưa lên Vercel: chạy `vercel deploy --prod` trong `outputs/web`.

Dựng lại bằng `python work/lms/build.py` (cần Pillow) chỉ chạy được trên máy có đủ tài liệu gốc và ảnh quét. Các tệp đó không nằm trong repo.
