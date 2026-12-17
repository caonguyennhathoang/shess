# Kiểm tra ván Wembanyama1300 gặp Bobby_DFischer

Kiểm tra thêm tám ván khác ở mức 10, tổng 505 lượt và 16 điểm của hai bên. Sai lệch tuyệt đối trung bình là 4,66, so với 5,09 ở bản cũ. Sai lệch lớn nhất vẫn là 11,38 điểm. Kiểm thử đối xứng màu qua 1.828 cặp lượt thuộc 16 ván mức 18 với Elo giả lập 650 đã qua. Kiểm thử điểm cuối 100, độ giảm theo số nhịp chậm ép bí và các quy tắc thí quân đã qua. Windows tự kiểm tra thành công. APK 1.8.1 đã ký và xác minh, chưa thử trên điện thoại thật.

[Ván công khai](https://www.chess.com/game/live/189731754468). 56 lượt đi. PGN, tên người chơi và điểm 83,14 / 89,79 được đối chiếu API Chess.com. Phân tích cục bộ ở mức 14, kiểm tra thêm tới 18. Cùng mức này trước sửa là 90,0 / 100,0, sau sửa là 88,9 / 93,2. Ảnh người dùng là 90,3 / 100,0, chưa xác nhận mức phân tích của bản ảnh.

API công khai không có nhãn từng nước. Bảng dưới đối chiếu bộ chấm cũ và mới, không khẳng định từng nước khớp Chess.com. M là số nước máy báo tới ép bí và w/b là bên ép bí.

Các vấn đề đã sửa

- 13...Rf8 bỏ đường ép bí nhưng vẫn hơn nhiều quân, trước đây bị bỏ qua vì chưa vào nhóm lỗi.
- 21...Qxd5 và các nước tương tự kéo dài đường ép bí, trước đây mức mất kỳ vọng bằng 0 nên không làm giảm điểm chính xác.
- 21.cxd5, 22.Bc4, 23.a3, 24.Kf4 và các nước tương tự không còn tự động được Tốt nhất chỉ vì vẫn bị ép bí.
- Hệ số tổng hợp cũ cho đường cơ sở hoàn hảo 101,1 rồi cắt xuống 100, khiến một số ván chưa hoàn hảo cũng bị tròn thành 100. Đã giữ độ dốc và đưa điểm cuối về đúng 100.

| Nước | Cũ | Mới | Điểm máy trước → sau | Mất kỳ vọng /100 | Máy ưu tiên |
|---|---|---|---|---|---|
| 1. e4 | book | book | 0.34 → 0.23 | 0.60 | d4 |
| 1... e5 | book | book | 0.23 → 0.32 | 0.00 | e5 |
| 2. Nc3 | book | book | 0.32 → -0.01 | 3.03 | Nf3 |
| 2... Nc6 | book | book | -0.01 → 0.04 | 0.37 | Nf6 |
| 3. d4 | inaccuracy | inaccuracy | 0.04 → -0.65 | 6.32 | Nf3 |
| 3... Nxd4 | best | best | -0.65 → -0.63 | 0.00 | Nxd4 |
| 4. Qxd4 | blunder | blunder | -0.63 → -7.21 | 37.66 | Nf3 |
| 4... exd4 | best | best | -7.21 → -6.89 | 0.00 | exd4 |
| 5. f4 | good | good | -6.89 → -7.87 | 2.10 | Nb5 |
| 5... Bc5 | excellent | excellent | -7.87 → -7.29 | 1.16 | dxc3 |
| 6. b4 | good | good | -7.29 → -8.72 | 2.51 | Nb5 |
| 6... Bxb4 | best | best | -8.72 → -8.85 | 0.00 | Bxb4 |
| 7. h4 | good | good | -8.85 → -14.53 | 3.23 | Bd2 |
| 7... Bxc3+ | best | best | -14.53 → -14.84 | 0.00 | Bxc3+ |
| 8. Kf2 | best | best | -14.84 → -14.24 | 0.00 | Kf2 |
| 8... Bxa1 | best | best | -14.24 → -15.06 | 0.00 | Bxa1 |
| 9. c4 | excellent | excellent | -15.06 → -18.25 | 0.27 | Bd3 |
| 9... c5 | excellent | excellent | -18.25 → -16.41 | 0.12 | dxc3 |
| 10. Bd2 | excellent | excellent | -16.41 → -18.47 | 0.13 | Bd3 |
| 10... Nf6 | best | best | -18.47 → -16.96 | 0.00 | Nf6 |
| 11. Nh3 | excellent | excellent | -16.96 → -24.25 | 0.18 | Bd3 |
| 11... Nxe4+ | best | best | -24.25 → -23.49 | 0.00 | Nxe4+ |
| 12. Kf3 | excellent | excellent | -23.49 → -29.82 | 0.02 | Ke1 |
| 12... f5 | excellent | excellent | -29.82 → -21.72 | 0.03 | Nxd2+ |
| 13. Bc3 | mistake | mistake | -21.72 → M4 b | 0.03 | Be1 |
| 13... Rf8 | excellent | miss | M4 b → -27.19 | 0.00 | Qxh4 |
| 14. Ng5 | excellent | excellent | -27.19 → -30.46 | 0.00 | Be1 |
| 14... Rf6 | excellent | excellent | -30.46 → -17.14 | 0.18 | Bxc3 |
| 15. h5 | excellent | excellent | -17.14 → -28.94 | 0.18 | Bxa1 |
| 15... Nxg5+ | excellent | excellent | -28.94 → -23.49 | 0.02 | Bxc3 |
| 16. Kg3 | excellent | excellent | -23.49 → -42.53 | 0.02 | fxg5 |
| 16... d5 | excellent | excellent | -42.53 → -23.39 | 0.02 | Ne4+ |
| 17. Bxd4 | excellent | excellent | -23.39 → -38.25 | 0.02 | fxg5 |
| 17... cxd4 | excellent | excellent | -38.25 → -26.09 | 0.01 | Ne4+ |
| 18. Rh4 | excellent | excellent | -26.09 → -38.33 | 0.01 | fxg5 |
| 18... Rh6 | excellent | excellent | -38.33 → -37.77 | 0.00 | Ne4+ |
| 19. Rg4 | excellent | excellent | -37.77 → -48.71 | 0.00 | Rh1 |
| 19... fxg4 | excellent | excellent | -48.71 → -47.03 | 0.00 | Ne4+ |
| 20. fxg5 | inaccuracy | inaccuracy | -47.03 → M7 b | 0.00 | Kh2 |
| 20... Qxg5 | best | best | M7 b → M4 b | 0.00 | Qd6+ |
| 21. cxd5 | best | excellent | M4 b → M2 b | 0.00 | Be2 |
| 21... Qxd5 | good | good | M2 b → M5 b | 0.00 | Qe3+ |
| 22. Bc4 | best | excellent | M5 b → M3 b | 0.00 | Be2 |
| 22... Qxc4 | good | good | M3 b → M4 b | 0.00 | Qe5+ |
| 23. a3 | best | excellent | M4 b → M3 b | 0.00 | Kf2 |
| 23... Rxh5 | good | good | M3 b → M4 b | 0.00 | Qc1 |
| 24. Kf4 | best | excellent | M4 b → M2 b | 0.00 | Kf2 |
| 24... d3+ | good | good | M2 b → M3 b | 0.00 | Qe6 |
| 25. Ke3 | best | best | M3 b → M3 b | 0.00 | Ke3 |
| 25... Qc1+ | excellent | excellent | M3 b → M3 b | 0.00 | Bd4+ |
| 26. Kxd3 | best | best | M3 b → M2 b | 0.00 | Kxd3 |
| 26... Qxa3+ | good | good | M2 b → M4 b | 0.00 | Re5 |
| 27. Kc2 | best | excellent | M4 b → M2 b | 0.00 | Kd2 |
| 27... Qe3 | excellent | excellent | M2 b → M2 b | 0.00 | Rd5 |
| 28. Kd1 | best | excellent | M2 b → M2 b | 0.00 | Kb1 |
| 28... Bf5 | best | best | M2 b → M1 b | 0.00 | Rh1+ |
