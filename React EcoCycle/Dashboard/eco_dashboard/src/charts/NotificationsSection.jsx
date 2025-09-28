import React from 'react';
import { MessageCircle } from 'lucide-react';

const notifications = [
  {
    icon: <MessageCircle size={18} />,
    message: 'New seller registered: EcoCrafts',
    time: 'Just now',
  },
  {
    icon: <MessageCircle size={18} />,
    message: 'Message received from user John',
    time: '5 min ago',
  },
  {
    icon: <MessageCircle size={18} />,
    message: 'Transaction of PKR 4500 successful',
    time: '20 min ago',
  },
  {
    icon: <MessageCircle size={18} />,
    message: 'New NGO profile: GreenFuture',
    time: '1 hour ago',
  },
];

const NotificationsSection = () => {
  return (
    <div style={cardStyle}>
      <h5 style={headerStyle}> Latest Notifications</h5>
      <div style={listContainer}>
        {notifications.map((notif, index) => (
          <div key={index} style={notifItem}>
            <div style={iconStyle}>{notif.icon}</div>
            <div>
              <div style={messageStyle}>{notif.message}</div>
              <div style={timeStyle}>{notif.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// === Styles ===
const cardStyle = {
  background: 'rgba(255, 255, 255, 0.05)',
  backdropFilter: 'blur(12px)',
  borderRadius: '16px',
  padding: '16px',
  color: 'white',
  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
  maxHeight: '400px',
  overflowY: 'auto',
  marginTop: '200px', // ← Add this line
};


const headerStyle = {
  marginBottom: '12px',
  fontWeight: '600',
  fontSize: '1.1rem',
};

const listContainer = {
  display: 'flex',
  flexDirection: 'column',
  gap: '14px',
};

const notifItem = {
  display: 'flex',
  gap: '12px',
  alignItems: 'flex-start',
  padding: '8px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
};

const iconStyle = {
  marginTop: '3px',
  color: '#8db600',
};

const messageStyle = {
  fontSize: '0.95rem',
  fontWeight: '500',
};

const timeStyle = {
  fontSize: '0.75rem',
  color: '#aaa',
};

export default NotificationsSection;
