import { useState, useEffect } from 'react';
import './index.css';

// Initial Room Data setup based on requirements
const initialRooms = Array.from({ length: 15 }, (_, i) => {
  const roomNumber = i + 1;
  const isVIP = roomNumber >= 14;
  let status = 'AVAILABLE';
  let opdId = null;

  // Mock specific states to match the requested design
  if (roomNumber === 8) {
    status = 'OCCUPIED';
    opdId = 'OPD-20260020303';
  }
  if (roomNumber === 15) {
    status = 'OCCUPIED';
    opdId = 'OPD-20260020444';
  }

  return { id: roomNumber, roomNumber, isVIP, status, opdId };
});

export default function App() {
  const [rooms, setRooms] = useState(initialRooms);
  const [theme, setTheme] = useState('dark');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleRoomClick = (room) => {
    if (room.status === 'OCCUPIED') {
      setSelectedRoom(room);
    }
  };

  const closeBottomSheet = () => {
    setSelectedRoom(null);
    setUpdateSuccess(false);
    setIsUpdating(false);
  };

  const markAvailable = () => {
    if (!selectedRoom) return;
    setIsUpdating(true);
    
    // Simulate network delay
    setTimeout(() => {
      setRooms(prev => prev.map(r => 
        r.id === selectedRoom.id 
          ? { ...r, status: 'AVAILABLE', opdId: null } 
          : r
      ));
      setIsUpdating(false);
      setUpdateSuccess(true);
      
      // Close sheet after success
      setTimeout(() => {
        closeBottomSheet();
      }, 1000);
    }, 1500);
  };

  // Stats
  const availableCount = rooms.filter(r => r.status === 'AVAILABLE').length;
  const occupiedCount = rooms.filter(r => r.status === 'OCCUPIED').length;
  const vipCount = rooms.filter(r => r.isVIP).length;
  const totalCount = rooms.length;
  
  const allAvailable = availableCount === totalCount;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand">
          <h1>Stavya</h1>
          <span>OPD Controller</span>
        </div>
        <div className="header-actions">
          <div className="live-indicator">
            <div className="live-dot"></div>
            Live
          </div>
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
            {theme === 'light' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
            )}
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="summary-container">
        <div className="summary-card glass-panel c-available">
          <span className="value">{availableCount}</span>
          <span className="label">Available</span>
        </div>
        <div className="summary-card glass-panel c-occupied">
          <span className="value">{occupiedCount}</span>
          <span className="label">Occupied</span>
        </div>
        <div className="summary-card glass-panel c-vip">
          <span className="value">{vipCount}</span>
          <span className="label">VIP Rooms</span>
        </div>
        <div className="summary-card glass-panel c-total">
          <span className="value">{totalCount}</span>
          <span className="label">Total Rooms</span>
        </div>
      </section>

      {/* Main Room Grid */}
      <h2 className="room-grid-header">Rooms Overview</h2>
      
      {allAvailable ? (
        <div className="empty-state">
          <div className="empty-illustration">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <h3>All OPD Rooms Available</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Waiting for new patients.</p>
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map((room, index) => (
            <div 
              key={room.id} 
              className={`room-card ${room.status.toLowerCase()} ${room.isVIP ? 'vip' : ''} ${room.status === 'OCCUPIED' ? 'pulse-anim' : ''}`}
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => handleRoomClick(room)}
            >
              <div className="room-header">
                <span className="room-number">ROOM {room.roomNumber}</span>
                <div className="room-badges">
                  {room.isVIP && <span className="badge vip">VIP</span>}
                  <span className="badge status">{room.status}</span>
                </div>
              </div>
              {room.status === 'OCCUPIED' && (
                <div className="room-details">
                  <span className="opd-id">{room.opdId}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Bottom Sheet Modal */}
      {selectedRoom && (
        <div className="sheet-overlay" onClick={closeBottomSheet}>
          <div className="sheet-content" onClick={e => e.stopPropagation()}>
            <div className="sheet-drag-handle"></div>
            <div className="sheet-room-info">
              <h2>ROOM {selectedRoom.roomNumber} {selectedRoom.isVIP ? '(VIP)' : ''}</h2>
              <div className="opd-id">{selectedRoom.opdId}</div>
              <p>Patient has left the consultation room?</p>
            </div>
            
            <div className="sheet-actions">
              {updateSuccess ? (
                <button className="btn btn-primary" style={{ background: 'var(--color-available)' }} disabled>
                  ✓ Room Available
                </button>
              ) : (
                <button className="btn btn-primary" onClick={markAvailable} disabled={isUpdating}>
                  {isUpdating ? (
                    <div className="updating-state">
                      <div className="spinner"></div>
                      Updating...
                    </div>
                  ) : (
                    'Mark Available'
                  )}
                </button>
              )}
              {!isUpdating && !updateSuccess && (
                <button className="btn btn-secondary" onClick={closeBottomSheet}>
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
