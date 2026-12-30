// Bảng "Có gì mới" ở trang đầu: hiện đúng một lần cho mỗi số `so`, sau bảng hướng dẫn của người mới.
// Muốn báo điều mới: sửa hoặc thêm dòng trong `dong` (tên, lời; lời có thể là hàm nhận "đang chạm màn hình") rồi tăng `so` thêm 1. Chỉ ghi thứ đã có thật trên bản chính.
export const MOI = {
  so: 2, ten: 'Mới có: Quỹ Tích', mo: 'Một chế độ đánh khác hẳn: người có sức nặng, trúng đòn là văng đi, rơi khỏi sàn là thua.', di: 'openQT', nut: 'Chơi Quỹ Tích ›',
  dong: [
    ['Đủ 8 nhân vật', 'Mỗi người ba chiêu và một chiêu cuối riêng, lấy từ định lý của chính họ.'],
    ['Máy đánh khôn hơn', 'Biết đỡ đòn, đánh nối và tránh bẫy. Mức Dễ vẫn dành cho người mới.'],
    ['Nhảy trên không', (T) => (T ? 'Đang bay kéo cần lên lần nữa là bật tiếp, tối đa bốn lần.' : 'Đang bay bấm nhảy lần nữa là bật tiếp, tối đa bốn lần.')],
    ['6 sàn đấu', 'Có bệ di chuyển, có cầu, và một sàn phẳng không có gì.'],
    ['Vô hạn', 'Đánh bao nhiêu hiệp cũng được, dừng lúc nào thì xem điểm lúc đó.'],
  ],
};
