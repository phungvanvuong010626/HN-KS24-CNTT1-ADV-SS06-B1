# AGENTS.md: app đặt phòng họp

React 19 + Vite (`src/`), API Node thuần + SQLite `node:sqlite` (`server/`). Thiết kế: `docs/design/rooms.png` (Phòng họp), `docs/design/my-bookings.png` (Lịch của tôi).

## Lệnh

- Cài: `npm install` (chỉ khi mới chép repo; không thêm gói mới)
- API ở http://localhost:5191: `npm run server`
- Web ở http://localhost:5190 (proxy `/api` sang 5191): `npm run dev`
- Build kiểm lỗi: `npm run build`

## Quyết định của nhóm (kiểm được trên web)

1. Màu chính là đỏ `#b3121b`: nút chính ("Đặt phòng", "Đặt phòng này") nền đỏ chữ trắng; mục menu đang chọn chữ đỏ, gạch chân đỏ. Nút phụ ("Hủy lịch") viền đỏ, nền trắng.
2. Có thanh menu trên cùng với ba mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi`; màn đặt phòng cũ (`src/BookingForm.jsx`) vẫn dùng được.
3. Ngày hiển thị cho người dùng dạng `dd/mm/yyyy` (`14/12/2026`); dữ liệu và API vẫn giữ `yyyy-mm-dd` (`2026-12-14`).
4. Mọi danh sách trình bày bằng thẻ (card), xếp lưới, co về một cột trên điện thoại (rộng 375px). Không dùng `<table>`.
5. Màn Phòng họp: mỗi phòng một thẻ có tên, `Sức chứa: N người`, các khung giờ đã đặt của ngày đang xem (lịch đã hủy không tính) hoặc `Còn trống cả ngày`, nút `Đặt phòng này` mở màn Đặt phòng với phòng đó đã chọn sẵn.
6. Màn Lịch của tôi: thẻ có nội dung, tên phòng, `ngày · giờ bắt đầu–giờ kết thúc`, nhãn trạng thái `Đã đặt` (xanh) hoặc `Đã hủy` (xám). Thẻ đã hủy không có nút `Hủy lịch`.
7. Hủy lịch là đổi cột `status` của `bookings` từ `booked` sang `cancelled`, không `DELETE` dòng. Tải lại trang thẻ vẫn còn, nhãn `Đã hủy`.
8. Bấm `Hủy lịch` phải hỏi lại (hộp xác nhận); chọn không thì lịch giữ nguyên.
9. Lịch đã hủy không chặn đặt trùng giờ: kiểm trùng giờ chỉ xét `status = 'booked'`.
10. Mọi chữ hiện cho người dùng, kể cả thông báo lỗi từ API, bằng tiếng Việt.
11. Người dùng duy nhất là `Nam` (đặt cứng, chưa có đăng nhập); `Lịch của tôi` chỉ hiện lịch có `owner = 'Nam'`.
12. Bấm chuột vào mục menu không hiện viền focus đen của trình duyệt: dùng `:focus-visible` (viền đỏ chỉ hiện khi dùng phím Tab).

## Không được làm

- Không làm màn hay API thêm, sửa, xóa phòng (phòng do hành chính quản lý; chỉ có `GET /api/rooms`).
- Không chép tên, ảnh, dữ liệu giả trong ảnh thiết kế vào app (vd. lịch "Ôn tập sprint"): dữ liệu lấy từ API.
- Không xóa `server/data.db` để đổi bảng: thêm cột bằng `ALTER TABLE` khi cột chưa có (dữ liệu cũ phải còn).
- Không làm đăng nhập, không cài thêm gói npm.
