# Cân bằng

Số liệu của bản 1.2, đo ngày 27 và 28/12/2026. Mọi con số của luật đấu nằm trong `js/core/data.js`. Tệp này ghi lại đã đo gì, đã đổi gì so với kế hoạch và vì sao.

## Đo thế nào

- Máy đấu với máy trên đúng luật của game, không phải bản mô phỏng rút gọn như trong kế hoạch. Máy chỉ bấm nút như người, có độ trễ phản xạ.
- Bước 1: chơi khoảng 6.600 trận, mỗi trận thay đổi ngẫu nhiên vài chỉ số của hai bên, rồi hồi quy để biết chỉnh chỉ số nào thì từng cặp nhúc nhích bao nhiêu.
- Bước 2: chọn bộ số tròn làm cả 10 cặp của năm người đầu gần 50% nhất mà phải đổi ít nhất.
- Bước 3: đấu thẳng thêm vài nghìn trận, chỉnh tiếp những cặp còn lệch. Soi riêng từng thứ như combo, lối đánh lười, chiêu cuối, chỗ nào hỏng thì sửa luật rồi đo lại. Xong mới khóa bộ số.
- Bước 4: đấu lại từ đầu bằng hạt giống mới với bộ số đã khóa. Lượt xác nhận đầu tiên cho thấy Euler và Gauss còn lép trước Cauchy (39%), nên chỉnh thêm ba số nhỏ: Euler thêm 20 máu, Gauss lướt nhanh hơn 1 khung, Cauchy lướt chậm hơn 1 khung. Sau đó đo lại toàn bộ lần nữa. Bảng dưới là kết quả của lần đo cuối đó.
- Bản 1.2 thêm Fermat mà không đụng tới luật của năm người cũ: cho 10 cặp cũ đấu lại bằng đúng hạt giống cũ ở máy dễ và máy vừa thì trận nào cũng ra y hệt bản trước. Vì vậy bảng 10 cặp giữ nguyên, chỉ đo thêm 5 cặp của Fermat, ghi ở mục riêng.

## Kết quả

Tỉ lệ thắng hiệp của người đứng trước, đo hai cấp máy: vừa và khó.

| Cặp | Máy vừa | Máy khó | Trung bình | Gộp mọi lượt đo |
|---|---|---|---|---|
| Pythagoras và Euler | 37% | 59% | 48% | **47%** |
| Pythagoras và Gauss | 52% | 57% | 55% | **57%** |
| Pythagoras và Cauchy | 39% | 53% | 46% | **48%** |
| Pythagoras và Dirichlet | 42% | 46% | 44% | **45%** |
| Euler và Gauss | 66% | 43% | 55% | **52%** |
| Euler và Cauchy | 50% | 55% | 52% | **48%** |
| Euler và Dirichlet | 49% | 50% | 49% | **49%** |
| Gauss và Cauchy | 46% | 55% | 50% | **48%** |
| Gauss và Dirichlet | 56% | 60% | 58% | **58%** |
| Cauchy và Dirichlet | 34% | 48% | 41% | **42%** |

Trung bình bốn cặp của mỗi người: Pythagoras 48%, Euler 52%, Gauss 50%, Cauchy 48%, Dirichlet 52%.

1.400 trận, 3.525 hiệp, mỗi cặp khoảng 353 hiệp nên mỗi con số trung bình còn sai lệch chừng 5 điểm. Cột cuối gộp thêm các lượt đo trước đó của những bộ số gần giống, quy về bộ số này, tổng cộng 16.522 hiệp, sai lệch chừng 3 điểm. Một hiệp dài trung bình 39 giây, hầu như không hiệp nào hết giờ.

Mục tiêu trong kế hoạch là hai bên ngang trình độ thì không cặp nào quá 60%. Theo cột gộp, cặp lệch nhất là Gauss thắng Dirichlet 58% số hiệp, kế đó là Dirichlet thắng Cauchy 58%. Tách riêng từng mức máy thì có cặp lệch hơn thế, ghi ở mục Chưa chắc.

## Fermat, người thứ sáu

Tỉ lệ thắng hiệp của Fermat trước từng người, gộp mọi lượt đo của bộ số đang dùng.

| Fermat gặp | Máy vừa | Máy khó | Trung bình |
|---|---|---|---|
| Pythagoras | 56% | 50% | **53%** |
| Euler | 46% | 58% | **52%** |
| Gauss | 57% | 55% | **56%** |
| Cauchy | 53% | 46% | **49%** |
| Dirichlet | 54% | 59% | **56%** |

2.364 hiệp, mỗi con số trung bình còn sai lệch chừng 5 điểm. Không cặp nào quá 60%, kể cả khi tách riêng từng mức máy. Tính chung Fermat thắng 53%, nhỉnh hơn năm người cũ một chút.

Bản đầu của Fermat lệch nặng ở máy khó: thắng Gauss 78% nhưng chỉ thắng Pythagoras 37%. Cách sửa là chỉnh **độ chính xác** chứ không hạ sát thương: chiêu của ông dễ tránh hơn, còn đã trúng thì vẫn đau như cũ. Bù lại hai đòn tay ra nhanh hơn để ông không chịu trận khi bị áp sát.

| Chỉ số | Bản đầu | Bản này | Tác dụng |
|---|---|---|---|
| Chiêu 1, bút bay | 20 ô mỗi giây | 17 ô mỗi giây | Thấy bút tới thì kịp nhảy hoặc quay lại chặn |
| Chiêu 2, lúc khóa đích | khung thứ 8 (bản W), 10 (bản E) | khung thứ 4 và 6 | Khóa sớm hơn, người bị nhắm có thêm 4 khung để rời chỗ |
| Chiêu 2 bản W, tia dừng ở đâu | hết sân | quá đích nửa ô | Lướt lùi kịp là ra khỏi tầm tia, trước kia lùi rồi vẫn nằm trên đường tia |
| Đòn E, khung ra đòn | 13 | 12 | Bớt lép khi bị áp sát, nhất là trước Pythagoras |
| Đòn ↓E, khung ra đòn | 10 | 8 | Kịp đánh rơi người nhảy vào |

Mọi con số sát thương, máu và thời gian hồi của Fermat giữ nguyên từ bản đầu.

## Lagrange, người thứ bảy (bản 1.7)

Luật và số của các nhân vật cũ không đổi. Lagrange có 960 máu, tốc độ 7, đòn W 21, E 60, ↓E 54. Lối chơi: vạch đường ràng buộc quanh đối thủ rồi ép họ chạm vạch.

Đo bằng hai kiểu máy, hai bên luôn dùng cùng một kiểu:

- **Máy chuẩn** là máy của game, trung bình mức vừa và mức khó. Mục tiêu 50 ± 15.
- **Máy vụng** (`tools/human.mjs`) né chậm, quên combo, bấm trượt như người chơi thật. Mục tiêu 50 ± 10.

| Lagrange gặp | Máy chuẩn | Máy vụng |
|---|---|---|
| Pythagoras | 55% | 70% |
| Euler | 35% | 60% |
| Gauss | 65% | 51% |
| Cauchy | 66% | 74% |
| Dirichlet | 55% | 33% |
| Fermat | 36% | 45% |
| Duck Sin | 40% | 31% |

Mỗi con số còn sai lệch chừng 5 tới 10 điểm. Euler, Fermat và Cauchy nằm sát mép mục tiêu của máy chuẩn. Ở máy vụng, Cauchy và Pythagoras thua gần như mọi người chứ không riêng Lagrange; chủ game giữ nguyên vì hai người này là nhân vật kĩ năng.

Độ dễ chơi, tính bằng tỉ lệ thắng chung khi mọi người đều do máy vụng cầm: Duck Sin 78%, Dirichlet 65%, Gauss 56%, Fermat 52%, **Lagrange 51%**, Euler 43%, Pythagoras 30%, Cauchy 24%. Lagrange đứng giữa nên không phải giảm gì để bù.

Combo dài nhất khi đối thủ đứng yên: 266 không chiêu cuối, 358 có chiêu cuối.

## Mỗi người một lối đánh

| Nhân vật | Khoảng cách ưa thích (ô) | Thời gian trên không | Đòn thường | Ba chiêu | Chiêu cuối | Vật | Combo dài nhất mỗi trận |
|---|---|---|---|---|---|---|---|
| Pythagoras | 2 | 29% | 56% | 29% | 8% | 6% | 202 |
| Euler | 3 | 20% | 57% | 28% | 6% | 8% | 188 |
| Gauss | 4,5 | 21% | 54% | 36% | 3% | 6% | 213 |
| Cauchy | 0,8 | 24% | 54% | 30% | 4% | 12% | 185 |
| Dirichlet | 4 | 20% | 59% | 24% | 3% | 11% | 204 |
| Fermat | 2,8 | 21% | 49% | 36% | 6% | 6% | 201 |

## Đã đổi gì so với kế hoạch

| Nhân vật | Chỉ số | Kế hoạch | Bản này |
|---|---|---|---|
| Pythagoras | Máu | 950 | 990 |
|  | W, E, ↓E | 25, 60, 50 | 25, 56, 56 |
|  | Chiêu 1, hồi | 35 + 35 hoặc 75, 4 giây | 38 + 38 hoặc 80, 3 giây |
|  | Chiêu 2, hồi | 25 mỗi nốt, 5 giây | 22 mỗi nốt, 4 giây |
|  | Chiêu 3, hồi | 50, 9 giây | 50, 7 giây |
| Euler | Máu | 1000 | như cũ |
|  | W, E, ↓E | 30, 60, 50 | 25, 52, 46 |
|  | Chiêu 1, hồi | 50, 5 giây | 38, 3,4 giây |
|  | Chiêu 2 tại G và H, hồi | 40 và 80, 6 giây | 38 và 74, 4,5 giây |
|  | Chiêu 3, hồi | 10 giây | 8,7 giây |
| Gauss | Máu | 1000 | 950 |
|  | W, E, ↓E | 30, 65, 55 | 26, 58, 58 |
|  | Chiêu 1, hồi | 45 hoặc 65, 3 giây | 38 hoặc 55, 1,9 giây |
|  | Chiêu 2, hồi | 45 hoặc 85, 7 giây | 50 hoặc 85, 3,1 giây |
|  | Chiêu 3, hồi | 12 giây | 9,7 giây |
| Cauchy | Máu | 1000 | 1100 |
|  | W, E, ↓E | 30, 70, 55 | 40, 75, 68 |
|  | Tốc độ đi (ô mỗi giây) | 5 | 6 |
|  | Chiêu 1, hồi | 5 mỗi cú, 4 giây | 6 mỗi cú, 2,8 giây |
|  | Chiêu 2, hồi | phản tối đa 110, 7 giây | phản tối đa 110, 5 giây |
|  | Chiêu 3, hồi | 11 giây | 8,3 giây |
|  | ε của dãy Cauchy | 120 | 100 |
|  | Tầm Vật, sát thương | 0,8 ô, 70 | 1,2 ô, 90 |
| Dirichlet | Máu | 950 | 980 |
|  | W, E, ↓E | 35, 70, 55 | 28, 61, 52 |
|  | Chiêu 1, hồi | 30 mỗi con, 5 giây | 32 mỗi con, 3 giây |
|  | Chiêu 2, hồi | 9 giây | 6 giây |
|  | Chiêu 3, hồi, sống | 70 hoặc 45, 8 giây, 4 giây | 60 hoặc 36, 6,5 giây, 5 giây |
|  | Chiêu cuối | 250, 220, 190, 160 | như cũ |

Vì sao phải đổi nhiều: bộ số trong kế hoạch cân bằng cho bản mô phỏng rút gọn, chỉ tính vị trí ngang. Khi có nhảy, lướt, chặn, combo thật thì người bắn xa bị áp sát là thua, người áp sát thì thắng gần hết. Các thay đổi lớn:

- **Mức giảm trong combo** thành 100, 100, 80, 70, 60, 50, 40, 30, 20% và từ đòn thứ 5 mỗi đòn làm choáng ngắn dần, nên không ai bị nối mãi.
- **Pythagoras** lướt chậm hơn một chút, móc hất đau hơn, nốt đàn nhẹ hơn.
- **Euler** lướt vòng dài hơn nhưng được lướt thêm một lần trên không, vòng xoay ra thường xuyên hơn mà nhẹ hơn. Thành người canh nhịp, không phải người bắn một phát ăn nhiều.
- **Gauss** đòn E vươn xa 4 ô, xa nhất game, và lướt lùi dài. Cột đồng dư ra nhanh, hồi nhanh nhưng nhẹ. Chuỗi chỉ cộng thưởng cho 5 đòn đầu của mỗi combo để không lấy nửa thanh máu một lần.
- **Cauchy** nhiều máu nhất, đánh đau nhất, vật được từ xa hơn. Quả cầu của Chiêu 3 nổ ra cũng tính là một đòn, nên không còn combo 290 máu. Húc vai lướt đỡ được một đòn, chỉ mất 30% sát thương của đòn đó. Dãy ε chặt hơn một chút để đúng vai chống combo dài.
- **Dirichlet** đòn thường nhẹ đi, bẫy sống lâu hơn, lướt ngăn kéo xuyên người nhưng hồi chậm nhất.

## Combo

Đứng yên không chặn, dò mọi chuỗi nút bằng `tools/combo.mjs`.

| Nhân vật | Không có chiêu cuối | Có chiêu cuối |
|---|---|---|
| Pythagoras | 257 | 277 |
| Euler | 201 | 333 |
| Gauss | 274 | 323 |
| Cauchy | 269 | 315 |
| Dirichlet | 230 | 339 |
| Fermat | 232 | 280 |

Đối thủ có từ 950 đến 1100 máu, nên combo nặng nhất lấy hơn một phần tư máu một chút, có chiêu cuối thì chừng một phần ba. Gauss khi đã cộng đủ chuỗi 10 thì lên 333 và 381, đổi lại rất khó giữ được chuỗi đó.

## Chiêu cuối

Mỗi lần bấm chiêu cuối thì lời thêm bao nhiêu máu so với không bấm (`tools/ult.mjs`): lấy chênh lệch máu trong 5,5 giây sau khi bấm, trừ đi chênh lệch trong một quãng 5,5 giây bất kỳ. Số âm nghĩa là bấm còn thiệt hơn không bấm.

| Nhân vật | Máy vừa, trước khi sửa | Máy vừa, bản này | Máy khó, trước khi sửa | Máy khó, bản này |
|---|---|---|---|---|
| Pythagoras | 92 | 101 | 98 | 71 |
| Euler | 61 | 40 | 79 | 102 |
| Gauss | 54 | 48 | 4 | 36 |
| Cauchy | −44 | 33 | −10 | 17 |
| Dirichlet | −22 | 15 | −56 | −4 |
| Fermat | mới có ở bản 1.2 | 57 | mới có ở bản 1.2 | 28 |

Lần đo đầu cho thấy chiêu cuối của Cauchy chỉ trúng 4 trên 117 lần, của Dirichlet 6 trên 67 lần, nên hai luật được sửa:

- **Cauchy, Dấu bằng xảy ra.** Trước đây màn hình dừng lại ngay lúc bấm, đối thủ có thừa thời gian để nhảy, còn không thì đấm một cái là ngắt. Giờ lúc vung tay ông lì đòn: bị đánh vẫn túm, mỗi đòn chỉ mất 30% sát thương, và màn hình chỉ dừng khi đã túm được. Cách tránh vẫn như kế hoạch: nhảy. Vật ông trước cũng phá được.
- **Dirichlet, Năm nhịp, bốn chuồng.** Trước đây chuồng sáng lên rồi mà đối thủ vẫn kịp chạy ra. Giờ khi đối thủ đứng lại vào một chuồng đã đánh dấu thì cửa chuồng sập, chỉ còn cách chặn. Đánh trúng Dirichlet trước khi cửa sập thì chuông vẫn ngừng như kế hoạch, sập rồi thì chắc chắn nổ, đúng với điều nguyên lý bảo đảm. Chuông cũng điểm nhịp đầu sớm hơn.

Sau khi sửa, ai bấm chiêu cuối cũng có lời ở cả hai mức máy, trừ Dirichlet: có lời trước máy vừa, còn gặp máy khó thì chỉ hòa vốn (trước kia lỗ 56).

Đo lại ở bản 1.2, có thêm Fermat trong số đối thủ, máy vừa rồi tới máy khó: Pythagoras 103 và 101, Euler 51 và 126, Gauss 48 và 36, Cauchy 50 và 24, Dirichlet −1 và −24. Chiêu cuối của Dirichlet vẫn yếu nhất game.

## Lối đánh lười

Người chơi giả chỉ lặp một chiêu rồi gặp máy (`tools/spam.mjs`).

Mười lăm lối đánh lười cho cả sáu người, tức 90 cách, mỗi cách đấu 20 trận.

| Gặp máy | Lối lười thắng nhiều nhất | Tỉ lệ thắng hiệp | Số cách thắng trên 50% | Số cách thắng không quá 10% |
|---|---|---|---|---|
| Vừa | Cauchy, lướt rồi W W E | 48% | 0 | 72 |
| Khó | Cauchy, lướt rồi W W E | 29% | 0 | 81 |

Con số 48% dựa trên 50 hiệp nên có thể lệch 7 điểm; lượt đo của bản trước, cùng luật, ra 38%. Riêng Fermat thì không lối lười nào của ông thắng quá 19%.

Máy Dễ thì ngược lại, cố ý hiền: cứ lặp W hoặc chỉ dùng một chiêu thường đã thắng quá nửa số hiệp, để người mới có chỗ tập.

Không phải ngay từ đầu đã vậy. Máy vừa từng bị vài trò bắt nạt: Dirichlet chỉ bấm Chiêu 2 thắng 65% số hiệp, Gauss cứ sát là W thắng 59%, Cauchy lướt vào rồi W W E thắng 54%. Nặng nhất là Gauss đứng góc sân chỉ bấm Chiêu 2, hạ Pythagoras do máy cầm 40 trên 42 hiệp vì máy cứ đứng xa nhìn tới hết giờ; ở bản này cũng trò đó chỉ còn thắng 12 trên 32 hiệp. Giờ máy làm được ba việc:

- Đếm thói quen của đối thủ theo từng tầm đánh, thấy lặp nhiều thì chọn cách phạt.
- Riêng máy vừa, gặp người chỉ lặp một hai trò thì phản xạ nhanh lên và bớt đi bừa, hết lặp lại trở về như cũ.
- Đứng xa lâu mà chưa đánh trúng ai thì sốt ruột, tự lao vào tầm của mình.

Khi máy đấu máy, hai việc sau chỉ xảy ra dưới 0,5% thời gian nên hầu như không ảnh hưởng tới bảng cân bằng.

## Bản đồ sống

Đo riêng 600 trận khi bật bản đồ sống. Mỗi cặp chỉ khoảng 100 hiệp nên con số có thể lệch tới 10 điểm, bảng này chỉ để chắc là hiệu ứng bản đồ không làm hỏng cân bằng.

| Cặp | Bản đồ thường | Bản đồ sống |
|---|---|---|
| Pythagoras và Euler | 48% | 43% |
| Pythagoras và Gauss | 55% | 55% |
| Pythagoras và Cauchy | 46% | 51% |
| Pythagoras và Dirichlet | 44% | 47% |
| Euler và Gauss | 55% | 52% |
| Euler và Cauchy | 52% | 50% |
| Euler và Dirichlet | 49% | 50% |
| Gauss và Cauchy | 50% | 49% |
| Gauss và Dirichlet | 58% | 65% |
| Cauchy và Dirichlet | 41% | 44% |
| Fermat và Pythagoras | 53% | 45% |
| Fermat và Euler | 52% | 54% |
| Fermat và Gauss | 56% | 56% |
| Fermat và Cauchy | 49% | 57% |
| Fermat và Dirichlet | 56% | 50% |

## Chưa chắc

- Máy không phải người. Máy khó phản xạ đều và không nản, không bị bất ngờ. Người chơi thật có thể tìm ra cách đánh mà máy không nghĩ tới.
- Cauchy sống nhờ áp sát. Trong một bản thử, máy cầm Cauchy rụt rè hơn một chút thì cặp Cauchy và Dirichlet tụt từ khoảng 44% xuống 33%, dù luật không đổi.
- Lệch theo trình độ. Trung bình hai mức thì không cặp nào quá 60%, nhưng tính riêng từng mức (số đã gộp các lượt đo) thì có. Máy vừa: Dirichlet thắng Cauchy 64%, Euler thắng Pythagoras 62%. Máy khó: Gauss thắng Dirichlet 61%. Chỉnh cho mức này đều hơn thì mức kia lại lệch, nên bộ số được chọn theo trung bình.
- Chỉnh số xong nhớ chạy lại phần kiểm tra ghi trong `README.md`, và hai người chơi phải tải lại trang vì khác số là khác phiên bản.

## Sàn Toulouse (bản 1.3)

Sàn riêng của Fermat, sự kiện **Ba ngọn đèn**: ba đèn thả xuống ba ô ngẫu nhiên cách nhau ít nhất 3 ô, ai đứng dưới ngọn ở giữa lúc đèn lóe lên thì hồi xong mọi chiêu và thêm 8 năng lượng. Máy đấu không biết chạy tới đèn (cũng như với sự kiện của các sàn khác), nên bảng dưới chỉ cho thấy sàn không tự nghiêng về ai, chưa phải số liệu người thật.

Tỉ lệ thắng hiệp trên riêng sàn này, bản đồ sống bật, máy vừa, khoảng 113 hiệp mỗi người (sai số chừng ±9):

| Pythagoras | Euler | Gauss | Cauchy | Dirichlet | Fermat |
|---|---|---|---|---|---|
| 49 | 56 | 49 | 53 | 49 | 44 |

## Duck Sin (bản 1.4)

Nhân vật bí ẩn, cố ý để mạnh hơn sáu người kia. Hồi chiêu dài (10, 8,7 và 10 giây) để bù cho đòn choáng, xe tông và đàn vịt. `tools/combo.mjs` báo combo không cần chiêu cuối của người này vượt mức, và đó là chủ ý.

Bản sau: Nooooo bản E đổi thành "Mấy cái thằng ngang... TỜ", người này thắng khoảng 82% nên máu hạ từ 920 xuống 700, thành kiểu đánh đau mà máu mỏng nhất game. Đo lại (máy cấp 1, 8 trận mỗi cặp): khoảng 63%. Mức 600 thì còn 45%.

Sau đó máu nâng lại 900 theo ý chủ game, kèm luật thủy tinh: dùng xong TỜ hoặc chiêu cuối thì đánh đau hơn 30% trong 3 giây, nhưng ăn đòn đau hơn 50% trong 5 giây.

Hạ độ chính xác xe và tiếng hét, sát thương giữ nguyên. Tham khảo Happy Chaos trong Guilty Gear Strive 2.01 (tâm ngắm không còn bám ngay, chờ lâu hơn mới bắn được). Xe: báo trước lâu hơn, chạy chậm hơn, vùng trúng hẹp và thấp hơn, quá 8 ô thì xe đuối (44 thay vì 72, choáng ít, không hất), hồi 11,5 giây thay vì 10, đứng nóc xe đi 8 ô thay vì 11. Nooooo: xa nhất 7 ô thay vì 11, nhảy cao là qua được, hồi chiêu lâu hơn. TỜ: bóng đuổi có tốc độ, vùng rơi hẹp hơn, bốn chữ đầu bay ngắn hơn. Thắng từ khoảng 75% còn khoảng 65%.

Theo ý chủ game: tầm, tốc độ và vùng trúng của xe, Nooooo, TỜ trả về như trước lần hạ độ chính xác; chỉ hạ sát thương: xe 72 xuống 62, đứng nóc xe 88 xuống 72 (vẫn hơn xe thường vì phải lao vào gần), Nooooo 7 xuống 6 mỗi nhịp, TỜ 84 xuống 70. Xe trúng người cách hơn 8 ô thì còn 38 (nóc xe 44), choáng ít. Duck Sin bị cấm ở rank.

Vest: chỉ còn miễn lóa và đứng hình trước đèn của Duck Sin bên kia, choáng của nhân vật khác vẫn dính. Đang mặc vest thì tốc độ đi và nhảy tới từ 8 xuống 6 (bằng Gauss, Cauchy), lướt không đổi. Đo máy cấp 1, 24 trận mỗi cặp: khoảng 67% trước và sau, tức là gần như không đổi.

## 1.29.0: Wang Đạt

Đo máy với máy, không tính Duck Sin: mức Khó thắng khoảng 47% (314 trận), mức Vừa 56% (109 trận).

## 1.30.1: Wang Đạt được mạnh, nhưng cấm ở rank

Theo ý chủ game: Chiêu 4 hồi 7 giây, sát thương để cao. Đo máy mức Khó trước khi có lần giảm ở 1.30.0: thắng khoảng 57% (173 trận), riêng Pythagoras 71% và Gauss 67%. Trận có Wang Đạt hoặc Duck Sin thì không tính điểm rank.

## 1.31.0: Wang Đạt sợ hình tới năm lần

Theo ý chủ game: phải gặp chiêu hình 5 lần mới thuộc (trước là 3), chưa thuộc thì trúng hình đau thêm 30%. Khi thuộc thì chép hết các chiêu hình đã gặp; Chiêu 4 tung lần lượt từng hình, hồi 7 giây chia cho số hình, ít nhất 2 giây.

## 1.32.0: Chiêu 4 của Wang Đạt ra y như chiêu gốc

Trước đó hình chép nào cũng thành một quả đạn ném ra. Nay thầy chạy nguyên chiêu của người bị chép, cùng bản W hoặc E vừa thấy, cùng tầm và sát thương. Riêng ba hình vuông vốn là chiêu cuối nên chỉ còn nửa sát thương.

## 1.33.0: Wang Đạt đếm riêng từng chiêu hình

Theo ý chủ game: gặp đúng một chiêu hình đủ 5 lần thì thuộc riêng chiêu đó, không cộng chung các chiêu khác nhau. Chiêu nào chưa thuộc thì vẫn sợ và vẫn đau thêm 30%. Ba ô tròn cạnh tên là các chiêu hình của đối thủ, năm vạch quanh ô là số lần đã gặp.

Bài thơ trong chiêu cuối đã đủ câu kết: “nhưng không ai sửa lại đề anh chế”. Đoạn phim dài thêm khoảng một giây rưỡi, sát thương giữ nguyên.

## 1.34.0: mỗi chiêu hình một nút, đề ai chế 25% sai

Theo ý chủ game: thuộc mấy chiêu hình thì có bấy nhiêu nút riêng (4, 5, 6), mỗi nút hồi riêng. Đổi lại, chiêu chép chỉ còn 70% sát thương và hồi lâu hơn gốc: tam giác 7 giây, căn hai 10, ba hình vuông 15 (nửa sát thương chiêu cuối gốc), đường thẳng Euler 8, khiên 13, đa giác 7.

Chiêu 2 không còn nằm trong lượt "ba chiêu một lần sai đề" nữa mà bốc thăm riêng, 25% sai.

1.34.1: hình của đề ai chế trước đó lần nào cũng đóng dấu SAI ĐỀ dù luật tính là đúng. Nay đề đúng in đề giải được và đóng dấu ĐÚNG ĐỀ.

1.35.0: dựng lại cắt cảnh chiêu cuối của Wang Đạt thành năm cảnh. Chỉ đổi hình và tiếng; độ dài, sát thương giữ nguyên.

1.35.1: đổi ván hay rời trận thì tiếng còn dở của ván cũ tắt theo (luyện tập, Quỹ Tích, Sổ định lý). Chiêu cuối của Wang Đạt rơi khối chữ nổi và con dấu thay cho bảng giấy; tầm trúng, sát thương giữ nguyên.
Luyện tập có nút Bỏ qua lúc cắt cảnh; đấu thật thì không.

1.35.2: sàn Quán net khóa cùng Wang Đạt (ô ?????), ngẫu nhiên và Vượt ải không rơi vào; mở khi chủ nó mở.
