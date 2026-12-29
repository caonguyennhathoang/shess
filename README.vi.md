<p align="center"><img src="public/brand/shess.png" width="112" alt="Logo mã mèo Shess" /></p>
<h1 align="center">Shess</h1>
<p align="center">Xem lại và phân tích cờ vua trên web, Windows và Android.<br /><strong>by Shadrowsily</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.vi.md">Tiếng Việt</a></p>

**Hiểu ván đấu của bạn. Chia sẻ những khoảnh khắc đáng nhớ.** Chỉ cần nhập username Chess.com để xem lại ván công khai, thử biến và theo dõi tiến bộ. Bạn không cần đăng nhập Chess.com hay có gói Premium để dùng Shess. Stockfish chạy trên thiết bị, kết hợp giải thích tiếng Việt và nhận diện mã mèo của Shadrowsily.

## Xem Shess hoạt động

[![Demo Shess: tìm username, xem lại ván, thống kê và Flex](docs/assets/demo.gif)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-demo-1.12.1.mp4)

[Xem demo 32 giây (MP4)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-demo-1.12.1.mp4) · [Xem video Flex mẫu (MP4 20 giây, có âm thanh)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-flex-example-1.12.1.mp4)

Tìm người chơi → xem báo cáo ván đấu → phát lại nước Thiên tài và đọc giải thích → mở thống kê → tạo video Flex.

### Xem lại ván đấu

Bố cục bàn cờ quen thuộc đặt độ chính xác, phân loại nước đi, biểu đồ đánh giá và nút phát lại cạnh nhau. Mở nước Thiên tài ngay trong ván để xem đòn thí quân và những phương án đáp trả.

![Báo cáo ván đấu với độ chính xác, biểu đồ đánh giá và phân loại nước đi](docs/assets/review.png)

![Phát lại nước Thiên tài cùng giải thích và diễn biến ván đấu](docs/assets/replay.png)

### Thành tích và những nước đi đáng nhớ

Xem tổng quan hoặc chọn từng chế độ chơi. Lọc theo thời gian, màu quân, khám phá khai cuộc và mở lại các nước Thiên tài từ thư viện.

<p align="center">
  <img src="docs/assets/statistics.png" width="390" alt="Tổng quan thành tích từ các ván mẫu" />
  <img src="docs/assets/brilliant.png" width="390" alt="Thư viện nước Thiên tài có đối thủ và bàn cờ xem trước" />
</p>

### Flex: biến ván hay thành video

Xuất ván đã phân tích thành video có bàn cờ, biểu đồ đánh giá, giải thích nước đi và âm thanh. Chọn tỉ lệ khung hình, thời lượng rồi bật Flex để nhấn mạnh nước Tuyệt, Thiên tài và chiếu bí. Chia sẻ thành phẩm hoặc lưu về thiết bị.

[![Video Flex mẫu phát lại ván đấu kèm phân tích](docs/assets/flex-output.png)](https://github.com/caonguyennhathoang/shess/releases/download/v1.12.1/Shess-flex-example-1.12.1.mp4)

<details>
<summary>Tùy chỉnh xuất video và giao diện điện thoại</summary>

![Màn tạo video với tùy chọn khung hình, thời lượng, âm thanh và Flex](docs/assets/flex.png)

<p align="center">
  <img src="docs/assets/mobile-replay.png" width="290" alt="Xem lại ván đấu ở kích thước điện thoại" />
  <img src="docs/assets/mobile-statistics.png" width="290" alt="Thống kê ở kích thước điện thoại" />
</p>

</details>

Ảnh và video quay giao diện Shess thật, dùng mẫu 17 ván công khai của Hikaru đã phân tích từ trước, không phải toàn bộ lịch sử. Demo mở kết quả đã lưu, không minh họa tốc độ phân tích. Ảnh điện thoại dùng chế độ mô phỏng kích thước trình duyệt. Giao diện và giải thích nước đi hiện bằng tiếng Việt. Xem [thông tin media](docs/MEDIA.md).

## Tải xuống

Tải APK Android hoặc ZIP Windows tại [Releases](https://github.com/caonguyennhathoang/shess/releases/latest).

| Nền tảng | Yêu cầu | Bắt đầu |
| --- | --- | --- |
| Windows | Windows x64 và Microsoft Edge WebView2 Runtime | Giải nén toàn bộ ZIP, chạy `Shess.exe` |
| Android | Android 10 trở lên, Android System WebView được cập nhật | Cài APK |

Cài đè bản Android chính thức để giữ dữ liệu. Package Android và thư mục dữ liệu Windows vẫn dùng tên Ván Cờ trước đây để tương thích. Gỡ ứng dụng hoặc xóa bộ nhớ ứng dụng có thể làm mất các bản phân tích đã lưu.

## Tính năng

- Tìm ván công khai trên Chess.com và phân tích ở mức 10, 12, 14 hoặc 18.
- Mở biên bản PGN từ Ciel để phân tích ván đấu ngay trên trình duyệt.
- Phát lại nước đi, xem biểu đồ đánh giá và thử phương án trên bàn phân tích.
- Đọc giải thích cục bộ về sai lầm, cơ hội bị bỏ lỡ và đòn thí quân.
- Quét lịch sử, xem thống kê theo chế độ, thời gian và màu quân.
- Mở nước Thiên tài trong màn xem lại đầy đủ, có đối thủ và thông tin ván.
- Lưu ván đáng nhớ, xuất ảnh đánh giá hoặc **video Flex** có phân tích, âm thanh và điểm nhấn.
- Xem tên khai cuộc Chess.com gắn vào ván. Ván thiếu dữ liệu nguồn dùng thư viện cục bộ.

Trong Thống kê, bấm **Quét** để chọn 10, 20 hoặc 30 ván gần nhất, quét tiếp về trước, quét ván mới sau mốc đã lưu hoặc quét toàn bộ lịch sử. Bộ lọc ngày dùng để chọn dữ liệu hiển thị. Shess phân tích ở mức 12 và dùng lại kết quả đã chấm bằng thuật toán hiện tại.

Phân loại nước đi và điểm chính xác do Shess tính cục bộ, có thể khác Game Review của Chess.com. Nhãn khai cuộc từ API công khai cũng có thể khác tên ngắn trên danh sách ván của website.

## Quyền riêng tư

Shess không hỏi mật khẩu Chess.com và không đăng nhập tài khoản của bạn. Ứng dụng lấy dữ liệu ván và hồ sơ công khai. Bản phân tích, ván yêu thích và tiến trình quét nằm trong bộ nhớ WebView trên thiết bị.

Máy chủ phát triển chỉ lắng nghe trên máy cục bộ. Bản Windows và Android dùng WebView của từng nền tảng. Trên web, Vercel chuyển tiếp yêu cầu lấy hồ sơ, thống kê và lịch sử ván công khai tới Chess.com. Stockfish chạy trong trình duyệt. Kết quả đã lưu gắn với hồ sơ trình duyệt và địa chỉ trang web đang dùng.

Ván minh họa có sẵn trong ứng dụng là dữ liệu giả lập. Media trong README dùng mẫu ván công khai nêu trên; cache phân tích gốc không được phân phối kèm. Mã nguồn và gói cài đặt không kèm khóa ký, mật khẩu, token tài khoản, hồ sơ cache hoặc dữ liệu thử từ các ván cá nhân. Phạm vi rà soát và hướng dẫn báo lỗi nằm trong [SECURITY.md](SECURITY.md).

## Chạy từ mã nguồn

Cần Node.js 22 trở lên.

~~~sh
npm ci
npm run build
npm start
~~~

Mở `http://127.0.0.1:17864/`. Chạy build lại sau khi sửa JavaScript. Giao diện hiện dùng tiếng Việt.

~~~sh
npm test
npm run check:secrets
npm run test:ui
~~~

Kiểm thử giao diện mặc định dùng Google Chrome đã cài trên máy. Để dùng Chromium của Playwright, chạy `npx playwright-core install chromium` và đặt `SHESS_BROWSER=chromium`. Kiểm thử dùng vùng lưu trình duyệt riêng và dữ liệu tài nguyên mô phỏng.

### Build Windows

Tải WebView2 SDK qua gói NuGet của Microsoft và giải nén ngoài Git. Truyền đường dẫn tới thư mục SDK đã giải nén.

~~~powershell
npm run build
./desktop.ps1 -WebViewSdk C:/toolchains/webview2
~~~

Script dùng C# compiler của .NET Framework trên Windows. Kết quả nằm trong `releases/`, được loại khỏi Git.

### Build Android

Cần JDK và thư mục toolchain có Android API 35 tại `android-35/android.jar`, Android build-tools tại `android-15/` và Eclipse Java compiler tại `ecj.jar`. Tên thư mục `android-15` được giữ từ trước, target SDK hiện là 35.

~~~powershell
npm run build
./android.ps1 -Sdk C:/toolchains/android -JavaBin C:/toolchains/jdk/bin
~~~

Script giữ khóa ký ngoài repo. Bản dùng khóa mới không thể cài đè APK chính thức. Nếu phân phối bản tự build, hãy sao lưu riêng khóa ký để duy trì cập nhật.

## Cấu trúc mã nguồn

| Thành phần | Vai trò |
| --- | --- |
| `app.js`, `home.js`, `player.js` | Điều hướng, tìm người chơi và xem lại |
| `engine.js`, `sacrifice.js` | Phân tích và chấm nước đi cục bộ |
| `scan*.js`, `chess-opening.js` | Lịch sử, thống kê và tên khai cuộc |
| `coach.js`, `lab.js`, `library.js` | Giải thích, thử biến và lưu ván |
| `card.js`, `replay.js`, `video.js` | Xuất ảnh và video |
| `server.cjs` | Máy chủ phát triển loopback |
| `vercel.json`, `api/player.js`, `chess-api.cjs` | Triển khai web và truy cập dữ liệu công khai Chess.com |
| `Desktop.cs`, `Main.java` | Bộ chạy WebView Windows và Android |
| `upstream/` | Các mô-đun phân tích bên thứ ba Shess sử dụng |
| `public/` | Tài nguyên, engine, sách khai cuộc và ván minh họa |
| `branding/` | Logo và thông tin nhận diện Shess |

Xem thêm [kiến trúc](docs/ARCHITECTURE.md), [hướng dẫn đóng góp](CONTRIBUTING.md) và [lịch sử thay đổi](CHANGELOG.md).

## Trạng thái và ghi nhận nguồn

Menu cảm ứng đã được kiểm tra bằng mô phỏng thao tác chạm trong trình duyệt. Việc này chưa thay thế kiểm thử trên chính thiết bị Android của bạn. Tốc độ phân tích phụ thuộc phần cứng, độ dài ván và độ sâu. Xuất video phụ thuộc codec WebView hỗ trợ.

Mã dự án dùng [GPL-3.0-or-later](LICENSE). Shess sử dụng mô-đun từ [What's This Position](https://github.com/acunli/whatsthisposition), Stockfish, chess.js, Mediabunny và các thành phần khác. Xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) để biết nguồn và tình trạng tài nguyên hình ảnh.
