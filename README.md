# Ván Cờ
Mở bằng Van Co.lnk trên Windows hoặc cài VanCo.apk trên Android 10 trở lên với WebView mới. Nhập username rồi bấm kính lúp. Chọn tháng, chọn ván tiêu chuẩn đã kết thúc. Chạm biểu đồ hoặc loại nước đi để xem lại. Mũi tên trái phải chuyển nước. Nút Tốt nhất hiển thị thế trước nước đi và phương án máy đề xuất. Điểm dương có lợi cho Trắng.

Trang chủ cho phép tìm người chơi, xem lại người chơi gần đây và mở ván đã xem hoặc [ván mẫu](https://www.chess.com/game/live/189578837442). Kết quả xuất JSON gồm PGN, điểm Chess.com nếu có, ước tính và phân loại cục bộ. Cần Internet để tra ván hoặc tải avatar. Không yêu cầu mật khẩu. Bản Windows dùng WebView2 và đọc thư mục public nằm cạnh VanCo.exe. Máy chủ trên 127.0.0.1:17864 dùng khi phát triển và kiểm thử.

## Bản 1.8.0

Chọn một ván hoặc bấm **Phân tích lại** rồi chọn mức 10, 12, 14 hoặc 18. App ghi nhớ mức gần nhất để đặt con trỏ. Dòng **Mở bản lưu** cho biết đã có kết quả ở mức đó. Muốn tính lại, chọn **Phân tích lại** từ bảng điểm. Khi đang tính, bấm Quay lại hoặc Esc sẽ hỏi xác nhận. Stockfish vẫn chạy trong lúc bạn quyết định.

Mở **Vì sao? → Cơ sở đánh giá** để xem độ sâu và số điểm kỳ vọng đã mất. [Cách tính và kết quả kiểm thử](GRADING.md) giải thích cách app xử lý đòn thí quân, nước phòng thủ và cơ hội bị bỏ lỡ.

## Mã nguồn
npm ci, build.cmd, npm start. Chạy npm test trong cửa sổ khác sau khi máy chủ sẵn sàng. Android dùng android.ps1 với Android 35, ECJ và Java 21. Giữ khóa tại %LOCALAPPDATA%/VanCo để cập nhật. Không chia sẻ khóa.

GPL-3.0-or-later. UI tiếng Việt, bộ nhập ván, ứng dụng Android và trình chạy Windows riêng. Mô-đun review từ https://github.com/acunli/whatsthisposition của Ayushman Chaudhuri nằm trong upstream cùng thông tin giấy phép. Stockfish.js 19 GPLv3 https://github.com/nmrugg/stockfish.js . Quân mpchess của Maxime Chupin GPL-3.0+. Dữ liệu khai cuộc Lichess https://database.lichess.org/#broadcasts CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/ và Lichess Elite Database CC0. Nunito OFL, Lucide ISC/MIT, chess.js BSD-2-Clause.
 
## Huấn luyện viên 1.3
Thanh trên cùng → Luyện tập → Luyện lỗi sai. Chọn loại lỗi rồi chọn Luyện. Mỗi ván đã phân tích tính một lần theo URL, đúng bên của username. Mở danh sách tháng cũ để nhập các ván còn lưu trong bộ nhớ. Lịch sử lưu bằng IndexedDB, tiến độ bài tập bằng localStorage, riêng từng trình duyệt và thiết bị. Xóa dữ liệu ứng dụng sẽ xóa lịch sử. Mốc khai cuộc là 10 nước đầu, tàn cuộc khi tổng điểm hậu, xe, tượng và mã của hai bên còn tối đa 24, các thế khác tính vào trung cuộc. Số đếm là số lỗi, không phải tỉ lệ.
 
Xem lại → Vì sao? để xem bình luận, phương án và cách đáp trả. Phân tích lại ván cũ để lưu cả biến thí quân và phương án giữ quân nếu có. Bản cũ thiếu biến sẽ được tính bổ sung tới độ sâu 14 khi xem. Mục Chiến thuật có ví dụ tương tác. Nhận diện dựa trên đường tấn công và giá trị quân, có thể bỏ sót hoặc đánh dấu các đòn giải được. Bài tập dùng nước đầu tiên của Stockfish lúc chấm làm đáp án. Một nước khác vẫn có thể tốt tương đương. Huấn luyện viên dùng Stockfish và quy tắc tiếng Việt cục bộ, không dùng chatbot đám mây.

## Bản 1.4.0
Trên bảng điểm, bấm biểu tượng phân tích bên cạnh tên màn hình để mở bàn cờ thử biến. Lùi và Tiếp dùng được cả phím mũi tên. Nhấn ô phần trăm để tới nước đầu tiên của bên tương ứng trong giai đoạn đó. Mở Khai cuộc để xem tên từ sách thế cờ, cách đáp của Đen và các nước đầu của mỗi bên. Một số thế chỉ có tên chung. Mở biểu tượng mũ tốt nghiệp trên thanh trên cùng để luyện lỗi và chiến thuật. Trong Xem lại, bong bóng tóm tắt nhận xét và nút Vì sao mở biến chi tiết.

## Bản 1.4.3
Trong Phân tích thế cờ, thanh trắng ghi điểm sau nước “Đã đi” trong ván gốc, theo góc nhìn của Trắng. Các dòng màu là phương án Stockfish cho bên sắp đi. Nước trùng được đánh dấu “Đã đi”. Khi nước thực tế nằm ngoài danh sách, app hiển thị tạm điểm “Bản chấm” rồi tính riêng nước đó theo độ sâu đã chọn. Nhấn một dòng để thử biến, nhấn Lùi để trở về. Khi không còn nước trong biên bản, thanh hiện điểm cuối ván.
