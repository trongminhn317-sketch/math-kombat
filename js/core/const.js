// Hằng số chung của luật đấu. Mọi vị trí, tốc độ đều là SỐ NGUYÊN để hai máy không bao giờ tính lệch nhau.
export const VER = '1.9';          // đổi mỗi khi luật đấu đổi: hai bản khác nhau không được đấu online với nhau
export const FPS = 60;
export const CELL = 1200;          // 1 ô = 1200 đơn vị
export const NC = 24;              // sàn 24 ô
export const SW = CELL * NC;
export const HB = 1200;            // nửa bề ngang người (người rộng 2 ô)
export const HH = 5040;            // chiều cao vùng trúng đòn (4,2 ô)
export const GRAV = 23;
export const JUMP_V = 506;         // nhảy cao 4,6 ô trong 44 khung
export const EU = 20;              // 1 điểm năng lượng = 20 đơn vị
export const EMAX = 100 * EU;
export const ROUND_T = 90 * FPS;

// Bit nút bấm
export const B = {
  L: 1, R: 2, U: 4, D: 8, W: 16, E: 32,
  S1W: 64, S1E: 128, S2W: 256, S2E: 512, S3W: 1024, S3E: 2048,
  ULT: 4096, DASH: 8192, S4: 16384,   // S4: chiêu thứ tư, chỉ Wang Đạt lúc đã thuộc hình mới có
};
export const DIRS = 15;

// Trạng thái người chơi
export const S = {
  IDLE: 0, WALK: 1, PREJ: 2, AIR: 3, LAND: 4, DASH: 5, BDASH: 6, ATK: 7,
  BSTUN: 8, HSTUN: 9, AIRHIT: 10, DOWN: 11, RISE: 12, GRAB: 13, THROWN: 14,
  TECH: 15, BURST: 16, HOLD: 17, KO: 18, WIN: 19, INTRO: 20, LOSE: 21, ADASH: 22,
};

// Đòn
export const M = { NONE: 0, W: 1, E: 2, D: 3, JW: 4, JE: 5, S1: 6, S2: 7, S3: 8, U: 9, T: 10 };

// Lệnh đã nhận dạng từ nút bấm
export const C = {
  NONE: 0, W: 1, E: 2, D: 3, S1W: 4, S1E: 5, S2W: 6, S2E: 7, S3W: 8, S3E: 9, ULT: 10, DASH: 11, BDASH: 12, S4: 13,
};

// Vật thể trên sàn
export const K = {
  NONE: 0,
  NOTE: 1,    // nốt nhạc của Pythagoras
  SQ: 2,      // khối vuông của chiêu cuối
  SQC: 3,     // bộ đếm phần còn sót của ba khối vuông
  RING: 4,    // vòng quay của Euler
  OGH: 5,     // đường thẳng Euler
  COL: 6,     // cột đồng dư
  POLY: 7,    // đa giác
  TRI: 8,     // số tam giác
  PIG: 9,     // bồ câu
  DCAST: 10,  // hàm Dirichlet ném ra
  MINE: 11,
  BELL: 12,   // năm nhịp bốn chuồng
  VEC: 13,    // mũi tên phản đòn của Cauchy (chỉ để vẽ)
  GIFT: 14,   // quà từ ngăn kéo (bản đồ Berlin)
  METEOR: 15, // sao băng (bản đồ Göttingen)
  QUILL: 16,  // bút lông của Fermat: bay đi p - 1 ô rồi quay về
  RAY: 17,    // tia sáng của Fermat
  PAGE: 18,   // trang sách của chiêu cuối
  LEM: 19,    // lời ghi bên lề dán trên người đối thủ, chạy từ năm 1637 tới 1995
  CAR: 20,    // xe đen của Duck Sin
  WAVE: 21,   // một tiếng hét của chiêu cuối
  FLOCK: 22,  // đàn vịt con chạy thành dãy
  BIGD: 23,   // vịt khổng lồ chạy cuối dãy
  TO: 24,     // chữ TỜ khổng lồ rơi xuống đầu đối thủ
  PLN: 25,    // đa thức nội suy của Lagrange: thẳng qua hai nút, cong qua ba nút
  RBC: 26,    // đường ràng buộc g = 0 của Lagrange
  TRJ: 27,    // tam giác đều của ba thiên thể
  EZ: 28,     // mũi tên "⇒ ez" của Wang Đạt
  DE: 29,     // tờ đề nằm chờ trên sàn
  CHEP: 30,   // chiêu Hình chép lại của đối thủ
  THO: 31,    // bài thơ của chiêu cuối: ba câu rơi như gạch rồi tới câu kết
};

// Giai đoạn trận
export const VOHAN = 99;               // số hiệp cần thắng = 99 nghĩa là chơi vô hạn: chỉ đếm điểm, không ai thắng trận
export const PH = { INTRO: 0, FIGHT: 1, KO: 2, OVER: 3, MATCH: 4 };

// Loại sự kiện gửi cho phần hình và tiếng (không nằm trong trạng thái)
export const EV = {
  HIT: 1, BLOCK: 2, WHOOSH: 3, CAST: 4, SUPER: 5, LAUNCH: 6, LAND: 7, JUMP: 8, DASH: 9,
  PARRY: 10, SHIELD: 11, PHASE: 12, THROW: 13, TECH: 14, BURST: 15, KO: 16, ROUND: 17, FIGHT: 18,
  SPAWN: 19, BOOM: 20, MARK: 21, DIGIT: 22, CHAIN: 23, PRIME: 24, HEAL: 25, LINK: 26, ORB: 27,
  SPLIT: 28, FLICK: 29, BEAT: 30, GRABBED: 31, STAGE: 32, TIMEUP: 33, MATCH: 34, DOWN: 35, RESET: 36,
  THROWDMG: 37, CLAMP: 38, NOMUL: 39, SHIELDPOP: 40, BIGHIT: 41, COMBOEND: 42, ENERGY: 43, PREWARN: 44,
  STEP: 45, ARMOR: 46, NOPE: 47,
  FER: 48,   // Fermat. a = 0 lơ lửng, 1 bút quay đầu, 2 bắt lại bút, 3 ngắm tia, 4 dán lời ghi, 5 thêm một trang, 6 năm 1995, 7 thu nhỏ, 8 lớn lại, 9 rơi bút
  DUK: 49,   // Duck Sin. a = 0 kính rơi xuống, 1 mặc vest, 2 hết vest, 3 xe tới, 4 xe đâm, 5 bắt đầu hét, 6 nhảy lên nóc xe, 7 dứt tiếng hét, 8 hét tan vật bay, 9 nháy đèn, 10 đứng hình, 11 thêm vịt con, 12 vịt con đỡ hộ, 13 gọi bạn, 14 một tiếng SƠN, 15 thả đàn vịt, 16 vịt khổng lồ húc
  LAG: 50,   // Lagrange. a = 1 thêm một ô vuông (b: đã có mấy), 2 đủ bốn ô (b: lần thứ mấy, c: thưởng), 3 kẻ dây cung (b: bản, c: x đầu, d: x cuối), 4 tiếp tuyến tại c, 5 khóa nút nội suy, 6 vạch ràng buộc, 7 λ kéo hoặc đẩy, 8 khóa tam giác, 9 một thiên thể đập, 10 tam giác sập, 11 đa thức hết đường, 12 đạn tắt ở vạch quanh mình
  WDT: 51,   // Wang Đạt. a = 1 dính chữ ez (b: 1 là dính ngược vào mình), 2 chữ ez vỡ, 3 tờ đề chạm sàn, 4 dẫm phải đề, 5 bị đảo nút (b: 1 là đổi cả chỗ), 6 "Thôi chết, hình!", 7 thuộc hình rồi (b: chiêu chép được), 8 một câu thơ rơi xuống, 9 "nhưng…", 10 câu kết (b: kết nào), 11 ra chiêu sai đề, 12 tung hình chép, 13 hết đảo nút
};
