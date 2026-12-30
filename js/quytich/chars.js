// Danh sách nhân vật của chế độ Quỹ Tích. Thêm người mới: thêm một dòng ở đây, luật chiêu ở sim.js, máy đấu ở bot.js, hình chiêu ở scene.js, tiếng ở snd.js.
// g: số thứ tự nhân vật trong game chính (tên, màu, hình, biểu tượng và tên chiêu đều lấy từ đó); cry: chữ hiện khi ra chiêu cuối; mv: ba chiêu và chiêu cuối làm gì
export const CHARS = [
  { g: 0, cry: '9 + 16 = 25', style: 'Lao thẳng, đánh lén', how: 'Lao theo cạnh huyền để áp sát, phóng sóng dây đàn từ xa, rồi biến mất và hiện ra sau lưng đối thủ.', mv: ['Lao theo cạnh huyền, về phía bạn kéo.', 'Phóng một sóng dây đàn, chạm sàn thì nảy lên.', 'Biến mất rồi hiện ra sau lưng đối thủ.', '9 + 16 = 25: ba khối vuông rơi xuống đầu đối thủ.'] },
  { g: 7, cry: 'BA THIÊN THỂ', style: 'Vây hãm, đẩy khỏi bệ', how: 'Trượt vòng qua đầu đối thủ, bắn nét cong khó đoán, rồi hút hoặc đẩy họ ra khỏi bệ.', mv: ['Trượt theo một cung vòng, về phía bạn kéo.', 'Bắn một nét cong đi qua hai điểm rồi tới đối thủ.', 'Kéo xa: đặt vòng hút vào. Kéo ngắn: đẩy người ở gần ra.', 'Ba thiên thể quay quanh đối thủ rồi cùng đập vào.'] },
];
