# Kiểm tra 39 nước Thiên tài từng bị bỏ sót

Bản 1.9.2 khớp 61/100 mẫu của [Chessigma](https://www.chessigma.com/benchmarks/brilliant). Bản 1.9.3 giữ đủ 61 mẫu và nhận thêm 33, tổng cộng **94/100**. Cả hai nhóm đã được dùng để chỉnh thuật toán. Bộ này chỉ chứa các nước được cộng đồng báo là Thiên tài, nên chưa đo được tỉ lệ gắn nhầm hoặc độ chính xác trên ván mới.

Hai bản chấm riêng từng thế ở mức 12, có kiểm tra sâu bổ sung. Cả 39 thế được khảo sát thêm ở mức 16 và 18. Cột điểm là đánh giá sau nước đi ở mức 18, dấu dương nghiêng về Trắng. M là số nước dẫn tới chiếu bí. Biến nhận thí là ví dụ hợp lệ do máy tính, có thể khác diễn biến thực tế. Bấm số thứ tự để mở ván gốc.

| Ván | Nước | 1.9.2 → 1.9.3 | Lý do bản cũ dừng | Ví dụ khi nhận thí | Điểm | Kết luận |
|---|---|---|---|---|---|---|
| [1](https://www.chess.com/game/live/115387079389) | 41. Qxc6+ | Tốt → Thiên tài | Tụt trên ngưỡng và chưa đủ bằng chứng về bẫy | Qxc6 Rxc6 | +6,35 | Thí tiếp trong chuỗi đổi quân |
| [2](https://www.chess.com/game/live/123175159334) | 14. Nd5 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | cxd5 Bxb4 | +2,71 | Mở đường cho quân khác |
| [3](https://www.chess.com/game/live/136445662692) | 24... Bd3 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Rxd3 Qxc2# | -0,41 | Ép chiếu bí |
| [4](https://www.chess.com/game/live/123574758978) | 9... Nxd4 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Nxd4 Bxd1 | -0,77 | Mở đường cho quân khác |
| [5](https://www.chess.com/game/live/136555190912) | 11... Nxg4 | Tuyệt vời → Thiên tài | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | hxg4 Bxg4 | +0,42 | Chấp nhận thiệt quân |
| [6](https://www.chess.com/game/live/137315435136) | 4. Nxe5 | Không chính xác → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Nxe5 d4 | +0,56 | Giành quyền chủ động |
| [7](https://www.chess.com/game/live/140943746238) | 12. Bxb5 | Không chính xác → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | cxb5 Qxd5 | +3,60 | Đánh lạc hướng |
| [8](https://www.chess.com/game/live/141128717448) | 14. Ne5 | Tốt nhất → Thiên tài | Không bắt lại ngay trên cùng ô | Kxc7 Nxc6+ | +0,74 | Nước trung gian |
| [9](https://www.chess.com/game/live/141467642198) | 23... Rf1+ | Tuyệt → Thiên tài | Không thấy quân thí mới khi xét đổi quân tĩnh | Qxf1 Qxe6 | -6,41 | Đánh lạc hướng |
| [10](https://www.chess.com/game/live/141847041806) | 12... Bg4 | Không chính xác → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Qxe4 Qd1# | -0,90 | Ép chiếu bí |
| [11](https://www.chess.com/game/live/142111344942) | 19. Nxf6+ | Tốt → Thiên tài | Tụt trên ngưỡng và chưa đủ bằng chứng về bẫy | Qxf6 Bxf5 | +6,62 | Giải phóng ô hoặc đường đi |
| [12](https://www.chess.com/game/live/143542139438) | 17. Qh5 | Tốt nhất → Tốt nhất | Không vượt kiểm tra phương án giữ quân | exf5 Qh7# | +M2 | Nhận thí dẫn đến chiếu bí ngay. Ở độ sâu 18 máy còn tìm thấy một đường chiếu bí trong ba nước khác. Phương án thay thế khiến app giữ nhãn Tốt nhất. |
| [13](https://www.chess.com/game/live/144361354614) | 19... Qh6 | Tốt → Thiên tài | Không thấy quân thí mới khi xét đổi quân tĩnh | Qxe7 Rfe8 | -5,48 | Bẫy nhận quân |
| [14](https://www.chess.com/game/live/146437900190) | 36... Qc1+ | Bỏ lỡ → Bỏ lỡ | Bị loại từ bước xét nhãn hoặc phong cấp | Rxc1 Rxc1+ Qd1 Rcxd1# | −M3 | Lần tìm nông cho nhãn Bỏ lỡ, nên bước kiểm tra thí quân bị bỏ qua. Ở độ sâu 18, cả Qc1+ và Rxg2+ đều dẫn đến chiếu bí trong bốn nước. Nhãn sơ bộ chưa phản ánh kết quả tìm sâu. |
| [15](https://www.chess.com/game/live/169307682848) | 30. Qh6 | Tuyệt → Thiên tài | Thiếu dấu hiệu khi đối phương từ chối thí | Bxd4 Qg7# | +M4 | Bẫy chiếu bí |
| [16](https://www.chess.com/game/live/170924458870) | 24. Qxc5 | Tuyệt → Thiên tài | Thu hồi quân ngay | bxc5 cxd7 | +0,78 | Đe dọa phong cấp |
| [17](https://www.chess.com/game/live/171041845646) | 50... e1=Q+ | Tuyệt vời → Thiên tài | Bị loại từ bước xét nhãn hoặc phong cấp | Rxe1 Re6+ Kf3 Rxe1 | -7,66 | Phong cấp rồi xiên quân |
| [18](https://www.chess.com/game/live/171093760062) | 27. Kxf1 | Tốt nhất → Tốt nhất | Không thấy quân thí mới khi xét đổi quân tĩnh | fxe6 Nxb2 e5 Bxe5 | +5,18 | Xe e6 đã bị đe dọa từ trước. Sau khi Đen bắt xe, Trắng có thể bắt lại tượng trên b2. Chưa tách được đòn thí mới khỏi việc thu hồi quân đã bị đe dọa. |
| [19](https://www.chess.com/game/live/171070526170) | 28... Rg6 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | hxg4 Rh6# | -2,54 | Ép chiếu bí |
| [20](https://www.chess.com/game/live/5635142486) | 25. Qd5 | Không chính xác → Không chính xác | Không bắt lại ngay trên cùng ô | Nxg5 fxg5 Ra6 c5 | +6,92 | Trắng vẫn thắng lớn. Sau Nxg5 fxg5, chuỗi đổi quân chưa cho thấy ý tưởng thí khác biệt so với cách giữ lợi thế. |
| [21](https://www.chess.com/game/live/117364247477) | 11. Qxb8+ | Tốt → Tốt | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | Bxb8 a3 c5 dxc5 | -0,81 | Khi xét nước thủ mạnh nhất ở độ sâu 18, máy cho Trắng −0,81. Chưa xác nhận Trắng có đủ bù đắp sau khi thí hậu. |
| [22](https://www.chess.com/game/live/136554543358) | 12. Nf6+ | Tốt nhất → Thiên tài | Không thấy quân thí mới khi xét đổi quân tĩnh | gxf6 Bxf6 | +5,06 | Chấp nhận thiệt quân |
| [23](https://www.chess.com/game/live/137053603436) | 19. Nxc3 | Tốt nhất → Thiên tài | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | Nxc3 Bxb7 | -0,22 | Nước trung gian |
| [24](https://www.chess.com/game/live/137984684622) | 10... Bc5 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Bxc5 Rxe2+ | -0,03 | Mở đường cho quân khác |
| [25](https://www.chess.com/game/live/138336947844) | 16. Qxd4 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Bxg5 Bxg5 | -0,02 | Nước trung gian |
| [26](https://www.chess.com/game/live/138416403722) | 20. Qf3 | Tốt → Thiên tài | Không thấy quân thí mới khi xét đổi quân tĩnh | Nxf2 Qxf2 | +1,81 | Chấp nhận thiệt quân |
| [27](https://www.chess.com/game/live/141084991372) | 12... Nxe5 | Không chính xác → Thiên tài | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | Bxe5 Rxf3 | +0,09 | Mở đường cho quân khác |
| [28](https://www.chess.com/game/live/141281802404) | 20. Nxc6 | Tốt → Thiên tài | Tụt trên ngưỡng và chưa đủ bằng chứng về bẫy | Qxc6 Bxb8 | +4,94 | Mở đường cho quân khác |
| [29](https://www.chess.com/game/live/141462763650) | 10... Qb6 | Tuyệt vời → Thiên tài | Không thấy quân thí mới khi xét đổi quân tĩnh | Bxh6 Qxb2 | +0,09 | Có bù đắp sau khi thí |
| [30](https://www.chess.com/game/live/142192836190) | 20. h3 | Không chính xác → Không chính xác | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | Bxc5 dxc5 Qb5 Qxb5 | +2,94 | Ở độ sâu 18, phương án đầu cho Trắng +4,00. Sau h3 và nước phòng thủ mạnh nhất, điểm còn +2,94. Mức giảm vượt ngưỡng trong lần chấm. |
| [31](https://www.chess.com/game/live/142305402364) | 11... Nc2+ | Tốt nhất → Thiên tài | Tụt trên ngưỡng và chưa đủ bằng chứng về bẫy | Qxc2 Qxb5 | -5,20 | Đánh lạc hướng |
| [32](https://www.chess.com/game/live/141789599574) | 25. Bg6+ | Tốt nhất → Thiên tài | Biến nhận thí cho điểm thấp hơn dự kiến | Qxg6 Rxh8+ | +4,34 | Đánh lạc hướng |
| [33](https://www.chess.com/game/live/142432009266) | 8. O-O | Tuyệt vời → Thiên tài | Biến nhận thí cho điểm thấp hơn dự kiến | Qxd2 c3 | +0,20 | Có bù đắp sau khi thí |
| [34](https://www.chess.com/game/live/164828037706) | 12. Bg5 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Bxg5 Nxg5 | +0,13 | Nước trung gian |
| [35](https://www.chess.com/game/live/169677649604) | 26. Qxe2 | Tuyệt → Thiên tài | Thu hồi quân ngay | Bxe2 Rxe8+ | 0,00 | Nước trung gian |
| [36](https://www.chess.com/game/live/170651071526) | 20. Nxf7 | Không chính xác → Thiên tài | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | Bxe4 Qh8# | +8,74 | Ép chiếu bí |
| [37](https://www.chess.com/game/live/170674065260) | 12. f5 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Rxh7 fxe6 | +5,94 | Nước trung gian |
| [38](https://www.chess.com/game/live/170725680910) | 31... fxg5 | Không chính xác → Thiên tài | Điểm sơ bộ thấp hoặc tụt quá ngưỡng | Qxe5 gxh4+ | +0,14 | Có bù đắp sau khi thí |
| [39](https://www.chess.com/game/live/170903743702) | 11. exd5 | Tốt → Thiên tài | Điểm sau khi xét phòng thủ không đạt ngưỡng | Bxd3 dxe6 | +0,26 | Có bù đắp sau khi thí |

## Ván abagnale7 – Theadzz26

Ván này được kiểm tra riêng. [Biên bản ván đấu](https://www.chess.com/game/live/189792868036) có 25...Rxg2+ 26.Kxg2 Qd2+ 27.Re2 Qxe2+. App chấm 25...Rxg2+ là Thiên tài vì Đen thí xe kéo vua Trắng sang g2, mở đường cho hậu chiếu và ép bí. Ảnh tổng kết chỉ xác nhận Đen có một nước Thiên tài. Chưa có nhãn từng nước từ Chess.com để xác nhận chính xác vị trí đó.
