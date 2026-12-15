export const MIN_MINUTES = 15;

const ROOM_LIMITS = {
  1: 120, // Phòng Sen: 2 giờ
  2: 120, // Phòng Trúc: 2 giờ
  3: 240, // Phòng Mai: 4 giờ
};

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function checkDuration(roomId, startTime, endTime) {
  const maxMinutes = ROOM_LIMITS[roomId] || 120;
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  if (length > maxMinutes) {
    const hours = Math.floor(maxMinutes / 60);
    return `Mỗi lịch dài tối đa ${hours} giờ`;
  }
  return null;
}
