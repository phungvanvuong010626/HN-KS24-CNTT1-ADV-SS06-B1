import {useEffect, useState} from 'react';
import {formatDate} from './utils/date.js';

export default function RoomsPage({onBookRoom}) {
  const [selectedDate, setSelectedDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [roomsRes, bookingsRes] = await Promise.all([
          fetch('/api/rooms'),
          fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}&status=booked`),
        ]);
        const [roomsData, bookingsData] = await Promise.all([roomsRes.json(), bookingsRes.json()]);
        if (!roomsRes.ok) {
          throw new Error(roomsData.error || 'Không tải được danh sách phòng');
        }
        if (!bookingsRes.ok) {
          throw new Error(bookingsData.error || 'Không tải được lịch đặt phòng');
        }
        if (!cancelled) {
          setRooms(roomsData);
          setBookings(bookingsData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Không thể kết nối máy chủ');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <label className="date-pill" title="Chọn ngày xem lịch phòng">
          <span>Ngày: {formatDate(selectedDate)}</span>
          <input
            type="date"
            aria-label="Ngày"
            className="date-pill-input"
            value={selectedDate}
            onChange={(event) => {
              if (event.target.value) {
                setSelectedDate(event.target.value);
              }
            }}
            onClick={(event) => {
              event.currentTarget.showPicker?.();
            }}
          />
        </label>
      </div>

      {error && <p className="feedback feedback-error">{error}</p>}
      {loading && <p className="empty-state">Đang tải danh sách phòng...</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => booking.room_id === room.id);
            return (
              <article key={room.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>
                  {roomBookings.length > 0 ? (
                    <ul className="slot-list">
                      {roomBookings.map((booking) => (
                        <li key={booking.id} className="slot-item">
                          {booking.start_time}–{booking.end_time} đã đặt
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="card-meta">Còn trống cả ngày</p>
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, selectedDate)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
