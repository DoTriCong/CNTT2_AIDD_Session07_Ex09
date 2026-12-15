# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng.

## Phạm vi
- Làm: mỗi lịch dài từ 15 phút đến giới hạn theo phòng, áp dụng khi **đặt mới** và khi **đổi giờ**.
- Không làm: hạn mức theo người; sửa các lịch đã đặt trước đây (grandfather clause).

## Hành vi
Lịch quá ngắn hoặc quá dài thì không lưu, hiện lời báo nói rõ giới hạn.
- Phòng Mai: tối đa 4 giờ (240 phút)
- Phòng Sen, Phòng Trúc: tối đa 2 giờ (120 phút)

## Tiêu chí nghiệm thu
1. Đặt Phòng Mai 09:00-13:00 (4 giờ) thì thành công; đặt 09:00-13:01 thì bị từ chối.
2. Đặt Phòng Sen 09:00-11:00 (2 giờ) thì thành công; đặt 09:00-11:01 thì bị từ chối.
3. Đặt bất kỳ phòng 09:00-09:15 (15 phút) thì thành công; đặt 09:00-09:14 thì bị từ chối.
4. Đổi giờ lịch Phòng Sen thành 08:00-12:00 thì bị từ chối, lịch cũ giữ nguyên.
5. Đổi giờ lịch Phòng Mai thành 08:00-12:00 (4 giờ) thì thành công.
6. Các lịch đã đặt trước đây (dù dài hơn giới hạn mới) vẫn được giữ nguyên, không bị sửa.
