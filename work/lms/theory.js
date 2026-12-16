// Nội dung từng chương nằm ở theory/1.md … theory/7.md.
const courseTheory = [
  {id:1, title:"Tổng quan về thị trường tài chính", deck:"Chuong_1_TTTChinh_for_student",
    intro:"Hãy hình dung một bên đang dư tiền và một bên đang cần vốn. Chương này giải thích tiền đi từ bên này sang bên kia bằng đường nào.",
    links:[["Sang chương Thị trường tiền tệ","#ly-thuyet/2"],["Xem bài tập trái phiếu","#bai/44"]]},
  {id:2, title:"Thị trường tiền tệ", deck:"Chuong_2_TTTT_for_student",
    intro:"Chương này nói về nhu cầu vốn ngắn hạn, vai trò của ngân hàng và cách định giá giấy tờ có giá tại một ngày cụ thể.",
    links:[["Tính giá tín phiếu · Bài 3","#bai/3"],["Luyện nhiều lô · Bài 5","#bai/5"],["Đấu thầu · Bài 1","#bai/1"]]},
  {id:3, title:"Thị trường ngoại hối", deck:"Chuong_3_TTNH_for_student",
    intro:"Mỗi tỷ giá là giá của một đồng tiền tính bằng đồng tiền khác. Đọc đúng chiều và đúng bên mua bán giúp giải phần lớn bài tập.",
    links:[["Tỷ giá chéo · Bài 8","#bai/8"],["Đổi qua ngân hàng · Bài 9","#bai/9"],["Quy doanh thu về VND · Bài 11","#bai/11"]]},
  {id:4, title:"Thị trường chứng khoán", deck:"Chuong_4_TTCK_for_student",
    intro:"Chương này giúp đọc đề và nhận ra mình đang mua quyền sở hữu, cho vay, hay giao dịch một hợp đồng dựa trên tài sản khác.",
    links:[["Nhận diện dòng tiền trái phiếu · Bài 44","#bai/44"],["Định giá cổ phiếu · Bài 67","#bai/67"]]},
  {id:5, title:"Thị trường chứng khoán sơ cấp", deck:"Chuong_5_TTSC_for_student",
    intro:"Tập trung vào phát hành, số cổ phiếu thực sự lưu hành và giá trị sổ sách của một cổ phiếu thường.",
    links:[["Cổ tức bằng cổ phiếu · Bài 12","#bai/12"],["Ưu đãi tích lũy · Bài 13","#bai/13"],["Bài phối hợp · Bài 70","#bai/70"]]},
  {id:6, title:"Lệnh giao dịch và khớp lệnh theo KRX", deck:"Chuong_6_TTTC_KRX_mi_for_student",
    intro:"Nhớ ba việc riêng khi làm bài giao dịch. Nhận diện loại lệnh, xác định giá khớp, rồi mới phân bổ số cổ phiếu cho từng lệnh.",
    links:[["Bài loại lệnh","#bai/lo"],["Ví dụ 6 trên slide KRX","#bai/krx6"],["So với bài tập sách · Bài 20","#bai/20"]]},
  {id:7, title:"Phân tích và đầu tư chứng khoán", deck:"Chuong_7_PTDTCK_f_student",
    intro:"Mỗi bài định giá đều bắt đầu bằng cùng một câu hỏi. Mình sẽ thu khoản nào, ở thời điểm nào, và cần dùng suất sinh lời bao nhiêu để quy về ngày đang tính?",
    links:[["Trái phiếu · Bài 44","#bai/44"],["Định giá nhiều giai đoạn · Bài 67","#bai/67"],["Từ tần suất tới độ lệch chuẩn · Bài 92","#bai/92"],["So rủi ro hai cổ phiếu · Bài 101","#bai/101"]]},
];

const theoryByTopic = {"tiente":2,"ngoaihoi":3,"sosach":5,"lenh":6,"khop":6,"traiphieu":7,"cophieu":7,"ruiro":7};
