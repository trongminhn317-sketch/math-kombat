// Ngày mở của từng nhân vật trong Quỹ Tích, xếp theo thứ tự CHARS ở chars.js. '' là mở sẵn. Tính theo giờ Việt Nam, mở từ 0 giờ.
// Muốn đổi ngày: chỉ sửa bảng này, rồi sửa dòng "Mỗi ngày mở một người" ở js/data/moi.js cho khớp. Nhân vật ở game chính không liên quan.
export const MO = [
  '',             // Pythagoras
  '2027-01-01',   // Euler
  '2027-01-02',   // Gauss
  '2027-01-03',   // Cauchy
  '2027-01-04',   // Dirichlet
  '2027-01-05',   // Fermat
  '2027-01-06',   // Duck Sin
  '',             // Lagrange
];
// admin (js/ui/admin.js) mở hết: coi như hôm nay đã qua mọi ngày mở. Admin làm chủ phòng thì bạn trong phòng cũng chọn được, vì phòng dùng ngày của chủ phòng
let het = 0; export const moHet = (v) => { het = v ? 1 : 0; };
export const homNay = (t) => (t === undefined && het ? '2099-12-31' : new Date((t ?? Date.now()) + 7 * 3600e3).toISOString().slice(0, 10));
export const laNgay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
// nhân vật c đã mở vào ngày d chưa; chơi với bạn bè thì d là ngày của chủ phòng
export const daMo = (c, d = homNay()) => !MO[c] || d >= MO[c];
export const ngayMo = (c) => { const [, m, d] = MO[c].split('-'); return +d + '/' + +m; };
