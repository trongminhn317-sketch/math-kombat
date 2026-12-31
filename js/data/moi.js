// Bảng "Có gì mới" ở trang đầu: hiện đúng một lần cho mỗi số `so`, sau bảng hướng dẫn của người mới.
// Muốn báo điều mới: sửa hoặc thêm dòng trong `dong` (tên, lời; lời có thể là hàm nhận "đang chạm màn hình") rồi tăng `so` thêm 1. Chỉ ghi thứ đã có thật trên bản chính.
export const MOI = {
  so: 6, ten: 'Mới có: Quỹ Tích', mo: 'Một chế độ đánh khác hẳn: người có sức nặng, trúng đòn là văng đi.', di: 'openQT', nut: 'Chơi Quỹ Tích ›',
  dong: [
    ['Mỗi người một chiêu cuối', 'Năm chiêu cuối làm lại từ đầu, mỗi chiêu một kiểu đánh và một cách né. Xem trong Cách chơi.'],
    ['Đánh với bạn bè', 'Vào Chơi với bạn bè, chủ phòng chọn Quỹ Tích ở phía trên. Vẫn nhắn tin và nói chuyện được trong trận.'],
    ['Mỗi ngày mở một người', 'Pythagoras và Lagrange chơi được ngay. Từ 1/1 đến 6/1, cứ 0 giờ là mở thêm một nhân vật bí ẩn.'],
    ['Máy đánh khôn hơn', 'Biết đỡ đòn, đánh nối và tránh bẫy. Mức Dễ vẫn dành cho người mới.'],
    ['Nhảy trên không', (T) => (T ? 'Đang bay kéo cần lên lần nữa là bật tiếp, tối đa bốn lần.' : 'Đang bay bấm nhảy lần nữa là bật tiếp, tối đa bốn lần.')],
    ['Rơi nước không thua', 'Mất 20% máu rồi được bật lên. Muốn rơi là thua thì tắt ở màn chọn sàn.'],
  ],
};
