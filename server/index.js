import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJson = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  return JSON.parse(raw || '{}');
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms ORDER BY id ASC').all());
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const conditions = [];
    const params = [];
    const date = url.searchParams.get('date');
    const owner = url.searchParams.get('owner');
    const status = url.searchParams.get('status');

    if (date) {
      conditions.push('b.date = ?');
      params.push(date);
    }
    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (status) {
      conditions.push('b.status = ?');
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${whereClause}
         ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all(...params);
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJson(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }

    const {roomId, owner, title, date, startTime, endTime} = payload;
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    const cleanOwner = typeof owner === 'string' ? owner.trim() : '';
    const numericRoomId = Number(roomId);

    if (!Number.isInteger(numericRoomId) || numericRoomId <= 0 || !cleanOwner || !cleanTitle || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(numericRoomId);
    if (!room) {
      return send(response, 404, {error: 'Không tìm thấy phòng họp'});
    }

    const clash = db
      .prepare(
        "SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?",
      )
      .get(numericRoomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare(
        "INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')",
      )
      .run(numericRoomId, cleanOwner, cleanTitle, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const booking = db.prepare('SELECT id, owner, status FROM bookings WHERE id = ?').get(bookingId);
    if (!booking) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    }
    if (booking.owner !== 'Nam') {
      return send(response, 403, {error: 'Bạn không có quyền hủy lịch này'});
    }
    if (booking.status === 'cancelled') {
      return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    return send(response, 200, {ok: true, id: bookingId, status: 'cancelled'});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
