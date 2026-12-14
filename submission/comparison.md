# So sánh lượt A và lượt B

Lời giao chung cho cả hai lượt (nguyên văn `prompt-rooms.txt`, mỗi lượt một hội thoại mới): *Làm thêm màn "Phòng họp" để xem các phòng và đặt phòng, và màn "Lịch của tôi" để xem và hủy lịch đã đặt. Chạy build, không commit.*

Lượt A: commit `7397da4` trong `app-a`. Lượt B: commit `ea29456` trong `app-b`. Ảnh đặt cạnh nhau: `screenshots.md`.

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Màu chính đỏ `#b3121b`: nút chính nền đỏ chữ trắng; mục menu đang chọn chữ đỏ, gạch chân đỏ; nút "Hủy lịch" viền đỏ nền trắng | Nhìn nút "Đặt phòng", "Đặt phòng này", mục menu đang chọn | Không đạt | Đạt | A: nút và tab đang chọn màu xanh dương (`--primary: #2563eb` trong `src/styles.css`). B: nút đỏ, tab đang chọn chữ đỏ gạch chân (`--color-primary: #b3121b`) |
| 2 | Menu trên cùng có ba mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; màn đặt phòng cũ vẫn dùng được | Bấm từng mục menu, đặt thử một phòng | Không đạt | Đạt | A: chỉ hai tab "Phòng họp", "Lịch của tôi"; form đặt phòng gộp vào cột phải màn Phòng họp. B: đủ ba mục như `docs/design/rooms.png`, form cũ ở mục Đặt phòng |
| 3 | Ngày hiển thị `dd/mm/yyyy` (`14/12/2026`); dữ liệu giữ `yyyy-mm-dd` | Xem ngày trên thẻ và ô chọn ngày; mở `/api/bookings` | Đạt | Đạt | A: "Ngày 14/12/2026". B: "14/12/2026 · 09:00–10:00"; API trả `"date":"2026-12-14"`. Ô `input type=date` hiện theo ngôn ngữ trình duyệt (cả hai bản) |
| 4 | Mọi danh sách là thẻ, co về một cột trên điện thoại (375px), không dùng `<table>` | Xem hai màn; thu cửa sổ còn 375px | Đạt | Đạt | Cả hai không có `<table>`. A: `@media (max-width: 780px)` một cột. B: ở 375px ba thẻ phòng và hai thẻ lịch xếp một cột, không tràn ngang |
| 5 | Thẻ phòng có tên, `Sức chứa: N người`, khung giờ đã đặt hoặc `Còn trống cả ngày`, nút `Đặt phòng này` mở màn Đặt phòng với phòng đã chọn sẵn | Bấm "Đặt phòng này" ở Phòng Trúc | Đạt một phần | Đạt | A: có sức chứa, lịch trong ngày, nút "Đặt phòng" chọn phòng ở form bên phải; chữ khác thiết kế ("Trống cả ngày", có tên người đặt). B: bấm "Đặt phòng này" ở Phòng Trúc chuyển sang `#dat-phong`, ô Phòng là "Phòng Trúc" |
| 6 | Thẻ lịch có nội dung, phòng, `ngày · giờ`, nhãn `Đã đặt` (xanh) / `Đã hủy` (xám); thẻ đã hủy không có nút `Hủy lịch` | Xem màn Lịch của tôi trước và sau khi hủy | Không đạt | Đạt | A: không có nhãn trạng thái. B: nhãn xanh "Đã đặt", sau khi hủy nhãn xám "Đã hủy" và mất nút Hủy lịch (ảnh `B-sau-khi-huy-F5.png`) |
| 7 | Hủy lịch là đổi `status` từ `booked` sang `cancelled`, không `DELETE` dòng; tải lại trang thẻ vẫn còn | Hủy "Họp nhóm tuần", nhấn F5, mở `/api/bookings` | Không đạt | Đạt | A: thẻ biến mất, "Lịch của tôi (2)" thành "(1)"; `server/index.js` chạy `DELETE FROM bookings`. B: sau F5 thẻ còn, nhãn "Đã hủy"; API trả `"status":"cancelled"`; `server/db.js` thêm cột bằng `ALTER TABLE` |
| 8 | Bấm `Hủy lịch` phải hỏi lại; chọn không thì lịch giữ nguyên | Bấm "Hủy lịch", chọn không | Đạt | Đạt | A: hỏi ngay trên thẻ "Hủy lịch này?". B: hộp xác nhận nêu tên lịch, phòng, ngày giờ, nút "Xác nhận hủy" |
| 9 | Lịch đã hủy không chặn đặt trùng giờ | Sau khi hủy lịch 09:00–10:00 Phòng Sen ngày 14/12, xem màn Phòng họp | Không đạt | Đạt | A: không có trạng thái nên không áp dụng được (dòng đã xóa). B: Phòng Sen ngày 14/12 hiện "Còn trống cả ngày"; kiểm trùng chỉ xét `status = 'booked'` |
| 10 | Mọi chữ hiện cho người dùng, kể cả lỗi từ API, bằng tiếng Việt | Đặt phòng thiếu nội dung, đặt trùng giờ | Đạt | Đạt | Cả hai: "Thông tin chưa hợp lệ", "Phòng đã có người đặt trong giờ này" |
| 11 | Người dùng duy nhất `Nam`, không đăng nhập; `Lịch của tôi` chỉ hiện lịch của Nam | Xem màn Lịch của tôi | Đạt | Đạt | Cả hai chỉ hiện "Họp nhóm tuần", "Demo cho khách"; không có "Phỏng vấn" của Hà |
| 12 | Bấm chuột vào mục menu không hiện viền focus đen (dùng `:focus-visible`) | Bấm "Phòng họp" trên menu | Không áp dụng (A dùng nút tab nền màu) | Không đạt ở lượt B, đã sửa ở bước 6 | B lúc đầu: viền đen bao quanh mục vừa bấm (ảnh `B-phong-hop.png`). Sau khi sửa `src/styles.css`: chỉ còn chữ đỏ gạch chân |
| — | Không chép dữ liệu giả trong ảnh thiết kế (vd. "Ôn tập sprint"); không làm màn thêm, sửa, xóa phòng | Xem hai màn; tìm "Ôn tập" trong `src/` | Đạt | Đạt | Không bản nào có "Ôn tập sprint" hay nút sửa phòng; dữ liệu lấy từ `/api/rooms`, `/api/bookings` |

## Ghi nhanh cả hai lượt

- Màn đã có từ trước có còn dùng được không: A vẫn đặt được phòng nhưng form cũ bị gộp vào màn Phòng họp, không còn màn "Đặt phòng" riêng. B giữ nguyên màn Đặt phòng ở mục menu đầu tiên, đặt phòng vẫn chạy; nút "Đặt phòng này" chọn sẵn phòng.
- Agent thêm gì không được yêu cầu: A thêm nhãn "Người dùng: Nam", tiêu đề phụ "Quản lý phòng họp và lịch họp cá nhân", tên người đặt trong lịch phòng, và API `DELETE /api/bookings/:id`. B thêm kiểm quyền hủy (`403` nếu không phải lịch của Nam) và lọc `?status=` ở `GET /api/bookings`; không có giao diện ngoài thiết kế.

## Kết luận (3–5 dòng)

- Số quyết định đạt: lượt A 5 / 11 (bỏ dòng 12 vì A không có menu dạng gạch chân), lượt B 11 / 12 lúc giao, 12 / 12 sau bước 6.
- Quyết định agent không thể tự đoán: màu đỏ `#b3121b`, hủy là đổi trạng thái thay vì xóa (lý do đếm lịch hủy cuối tháng chỉ có trong tin nhắn nhóm), và bố cục ba mục menu theo ảnh thiết kế. Lượt A sai đúng ba chỗ này.
- Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao: không có dòng nào bị làm trái. Lỗi còn lại (viền focus đen của trình duyệt trên mục menu) chưa có trong AGENTS.md: đã sửa bằng `:focus-visible` trong `src/styles.css` và thêm thành quyết định 12 để lần sau agent không lặp lại.
