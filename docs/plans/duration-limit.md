# Plan: Giới hạn thời lượng theo phòng

| Task | File sẽ sửa | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 1 | server/duration.js | hàm kiểm thời lượng nhận roomId, trả về giới hạn theo phòng | gọi hàm với roomId 1,2 (120 phút) và roomId 3 (240 phút) |
| 2 | server/index.js - POST /api/bookings | đặt mới truyền roomId vào checkDuration | đặt Phòng Mai 4 giờ thấy thành công, đặt Phòng Sen 4 giờ thấy từ chối |
| 3 | server/index.js - PATCH /api/bookings/:id/reschedule | đổi giờ cũng kiểm thời lượng (SỬA BUG) | đổi Phòng Sen thành 4 giờ thấy từ chối, lịch cũ giữ nguyên |
| 4 | không sửa | build sạch | `npm run build` |
