import {useEffect, useState} from 'react';

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(initialRoomId ? {roomId: String(initialRoomId)} : {}),
    ...(initialDate ? {date: initialDate} : {}),
  }));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => {
        setMessage('Không tải được danh sách phòng');
        setIsError(true);
      });
  }, []);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      ...(initialRoomId ? {roomId: String(initialRoomId)} : {}),
      ...(initialDate ? {date: initialDate} : {}),
    }));
  }, [initialRoomId, initialDate]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.ok) {
        setMessage('Đã đặt phòng');
        setIsError(false);
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setMessage(result.error || 'Đặt phòng thất bại');
        setIsError(true);
      }
    } catch {
      setMessage('Không thể kết nối máy chủ');
      setIsError(true);
    }
  };

  return (
    <form className="booking-form" onSubmit={submit}>
      <label className="form-field">
        <span>Phòng</span>
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span>Nội dung</span>
        <input placeholder="Nhập nội dung cuộc họp" {...field('title')} />
      </label>
      <label className="form-field">
        <span>Ngày</span>
        <input type="date" {...field('date')} />
      </label>
      <div className="form-row">
        <label className="form-field">
          <span>Từ</span>
          <input type="time" {...field('startTime')} />
        </label>
        <label className="form-field">
          <span>Đến</span>
          <input type="time" {...field('endTime')} />
        </label>
      </div>
      <button className="btn-primary" type="submit">
        Đặt phòng
      </button>
      {message && (
        <p className={`feedback ${isError ? 'feedback-error' : 'feedback-success'}`}>{message}</p>
      )}
    </form>
  );
}
