import React, { useEffect, useState } from 'react';
import { Users, Store, HeartHandshake } from 'lucide-react';
import { db } from '../firebase/firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';

const cardStyle = {
  backgroundColor: '#070a11',
  color: '#fff',
  padding: '19px ',
  fontSize: '0.9rem',
  boxShadow: '0 0 10px rgba(0,0,0,0.3)',
  borderRadius: '12px',
  height: '120px',
};

const DashboardCounts = () => {
  const [counts, setCounts] = useState({ ngos: 0, sellers: 0, users: 0 });
  const [animated, setAnimated] = useState({ ngos: 0, sellers: 0, users: 0 });

  useEffect(() => {
    const fetchCounts = async () => {
      const ngosSnap = await getDocs(collection(db, 'ngos'));
      const sellersSnap = await getDocs(collection(db, 'sellers'));
      const usersSnap = await getDocs(collection(db, 'user_profiles'));

      setCounts({
        ngos: ngosSnap.size,
        sellers: sellersSnap.size,
        users: usersSnap.size,
      });
    };

    fetchCounts();
  }, []);

  useEffect(() => {
    const animate = (key, value) => {
      let start = 0;
      const steps = 30;
      const increment = value / steps;

      const interval = setInterval(() => {
        start += increment;
        if (start >= value) {
          start = value;
          clearInterval(interval);
        }
        setAnimated(prev => ({ ...prev, [key]: Math.floor(start) }));
      }, 30);
    };

    animate('ngos', counts.ngos);
    animate('sellers', counts.sellers);
    animate('users', counts.users);
  }, [counts]);

  const cardData = [
    {
      title: 'Registered NGOs',
      icon: <HeartHandshake />,
      count: animated.ngos,
      color: 'text-white',
    },
    {
      title: 'Active Sellers',
      icon: <Store />,
      count: animated.sellers,
      color: 'text-white',
    },
    {
      title: 'Total Users',
      icon: <Users />,
      count: animated.users,
      color: 'text-white',
    },
  ];

  return (
    <div className="row g-3">
      {cardData.map((card, idx) => (
        <div className="col-md-4" key={idx}>
          <div style={cardStyle} className="position-relative overflow-hidden d-flex align-items-center justify-content-between">
            {/* Neon Economy Line */}
            <div className="economy-line"></div>

            {/* Info Section */}
            <div className="flex-grow-1 me-2">
              <div className={`${card.color} d-flex align-items-center gap-2`} style={{ fontWeight: 'bold' }}>
                {card.icon}
                {card.title}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginTop: '10px' }}>
                {card.count}
              </div>
            </div>

            {/* Circular Progress */}
            <div className="circular-progress" style={{ width: '60px', height: '60px' }}>
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path
                  className="circle-bg"
                  d="M18 2.0845
                     a 15.9155 15.9155 0 0 1 0 31.831
                     a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#333"
                  strokeWidth="3"
                />
                <path
                  className="circle"
                  strokeDasharray="20, 100"
                  d="M18 2.0845
                     a 15.9155 15.9155 0 0 1 0 31.831
                     a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#8db600"
                  strokeWidth="3"
                />
              </svg>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardCounts;
