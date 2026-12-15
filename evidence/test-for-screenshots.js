import http from 'http';

const testBooking = (data) => {
  return new Promise((resolve) => {
    const postData = JSON.stringify(data);
    const options = {
      hostname: 'localhost',
      port: 5191,
      path: '/api/bookings',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', (err) => resolve({ error: err.message }));
    req.write(postData);
    req.end();
  });
};

const testReschedule = (id, data) => {
  return new Promise((resolve) => {
    const postData = JSON.stringify(data);
    const options = {
      hostname: 'localhost',
      port: 5191,
      path: `/api/bookings/${id}/reschedule`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', (err) => resolve({ error: err.message }));
    req.write(postData);
    req.end();
  });
};

const getBookings = (owner) => {
  return new Promise((resolve) => {
    http.get(`http://localhost:5191/api/bookings?owner=${owner}`, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(JSON.parse(body)));
    });
  });
};

console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('║         TEST CASES CHO ẢNH CHỤP MÀN HÌNH                    ║');
console.log('╚══════════════════════════════════════════════════════════════╝\n');

// Test 1: Phòng Mai đặt mới 4 giờ
console.log('═══════════════════════════════════════════════════════════════');
console.log('TEST 1: Phòng Mai - Đặt mới - 4 giờ (09:00-13:00)');
console.log('═══════════════════════════════════════════════════════════════');
console.log('Phải thấy: thành công (201)\n');
const test1 = await testBooking({
  roomId: 3, owner: 'ScreenshotTest', title: 'Phòng Mai 4h', date: '2026-12-30', startTime: '09:00', endTime: '13:00'
});
console.log('Kết quả:', JSON.stringify(test1, null, 2));
console.log('✅ PASS' + (test1.status === 201 ? '' : ' ❌ FAIL') + '\n');

// Test 2: Phòng Sen đổi giờ 2 giờ 1 phút
console.log('═══════════════════════════════════════════════════════════════');
console.log('TEST 2: Phòng Sen - Đổi giờ - 2 giờ 1 phút (09:00-11:01)');
console.log('═══════════════════════════════════════════════════════════════');
console.log('Phải thấy: từ chối (400), lịch cũ còn\n');

// Create booking first
const createForReschedule = await testBooking({
  roomId: 1, owner: 'ScreenshotTest', title: 'For reschedule', date: '2026-12-31', startTime: '09:00', endTime: '10:00'
});
console.log('Bước 1: Tạo lịch ban đầu');
console.log('Kết quả:', JSON.stringify(createForReschedule, null, 2));

if (createForReschedule.status === 201) {
  const bookings = await getBookings('ScreenshotTest');
  const bookingId = bookings[bookings.length - 1].id;
  console.log('Booking ID:', bookingId);
  console.log('Lịch ban đầu:', JSON.stringify(bookings[bookings.length - 1], null, 2));
  
  console.log('\nBước 2: Đổi giờ thành 2 giờ 1 phút');
  const test2 = await testReschedule(bookingId, { startTime: '09:00', endTime: '11:01' });
  console.log('Kết quả đổi giờ:', JSON.stringify(test2, null, 2));
  console.log('✅ PASS' + (test2.status === 400 ? '' : ' ❌ FAIL'));
  
  const bookingsAfter = await getBookings('ScreenshotTest');
  const stillExists = bookingsAfter.some(b => b.id === bookingId);
  console.log('\nBước 3: Kiểm tra lịch cũ');
  console.log('Lịch cũ còn tồn tại:', stillExists);
  console.log('✅ PASS' + (stillExists ? '' : ' ❌ FAIL'));
}

console.log('\n═══════════════════════════════════════════════════════════════');
console.log('HOÀN THÀNH TEST - CHỤP ẢNH MÀN HÌNH NÀY');
console.log('═══════════════════════════════════════════════════════════════');
