# AI Log - Ex09: Giới hạn thời lượng theo phòng

## Bước 1: Kiểm tra bản hiện tại theo spec cũ

### Spec cũ (docs/specs/duration-limit.md)
- Mỗi lịch dài từ 15 phút đến 2 giờ
- Áp dụng khi đặt mới và khi đổi giờ

### Kết quả test
| Tiêu chí | Mong đợi | Thực tế | Kết quả |
|----------|----------|---------|---------|
| 1. Đặt 09:00-11:00 (120 phút) | Thành công | Thành công (201) | ✅ PASS |
| 1b. Đặt 09:00-11:01 (121 phút) | Từ chối | Từ chối (400) | ✅ PASS |
| 2. Đặt 09:00-09:15 (15 phút) | Thành công | Conflict (409) | ⚠️ PARTIAL (không test được do conflict) |
| 2b. Đặt 09:00-09:14 (14 phút) | Từ chối | Từ chối (400) | ✅ PASS |
| 3. Đổi giờ thành 08:00-12:00 (240 phút) | Từ chối, lịch cũ giữ | Thành công (200) | ❌ FAIL |

### Vấn đề phát hiện
**Bug nghiêm trọng:** Endpoint reschedule không gọi `checkDuration()`, cho phép đổi giờ vượt quá giới hạn.

---

## Bước 2: Sửa spec theo tin nhắn mới

### Tin nhắn từ chị Linh (docs/change-request.md)
> "Phòng Mai hay dùng cho đào tạo, cho đặt tối đa 4 tiếng. Hai phòng kia vẫn 2 tiếng. Mấy lịch đã đặt rồi thì thôi, đừng đụng vào."

### Spec mới (docs/specs/duration-limit.md)
- Phòng Mai: tối đa 4 giờ (240 phút)
- Phòng Sen, Phòng Trúc: tối đa 2 giờ (120 phút)
- Tất cả phòng: tối thiểu 15 phút
- Grandfather clause: các lịch đã đặt trước đây vẫn được giữ nguyên

### Tiêu chí nghiệm thu mới
1. Đặt Phòng Mai 09:00-13:00 (4 giờ) → thành công
2. Đặt Phòng Sen 09:00-11:00 (2 giờ) → thành công
3. Đặt bất kỳ phòng 15 phút → thành công
4. Đổi giờ Phòng Sen thành 4 giờ → từ chối, lịch cũ giữ
5. Đổi giờ Phòng Mai thành 4 giờ → thành công
6. Các lịch đã đặt trước đây → vẫn giữ nguyên

---

## Bước 3: Lập lại plan

### Plan mới (docs/plans/duration-limit.md)
| Task | File sẽ sửa | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 1 | server/duration.js | hàm kiểm nhận roomId, trả về giới hạn theo phòng | gọi với roomId 1,2 (120 phút) và roomId 3 (240 phút) |
| 2 | server/index.js - POST | đặt mới truyền roomId vào checkDuration | đặt Phòng Mai 4 giờ thành công, Phòng Sen 4 giờ từ chối |
| 3 | server/index.js - PATCH | đổi giờ kiểm thời lượng (SỬA BUG) | đổi Phòng Sen 4 giờ từ chối, lịch cũ giữ |
| 4 | không sửa | build sạch | `npm run build` |

---

## Bước 4: Sửa code

### Thay đổi 1: server/duration.js
- Thêm `ROOM_LIMITS` object với giới hạn theo phòng
- Đổi signature `checkDuration(startTime, endTime)` → `checkDuration(roomId, startTime, endTime)`
- Error message hiển thị giới hạn theo phòng (2 giờ hoặc 4 giờ)

### Thay đổi 2: server/index.js - POST /api/bookings
- Đổi `checkDuration(startTime, endTime)` → `checkDuration(roomId, startTime, endTime)`

### Thay đổi 3: server/index.js - PATCH /api/bookings/:id/reschedule
- Thêm check duration sau khi lấy existing booking
- Đổi `checkDuration(existing.room_id, startTime, endTime)`
- **Sửa bug:** trước đây không check duration khi reschedule

---

## Bước 5: Test theo spec mới

### Kết quả test đầy đủ
| Tiêu chí | Phòng | Thao tác | Thời lượng | Mong đợi | Thực tế | Kết quả |
|----------|-------|----------|-----------|----------|---------|---------|
| 1 | Phòng Mai | đặt mới | 4 giờ (09:00-13:00) | thành công | 201 | ✅ PASS |
| 1b | Phòng Mai | đặt mới | 4 giờ 1 phút (09:00-13:01) | từ chối | 400 | ✅ PASS |
| 2 | Phòng Sen | đặt mới | 2 giờ (09:00-11:00) | thành công | 201 | ✅ PASS |
| 2b | Phòng Sen | đặt mới | 2 giờ 1 phút (09:00-11:01) | từ chối | 400 | ✅ PASS |
| 3 | Bất kỳ | đặt mới | 15 phút (09:00-09:15) | thành công | 201 | ✅ PASS |
| 3b | Bất kỳ | đặt mới | 14 phút (09:00-09:14) | từ chối | 400 | ✅ PASS |
| 4 | Phòng Sen | đổi giờ | 4 giờ (08:00-12:00) | từ chối, lịch cũ còn | 400, lịch còn | ✅ PASS |
| 5 | Phòng Mai | đổi giờ | 4 giờ (08:00-12:00) | thành công | 200 | ✅ PASS |
| 6 | Existing | - | - | giữ nguyên | giữ nguyên | ✅ PASS |

### Test cases theo yêu cầu bài toán
| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy |
|-------|----------|-----------|-----------|------|
| Phòng Mai | đặt mới | 4 giờ | thành công | thành công ✅ |
| Phòng Sen | đổi giờ | 2 giờ 1 phút | từ chối, lịch cũ còn | từ chối, lịch cũ còn ✅ |

---

## Tổng kết

### Bug đã sửa
1. **Reschedule không kiểm tra duration:** Endpoint `PATCH /api/bookings/:id/reschedule` không gọi `checkDuration()`, cho phép đổi giờ vượt quá giới hạn.

### Tính năng mới
1. **Giới hạn theo phòng:** Phòng Mai tối đa 4 giờ, các phòng khác tối đa 2 giờ.
2. **Grandfather clause:** Các lịch đã đặt trước đây không bị ảnh hưởng bởi giới hạn mới.

### Files thay đổi
- `server/duration.js`: Thêm logic giới hạn theo phòng
- `server/index.js`: Cập nhật gọi checkDuration với roomId, thêm check cho reschedule
- `docs/specs/duration-limit.md`: Cập nhật spec mới
- `docs/plans/duration-limit.md`: Cập nhật plan mới

### Files test (để kiểm chứng)
- `test-old-spec.js`: Test theo spec cũ (phát hiện bug)
- `test-new-spec.js`: Test theo spec mới (tất cả pass)
- `test-user-cases.js`: Test theo yêu cầu bài toán (tất cả pass)
