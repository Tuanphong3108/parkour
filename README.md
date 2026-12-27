# Trả Chuột Đây!

Game parkour 2D chạy trên web. Một con stickman xanh tên **Vector** phá bức tường thứ tư và cướp luôn con trỏ chuột của bạn. Đuổi theo mà lấy lại đi.

## Cách chơi

Tải cả repo về rồi mở `index.html` bằng trình duyệt trên máy tính (cần bàn phím và chuột).

Nên chạy qua server cục bộ để âm thanh tải đầy đủ:

```bash
python -m http.server 8000
# rồi mở http://localhost:8000
```

Bấm **Chơi** thì game chuyển sang toàn màn hình.

## Điều khiển

| Phím | Tác dụng |
|---|---|
| `A` `D` hoặc `←` `→` | Chạy |
| `Space`, `W` hoặc `↑` | Nhảy, vào cổng Nether |
| `R` | Thử lại |
| `T` | Mở chat |
| `Esc` | Menu tạm dừng |

Đến trận boss thì sẽ có lúc bạn phải dùng chuột: kéo thả để quăng, và thử bấm chuột phải xem.

## Hành trình

1. Đồng cỏ
2. Sa mạc
3. Hang đá
4. Nether Wastes
5. Thung lũng cát linh hồn (đi trên cát sẽ bị chậm)
6. Đồng bằng bazan
7. Đấu boss Vector, 2 giai đoạn

## Chế độ chơi

| Chế độ | Số mạng |
|---|---|
| Normal | Không giới hạn |
| Hard | 5 mạng ở phần parkour, boss không giới hạn |
| HARDCORE | 3 mạng cho cả parkour lẫn boss |

Trong menu có chỉnh âm lượng, **Hồi sinh tức thì** (mặc định tắt), bảng **Tiến trình** và Reset game.

## Lưu game

Tiến độ được lưu trong trình duyệt (`localStorage`) khi qua checkpoint hoặc qua màn. Tải lại trang lúc chưa có gì được lưu, hoặc sau khi phá đảo, là chơi lại từ đầu. Thành tựu vẫn được giữ.

## Ghi công

- Nhạc nền: mix "Nhạc Chill Trong Minecraft" của Zinic MC, gồm các bài:
  - Sharou – 2:23 AM (DOVA-SYNDROME)
  - LAKEY INSPIRED – Chill Day ([CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/))
  - Lukrembo – Daily, Chocolate, Bread, Branch (freetouse.com/music)
  - Massobeats – Honey Jam (freetouse.com/music)
- Nhạc boss: Mark Rober Boss Theme
- Texture khối: Minetest Game contributors ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/))
- Texture Nether: mod [nether](https://github.com/minetest-mods/nether) (PilzAdam, Treer, Extex101 và cộng sự, CC BY-SA)

Đây là dự án làm cho vui, không liên kết với Mojang hay Microsoft. Nhạc, âm thanh và font thuộc về chủ sở hữu tương ứng.
