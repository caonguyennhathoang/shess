const meaning={
 brilliant:'Một đòn thí quân có cơ sở hoặc nước phong xe, tượng, mã vượt trội so với phong hậu.',
 great:'Nước then chốt giúp giữ lợi thế, thoát hiểm hoặc tận dụng sai lầm của đối thủ để chiếu hết.',
 best:'Lựa chọn hàng đầu của máy ở độ sâu đang phân tích.',
 excellent:'Hiệu quả gần ngang nước tốt nhất.',
 good:'Nước ổn, nhưng vẫn còn phương án tốt hơn.',
 book:'Nước đi có trong lý thuyết khai cuộc. Không phải mọi nước đầu ván đều thuộc nhóm này.',
 forced:'Chỉ có một nước đi hợp lệ.',
 inaccuracy:'Nước hơi yếu, làm giảm nhẹ lợi thế hoặc cơ hội của bên đi.',
 mistake:'Nước khiến thế cờ xấu đi rõ rệt.',
 miss:'Bỏ qua cơ hội chiến thuật hoặc chưa tận dụng được lỗi của đối thủ.',
 blunder:'Sai lầm nặng, có thể mất quân hoặc làm thay đổi kết quả ván đấu.'
}
export function guide(types,badge){
 return '<details><summary>Ý nghĩa các ký hiệu</summary>'+Object.keys(types).map(k=>'<div>'+badge(k)+'<span><b>'+types[k][0]+' · '+k[0].toUpperCase()+k.slice(1)+'</b><br>'+meaning[k]+'</span></div>').join('')+'</details>'
}
