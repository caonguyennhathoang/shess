# Chẩn đoán các thế cộng đồng

Có 27 thế từng mang nhãn khác Thiên tài ở mức 12. Bảng này dùng dữ liệu máy lưu sau khi tính lại ở mức 16. Lý do là điều kiện trong mã. Chúng chưa xác nhận nhãn cộng đồng đúng hay sai. Mỗi thế có thể vướng nhiều điều kiện, bảng ghi điều kiện cuối đã kiểm tra.

| Ván | Lượt | Nước | Nhãn cũ | Nhãn mới | Mất điểm /100 | Điều kiện |
|---|---|---|---|---|---|---|
| [5635142486](https://www.chess.com/game/live/5635142486) | 49 | Qd5 | inaccuracy | good | 2.14 | L121 if(!motif)continue |
| [117364247477](https://www.chess.com/game/live/117364247477) | 21 | Qxb8+ | good | good | 2.66 | L82 if(Math.min(e.after,after)<.5-NEAR_BEST||e.loss>limit||(!top&&before-after>limit))return |
| [124128666555](https://www.chess.com/game/live/124128666555) | 39 | Bb3 | good | good | 2.61 | L121 if(!motif)continue |
| [123248465216](https://www.chess.com/game/live/123248465216) | 30 | Ne4 | best | best | 0.00 | L121 if(!motif)continue |
| [136554543358](https://www.chess.com/game/live/136554543358) | 23 | Nf6+ | best | best | 0.00 | L88 if(!candidates.length)return |
| [137053603436](https://www.chess.com/game/live/137053603436) | 37 | Nxc3 | best | excellent | 0.41 | L82 if(Math.min(e.after,after)<.5-NEAR_BEST||e.loss>limit||(!top&&before-after>limit))return |
| [123096945652](https://www.chess.com/game/live/123096945652) | 55 | Bxd5 | excellent | brilliant | 0.00 | Verified acceptance |
| [137984684622](https://www.chess.com/game/live/137984684622) | 20 | Bc5 | good | inaccuracy | 5.70 | L103 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return |
| [136186502864](https://www.chess.com/game/live/136186502864) | 35 | Bxg4 | best | best | 0.00 | L121 if(!motif)continue |
| [138336947844](https://www.chess.com/game/live/138336947844) | 31 | Qxd4 | good | good | 4.04 | L103 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return |
| [138416403722](https://www.chess.com/game/live/138416403722) | 39 | Qf3 | good | good | 2.98 | L88 if(!candidates.length)return |
| [141084991372](https://www.chess.com/game/live/141084991372) | 24 | Nxe5 | inaccuracy | inaccuracy | 5.88 | L103 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return |
| [141462763650](https://www.chess.com/game/live/141462763650) | 20 | Qb6 | excellent | excellent | 0.87 | L88 if(!candidates.length)return |
| [141281802404](https://www.chess.com/game/live/141281802404) | 39 | Nxc6 | good | good | 4.09 | L112 if(accepts<.5-NEAR_BEST||accepts<after-NEAR_BEST)continue |
| [142192836190](https://www.chess.com/game/live/142192836190) | 39 | h3 | inaccuracy | inaccuracy | 5.28 | L103 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return |
| [141789599574](https://www.chess.com/game/live/141789599574) | 49 | Bg6+ | best | good | 4.31 | L125 if(loss>NEAR_BEST&&(!trap||accepts<before-NEAR_BEST))continue |
| [142305402364](https://www.chess.com/game/live/142305402364) | 22 | Nc2+ | best | brilliant | 0.91 | Verified acceptance |
| [142432009266](https://www.chess.com/game/live/142432009266) | 15 | O-O | excellent | excellent | 0.46 | L103 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return |
| [145692245792](https://www.chess.com/game/live/145692245792) | 33 | Rxf6 | best | best | 0.00 | L121 if(!motif)continue |
| [146561042352](https://www.chess.com/game/live/146561042352) | 34 | Qxc5 | best | best | 0.00 | L121 if(!motif)continue |
| [169677649604](https://www.chess.com/game/live/169677649604) | 51 | Qxe2 | great | great | 0.00 | L121 if(!motif)continue |
| [164828037706](https://www.chess.com/game/live/164828037706) | 23 | Bg5 | good | excellent | 1.65 | L121 if(!motif)continue |
| [170651071526](https://www.chess.com/game/live/170651071526) | 39 | Nxf7 | inaccuracy | brilliant | 0.00 | Verified acceptance |
| [170725680910](https://www.chess.com/game/live/170725680910) | 62 | fxg5 | inaccuracy | good | 2.39 | L82 if(Math.min(e.after,after)<.5-NEAR_BEST||e.loss>limit||(!top&&before-after>limit))return |
| [169641602658](https://www.chess.com/game/live/169641602658) | 37 | Qxf8+ | best | brilliant | 0.38 | Verified acceptance |
| [170903743702](https://www.chess.com/game/live/170903743702) | 21 | exd5 | good | excellent | 1.74 | L103 if(defended<.5-NEAR_BEST||loss>limit||(loss>NEAR_BEST&&defended<CLEAR_EDGE))return |
| [170674065260](https://www.chess.com/game/live/170674065260) | 23 | f5 | good | brilliant | 2.94 | Verified acceptance |
