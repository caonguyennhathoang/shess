# Cách Ván Cờ 1.8.0 chấm nước đi

## Bổ sung bản 1.8.1 ngày 16/12/2026

[Báo cáo 56 lượt đi của ván Wembanyama1300](WEMBANYAMA-AUDIT.md) ghi dữ liệu máy trước và sau sửa ở cùng mức 14. Điểm từ 90,0 / 100,0 thành 88,9 / 93,2. Điểm công khai Chess.com là 83,14 / 89,79. Chưa đạt mức khớp hoàn toàn.

Đã bỏ việc tự động thưởng Tốt nhất cho mọi nước vẫn bị ép bí. Bỏ một đường ép bí bắt buộc được nhận diện là cơ hội bỏ lỡ ngay cả khi vẫn hơn quân lớn. Công thức tổng hợp giữ độ dốc cũ nhưng neo đường cơ sở hoàn hảo về 100, thay cho 101,1 rồi cắt xuống 100.

Khi bên thắng vẫn giữ ép bí nhưng kéo dài đường thắng, điểm kỳ vọng bị bão hòa nên chưa phản ánh kỹ thuật. App bổ sung chi phí kỹ thuật độc lập với mức mất kỳ vọng. Kéo dài 1 nhịp tính 1 điểm trên 100, từ 2 đến 6 tính 3, từ 7 tính 7,5. Bỏ ép bí sang điểm cp dùng cùng các mức kỹ thuật 1 / 3 / 7,5 / 15 / 20 tùy mức ưu thế còn lại. Lấy chi phí lớn hơn giữa phần kỳ vọng và phần kỹ thuật, không cộng hai lần. Nước đầu máy, nước bắt buộc và chiếu bí ngay được miễn. Đây là các lựa chọn thuật toán cục bộ, chưa được học từ nhãn Chess.com. Mục Vì sao hiển thị khi có chi phí này.

Việc API cung cấp điểm tổng cho hai bên không có nghĩa API cung cấp nhãn từng nước. Báo cáo ván dùng nhãn cũ và mới của app để chẩn đoán. Những khác biệt còn lại cần dữ liệu nhãn từng nước được xác minh để đánh giá mức khớp.

## Lần kiểm tra bổ sung

Đã tính lại 48 thế cộng đồng sau khi sửa hai điều kiện tổng quát trong bộ xác minh thí quân. Phương án giữ quân được xét theo quân đang thí thay vì bắt buộc toàn bộ quân phải an toàn. Nước đứng đầu không bị loại chỉ vì điểm tìm kiếm ở hai gốc dao động, nhưng vẫn phải vượt kiểm tra phòng thủ và nhận quân.

Ở mức 12, số nhãn Thiên tài tăng từ 21 lên 22 trên 48 thế. Tính sâu hơn ở mức 16, xác minh thí quân tới 20, cho 25 trên 48. Độ sâu và sửa thuật toán đều góp phần vào kết quả nên không quy toàn bộ mức tăng cho thuật toán. Nhóm này đã được xem khi chẩn đoán, hiện không còn là nhóm kiểm tra độc lập. [Bảng chẩn đoán từng thế](COMMUNITY-AUDIT.md) ghi lý do cho các trường hợp từng lệch. Các quy tắc vẫn có thể bỏ sót đòn thí có bù đắp dài hạn.

Trang nguồn Chessigma mô tả dữ liệu là các nước Chess.com từng gắn Thiên tài. Đây là tuyên bố của bên cung cấp. Kiểm tra PGN và API xác nhận ván có thật, không xác minh độc lập nhãn từng nước. Chưa đủ chứng cứ để tự động coi mọi khác biệt là lỗi và ép khớp. Tập chỉ có nhãn dương nên không đo được số lần app thưởng nhầm.

Stockfish tìm các biến và đánh giá thế cờ. Ván Cờ gắn nhãn bằng quy tắc cục bộ. [Chess.com công bố các ngưỡng mất điểm và mô tả những nhãn đặc biệt](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc). Công thức chuyển đổi và quy tắc cụ thể dưới đây là của ứng dụng. Kết quả cuối ván, tên tài khoản và mã ván không tham gia quyết định nhãn.

## Từ điểm máy tới nhãn

1. Stockfish tìm hai phương án hàng đầu. Các thế chiến thuật, thế sát ngưỡng và một số thế có hai lần tính chênh nhau được kiểm tra thêm tới mức đã chọn cộng 4. Giới hạn số nút tìm kiếm có thể khiến độ sâu thực tế thấp hơn. Bản tính nông hơn không thay kết quả sâu hơn.
2. Đổi điểm máy sang góc nhìn bên vừa đi. Với điểm tính theo phần trăm tốt (cp), app dùng đường cong của Lichess `100 / (1 + exp(-0.00368208 × cp))`. Chiếu bí bắt buộc tương ứng 100 hoặc 0. Đây là thước đo để so sánh, không bảo đảm xác suất thắng thực tế của người chơi.
3. Mất điểm bằng mức kỳ vọng trước nước đi trừ mức sau, tối thiểu bằng 0. Nếu có đánh giá của cùng nước ở thế gốc và sau khi đi, cả hai đều là cp và chênh độ sâu tối đa 1, lấy trung bình hai mức kỳ vọng. Đi đúng phương án đầu của máy, chỉ có một nước hợp lệ hoặc chiếu bí ngay thì mất 0 điểm. Mục **Vì sao?** báo chênh lệch lớn khi hai ước lượng so sánh được lệch từ 5 điểm.

| Mất trên thang 100 | Nhãn thông thường |
| --- | --- |
| 0, có bằng chứng đồng hạng đầu | Tốt nhất |
| Dưới 2, còn lại | Tuyệt vời |
| Từ 2 đến dưới 5 | Tốt |
| Từ 5 đến dưới 10 | Không chính xác |
| Từ 10 đến dưới 20 | Sai lầm |
| Từ 20 trở lên | Sai lầm nghiêm trọng |

Thế chiếu bí có quy tắc riêng xét số nước tới chiếu bí. Đảo từ có thể ép bí thành bị ép bí luôn là sai lầm nghiêm trọng. Nước bắt buộc được tách riêng. Nước trong sách chỉ được giữ nhãn sách khi mất dưới 5 điểm và chưa dẫn tới đánh giá chiếu bí.

## Thế cờ quyết định nhãn đặc biệt

- **Tuyệt** xét khoảng cách giữa nước đầu và phương án kế tiếp, khả năng phòng thủ hoặc tận dụng lỗi vừa xảy ra. Ngưỡng chênh thường là 10 điểm, giảm dần tới 7 điểm cho người mới. App loại các nước ăn lại đơn giản. Chiếu bí ngay sau khi đối thủ đánh mất thế trận có quy tắc riêng.
- **Bỏ lỡ** xét cơ hội thắng, chiếu bí, thắng quân hoặc thoát thua bị bỏ qua. App so biến tốt nhất với biến sau nước đã chơi, có xét cả thế trước lỗi của đối thủ. Mất nhiều điểm vẫn có thể được ghi là Bỏ lỡ. Nhãn này mô tả cơ hội đã mất.
- **Thiên tài** cần quân có thể bị ăn hợp lệ và đánh giá trao đổi cho thấy bên nhận có thể lời vật chất. Máy tìm phương án giữ quân, kiểm tra cách nhận quân và so với cách chống trả tốt nhất. Nước thí phải giữ được thế ít nhất gần cân bằng, thường mất tối đa 2 điểm. Với bẫy vẫn có ưu thế rõ khi đối thủ từ chối và có biến cụ thể bác bỏ việc nhận quân, ngưỡng tối đa là 5 đến 8 điểm tùy Elo. Đòn chiếu kéo quân bảo vệ đi hoặc mở đường tấn công có thể lấy lại vật chất ngay trên ô khác. Ăn lại đơn thuần không đủ. Đối thủ mắc bẫy trong ván thực tế cũng không đủ.
- Elo của người đi chỉ ảnh hưởng tiêu chí nhãn nổi bật và mức đánh giá thế đã thắng rõ. Hai màu dùng cùng công thức. Độ chính xác toàn ván được tổng hợp từ mức mất điểm, bỏ qua nước bắt buộc. Nếu kho công khai cung cấp độ chính xác, bảng điểm có thể dùng số đó. Kiểm thử bên dưới lấy kết quả tính cục bộ.

Mã chính nằm trong [classify.ts](upstream/src/lib/review/classify.ts), [review.ts](upstream/src/lib/review/review.ts), [sacrifice.js](sacrifice.js) và [accuracy.ts](upstream/src/lib/review/accuracy.ts).

## Kết quả kiểm thử ngày 15/12/2026

| Phép thử | Kết quả và giới hạn |
| --- | --- |
| Quét 58.081 cặp điểm cp | Đảo màu cho cùng nhãn. Khi mức mất điểm tăng, nhãn cơ bản không tốt lên. Có kiểm tra riêng thế chiếu bí và sai lệch do tìm kiếm. |
| 358 ván có sẵn biến máy mức 18 | 36.017 lượt đi giữ nguyên nhãn cơ bản, điểm mất và độ chính xác khi phản chiếu bàn cờ, đổi màu và đảo dấu điểm. Chạy lại 16 ván với Elo giả lập 650 cho 1.828 cặp khớp. Phép thử này bỏ qua sách và bước xác minh thí quân trực tiếp. |
| 8 ván rapid ở mức 10 | 505 lượt đi, 16 điểm của hai bên. Sai lệch tuyệt đối trung bình 5,09 điểm, cao nhất 12,48. Điểm cục bộ trung bình cao hơn 4,15. Chỉ có hai tài khoản nguồn, chưa đủ đại diện cho mọi mức Elo. |
| 100 ví dụ Thiên tài do cộng đồng gắn nhãn | Đánh giá riêng từng thế ở mức 12 và xác minh thí quân tới 16. Nhóm phát triển 52 thế tăng từ 15 lên 24 nhãn trùng. Nhóm 48 thế để riêng có 21 nhãn trùng. 27 thế còn lại gồm 9 Tốt nhất, 1 Tuyệt, 3 Tuyệt vời, 9 Tốt và 5 Không chính xác. Tập này thiếu ví dụ âm nên chưa đo được tỉ lệ thưởng nhầm. |
| Ván ccomass2 gặp BobbyD_Fischer | Phân tích lại 40 lượt ở mức 18. Trắng có 2 nước Tuyệt và Đen có 1. 14...Nxg3 là Bỏ lỡ. Có 3/2 nước sách và 3/5 nước Không chính xác, khác 2/1 và 1/3 trên ảnh Chess.com. Ván này đã được xem khi phát triển nên được báo cáo riêng. |

Hai kho [BobbyD_Fischer](https://api.chess.com/pub/player/bobbyd_fischer/games/2026/12) và [AdMarki](https://api.chess.com/pub/player/admarki/games/2026/12) cung cấp điểm theo từng bên. [Bộ ví dụ Chessigma](https://www.chessigma.com/benchmarks/brilliant) được kiểm tra trùng mã, tính hợp lệ của nước đi và bố trí quân cuối ván. Kiểm tra chéo 9 ván cố định với API Chess.com cho kết quả khớp người chơi, toàn bộ nước đi và kết quả. API không cung cấp nhãn từng nước để xác minh độc lập dấu !!. Bộ dữ liệu này chỉ dùng làm đối chiếu, không được đóng gói vào ứng dụng.

## Chạy lại

Chạy `build.cmd` và mở máy chủ bằng `npm start` nếu cổng 17864 chưa có máy chủ. Trong PowerShell tại thư mục VanCo, dùng các lệnh sau. Tập ví dụ được kiểm tra SHA-256 trước khi đọc. Nhóm phát triển và nhóm giữ riêng được chia theo byte đầu của SHA-256 mã ván.

```powershell
node test-depth.cjs
node test-fair-rules.cjs
node test-offer-rules.cjs
node test-fair-games.cjs all
node test-fair-games.cjs 16 650
node test-great.cjs
node test-public-games.cjs 10
Invoke-WebRequest -Uri 'https://www.chessigma.com/benchmarks/brilliant/data' -OutFile "$env:TEMP/vanco-benchmark-chessigma.json"
node test-benchmark.cjs verify
node test-benchmark.cjs dev
node test-benchmark.cjs hold
```
