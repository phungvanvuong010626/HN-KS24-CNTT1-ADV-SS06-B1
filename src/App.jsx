import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';

const HASH_TO_TAB = {
  '#dat-phong': 'booking',
  '#phong-hop': 'rooms',
  '#lich-cua-toi': 'my-bookings',
};

const TAB_TO_HASH = {
  booking: '#dat-phong',
  rooms: '#phong-hop',
  'my-bookings': '#lich-cua-toi',
};

function getTabFromHash() {
  return HASH_TO_TAB[window.location.hash] || 'booking';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash);
  const [prefill, setPrefill] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (tab, nextPrefill = null) => {
    setPrefill(nextPrefill);
    setActiveTab(tab);
    const nextHash = TAB_TO_HASH[tab];
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  const handleBookRoom = (roomId, date) => {
    navigateTo('booking', {roomId, date});
  };

  const navItems = [
    {id: 'booking', label: 'Đặt phòng'},
    {id: 'rooms', label: 'Phòng họp'},
    {id: 'my-bookings', label: 'Lịch của tôi'},
  ];

  return (
    <div className="app-shell">
      <header className="top-nav-wrapper">
        <div className="container top-nav">
          <span className="brand-title">Đặt phòng họp</span>
          <nav className="nav-links" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => navigateTo(item.id, null)}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="container main-content">
        {activeTab === 'booking' && (
          <section className="page-section">
            <h1 className="page-title">Đặt phòng</h1>
            <div className="form-card">
              <BookingForm
                initialRoomId={prefill?.roomId}
                initialDate={prefill?.date}
              />
            </div>
          </section>
        )}

        {activeTab === 'rooms' && <RoomsPage onBookRoom={handleBookRoom} />}

        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
