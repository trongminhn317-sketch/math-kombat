# Math Kombat

Game đối kháng 2D trên trình duyệt. Bảy nhà toán học (Pythagoras, Euler, Gauss, Cauchy, Dirichlet, Fermat, Lagrange) và nhân vật bí ẩn Duck Sin (thẻ ???, vào trận mới lộ mặt), mỗi chiêu là một định lý. Chạy trên máy tính và điện thoại, không cần cài gì. Lần đầu mở trên một máy, game hiện bảng mời học cách chơi.

## Chơi

Mở `index.html` qua một địa chỉ web (GitHub Pages là đủ). Muốn chạy thử trên máy: đứng trong thư mục này, gõ `npx serve` rồi mở địa chỉ nó in ra. Mở thẳng tệp từ ổ đĩa thì trình duyệt chặn.

| Chế độ | Nội dung |
|---|---|
| Đấu với máy | 3 mức, lần đầu mở là mức Dễ, xong trận có nút đổi mức. Mức Vừa và Khó nhớ thói quen của bạn |
| Chơi với bạn bè | Tạo phòng, gửi đường dẫn, mã 5 ký tự hoặc mã QR |
| Hai người một máy | Chung bàn phím hoặc tay cầm |
| Quỹ Tích | Đánh nhau trên bệ nổi, 6 map: giữ cần lên cho đầy thanh rồi nhảy, trúng đòn nặng thì văng, rơi khỏi sàn là thua hiệp. Có 8 nhân vật, Pythagoras và Lagrange mở sẵn, sáu người còn lại mở dần từng ngày từ 1/1 đến 6/1/2027 (bảng ngày ở `js/quytich/khoa.js`), mỗi người ba chiêu và một chiêu cuối riêng, đấu với máy, 1 đến 3 hiệp hoặc vô hạn; dùng chung màn hình, tiếng, phím và cài đặt với game. Địa chỉ cũ `quytich.html` dẫn sang trang chính |
| Vượt ải | 8 trận liên tiếp, khó dần |
| Luyện tập | Học chơi từng người: 7 bài điều khiển, 8 bài chiêu, 4 combo rồi một trận thử. Mỗi bài có mẫu chạy bên cạnh, nút cần bấm sáng lên, bấm sai thì được nhắc sai ở đâu. Xong bài thì game hỏi qua bài tiếp theo hay tập tiếp, không tự chuyển; dấu × là về danh sách bài. Mục Tập tự do hiện số khung, sát thương, vùng trúng |
| Sổ định lý | Xem thử từng chiêu cùng công thức và lời giải thích |

## Phím mặc định (đổi được trong Cài đặt)

| Việc | Một người | Hai người: bên trái | Hai người: bên phải |
|---|---|---|---|
| Đi, nhảy, xuống | ← → ↑ ↓ | A D W S | ← → ↑ ↓ |
| Đòn nhẹ W, đòn mạnh E | W, E | F, G | K, L |
| Chiêu 1, 2, 3 | A, S, D | R, T, Y | I, O, P |
| Bản E của chiêu | giữ Shift, hoặc Z X C | giữ B | giữ dấu chấm |
| Chiêu cuối, Bung ra | R | V | / |
| Lướt | Cách | H | ; |

Chặn: giữ phím lùi. Điện thoại: cần trái để đi, nút tròn bên phải để đánh, chạm nút chiêu là bản W, quẹt nhanh từ nút lên trên là bản E.

## Chơi với bạn bè hoạt động thế nào

- Hai máy nối thẳng với nhau bằng WebRTC. Máy chủ công cộng của PeerJS chỉ dùng để hai máy tìm thấy nhau, có đường dự phòng qua WebTorrent. Không có tài khoản, không lưu gì trên máy chủ.
- Mỗi máy tự tính trận đấu, chỉ gửi nút bấm cho nhau. Đoán trước nút của bạn, đoán sai thì quay lại khung đó tính lại. Hai bên so tổng kiểm tra liên tục để chắc là cùng một trận.
- Hai người phải cùng một phiên bản game. Khác phiên bản thì phòng báo rõ và nhắc tải lại trang.
- Một số mạng 4G hoặc mạng trường, công ty chặn nối thẳng. Khi đó game đi vòng qua máy chuyển tiếp công cộng; nếu vẫn không được, cả hai thử chung một Wi-Fi.

## Đưa lên mạng

Đây là trang tĩnh, đặt ở đâu cũng chạy, miễn là địa chỉ `https` (trình duyệt chỉ cho nối hai máy qua `https`).

- GitHub Pages: gộp vào nhánh đang phát hành thì game nằm ở `/math-kombat/` của trang đó.
- Game chạy ở `https://trongminhn317-sketch.github.io/math-kombat/`, GitHub Pages phát thẳng nhánh `main`. Đẩy lên `main` là trang tự cập nhật sau chừng một phút, link không đổi.
- `js/ban.js` và `ban.txt` chỉ dùng cho các link tạm cũ ở kho Ve-hinh, trên trang này không chạy.

## Thư mục

| Thư mục | Nội dung |
|---|---|
| `js/core` | Luật đấu. Toàn số nguyên, 60 khung mỗi giây, cùng đầu vào thì luôn cùng kết quả. Mọi con số nằm trong `data.js` |
| `js/ai` | Máy đấu: thử trước nhiều cách đi bằng chính luật đấu, có phản xạ trễ như người, nhớ thói quen của đối thủ |
| `js/gfx` | Vẽ bằng WebGL: nhân vật giấy cắt, 8 sàn, hiệu ứng chiêu |
| `js/audio` | Tiếng và nhạc, tổng hợp ngay trong trình duyệt |
| `js/net` | Phòng, nối máy, quay lại khung |
| `js/ui`, `js/game` | Màn hình, nút bấm, vòng lặp trận đấu |
| `js/quytich` | Chế độ Quỹ Tích: vật lý, luật, máy đấu, map và nút bấm riêng, vẽ bằng `js/gfx`. `mode.js` mở và dừng trận (`startQT`), `ui.js` là các màn chọn, `chars.js` là danh sách nhân vật, `khoa.js` là ngày mở của từng người, `kit.js` là chiêu của sáu người thêm sau, `art8.js` và `net8.js` vẽ các chiêu đó, `icons.js` là biểu tượng nút |
| `tools` | Kiểm tra luật, máy đấu máy để cân bằng |

Cân bằng được đo thế nào và đã đổi những số nào so với kế hoạch: xem `CAN-BANG.md`.

## Kiểm tra sau khi sửa

```
npm test                                  # luật đấu, nút chạm, cùng đầu vào cùng kết quả, mọi bài học đều làm được, chế độ Quỹ Tích
node tools/test-net.mjs 2                 # hai máy qua mạng giả lập: trễ, mất gói
node tools/test-net-quytich.mjs           # như trên cho chế độ Quỹ Tích, cả lúc rớt mạng và lệch trận
node tools/balance.mjs 24 2 0             # tỉ lệ thắng của mọi cặp, 24 trận mỗi cặp, máy cấp 2
node tools/human.mjs 24 7                 # máy chơi vụng như người: né chậm, quên combo, bấm trượt (24 trận mỗi cặp của nhân vật số 7)
node tools/spam.mjs 2 1                   # có lối đánh lười nào thắng được máy không
node tools/ult.mjs 1 16                   # chiêu cuối của từng người đáng giá bao nhiêu máu
node tools/combo.mjs                      # dò combo đau nhất của từng nhân vật, báo nếu vượt mức
node tools/solve-combos.mjs --save        # chỉnh số xong thì tính lại nhịp bấm của các combo mẫu
node tools/preload.mjs                    # chạy lại trước mỗi lần đăng: danh sách tệp và mã phiên bản
```

Phông chữ: Be Vietnam Pro, Dela Gothic One, STIX Two Text, giấy phép SIL OFL 1.1 trong `fonts/OFL.txt`. Giọng hét là giọng đọc Piper (CC BY 4.0), tiếng xe và tiếng vịt lấy từ các bản thu CC0, nguồn ghi trong `snd/NGUON.md`. Phần còn lại tự viết, không dùng thư viện ngoài.
