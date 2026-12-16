# Design

Thế giới hình: bìa băng cassette tự viết. Màn hình vẫn là công cụ học; bìa băng chỉ cho chữ, màu, mật độ và một nét riêng.

## Màu
- Xanh bút bi `#1d3a94`: gáy điều hướng, nút chính, tiêu đề, bài đã đạt.
- Đỏ `#d02f2f` / chữ đỏ `#b72626`: ba sọc trên băng, viền focus, bước sai. Không dùng để trang trí chỗ khác.
- Lục `#1b6b45`: chỉ cho đáp án đúng sau khi chấm.
- Nền `#f4f6fc`, bề mặt `#fff`, đường kẻ `#cbd4ea`, chữ `#1b2440`, chữ phụ `#56607f`.

## Chữ
- Shantell Sans 700: tiêu đề trang, tiêu đề mục, tên mặt băng. Không dùng cho công thức, nhãn, nút, đoạn văn.
- Be Vietnam Pro 400/600/700: mọi thứ còn lại. Số trong bảng dùng tabular-nums.
- Công thức và ký hiệu: Cambria, Georgia, Times New Roman. Người dùng yêu cầu giữ nguyên, không đổi.
- Phông nằm ở `work/lms/fonts`, nhúng thẳng khi build.

## Bố cục
- Từ 781px: gáy xanh cố định bên trái. Nhỏ hơn: tên trang ở trên, 5 mục điều hướng ở đáy.
- Danh sách là hàng có đường kẻ, không phải lưới thẻ. Riêng 16 bài cô dặn ở trang chủ là bảng 4x4 liền khối dưới phần mở đầu, ô đặc xanh là bài nên làm tiếp. Nội dung căn giữa, rộng tối đa 1320px.

## Nét riêng
Cuộn băng ở trang chủ (`home.js`): diện tích băng ở lõi phải tỉ lệ với số bài cô dặn đã đạt. Băng quấn 1,1 giây khi tiến độ đổi; hai lõi quay chậm liên tục, lõi ít băng quay nhanh hơn, bấm vào băng để dừng. Tắt hết khi người dùng chọn giảm chuyển động.

## Trạng thái bài
Ô tròn cố định ở đầu hàng: rỗng là chưa làm, nửa là đang làm hoặc còn bước sai, đặc có dấu tích là đạt. Luôn kèm chữ.
