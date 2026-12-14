import {useCallback, useEffect, useState} from 'react';
import {formatDate} from './utils/date.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/bookings?owner=Nam');
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không tải được lịch của tôi');
      }
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Không thể kết nối máy chủ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const confirmCancel = async () => {
    if (!confirmTarget) return;
    setCancelling(true);
    setError('');
    try {
      const response = await fetch(`/api/bookings/${confirmTarget.id}/cancel`, {method: 'PATCH'});
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể hủy lịch');
      }
      setConfirmTarget(null);
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Không thể kết nối máy chủ');
      setConfirmTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {error && <p className="feedback feedback-error">{error}</p>}
      {loading && <p className="empty-state">Đang tải lịch đặt phòng...</p>}

      {!loading && bookings.length === 0 && !error && (
        <p className="empty-state">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isBooked = booking.status === 'booked';
            return (
              <article key={booking.id} className="card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.room_name}</p>
                  <p className="card-meta">
                    {formatDate(booking.date)} · {booking.start_time}–{booking.end_time}
                  </p>
                  <div className="badge-row">
                    <span className={`status-badge ${isBooked ? 'status-booked' : 'status-cancelled'}`}>
                      {isBooked ? 'Đã đặt' : 'Đã hủy'}
                    </span>
                  </div>
                </div>
                {isBooked && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setConfirmTarget(booking)}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {confirmTarget && (
        <div className="modal-backdrop" role="presentation" onClick={() => !cancelling && setConfirmTarget(null)}>
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-text">
              Bạn có chắc chắn muốn hủy lịch "{confirmTarget.title}" tại {confirmTarget.room_name} vào{' '}
              {formatDate(confirmTarget.date)} ({confirmTarget.start_time}–{confirmTarget.end_time}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-neutral"
                disabled={cancelling}
                onClick={() => setConfirmTarget(null)}
              >
                Không
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancelling}
                onClick={confirmCancel}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
