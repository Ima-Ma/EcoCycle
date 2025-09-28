import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';
import { FaBell } from 'react-icons/fa';
import { collection, query, where, onSnapshot, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

// const productColors = [
//   { name: 'Paper', color: '#1c1c1c' },
//   { name: 'Plastic', color: '#8db600' },
//   { name: 'Wood', color: '#f0f0f0' },
//   { name: 'Rubber', color: '#777777' }
// ];

const BarChartComponent = () => {
  const [workerUnread, setWorkerUnread] = useState(0);
  const [sellerUnread, setSellerUnread] = useState(0);
  const [newProducts, setNewProducts] = useState(0);

  const [productCounts, setProductCounts] = useState({});
  const [wasteCounts, setWasteCounts] = useState({});

  const navigate = useNavigate();

  // Worker unread listener
  useEffect(() => {
    const chatId = 'worker_1_admin_1';
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, where('status', '==', 'sent'), where('sender', '==', 'worker'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setWorkerUnread(snapshot.docs.length);
    });
    return () => unsubscribe();
  }, []);

  // Seller unread listener
  useEffect(() => {
    const chatId = 'seller_1_admin_1';
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, where('status', '==', 'sent'), where('sender', '==', 'seller'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSellerUnread(snapshot.docs.length);
    });
    return () => unsubscribe();
  }, []);

  // New Products listener
  useEffect(() => {
    const productsRef = collection(db, 'SellerProduct');
    const q = query(productsRef, where('status', '==', 'new'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNewProducts(snapshot.docs.length);
    });
    return () => unsubscribe();
  }, []);

  // Fetch SellerProduct counts
  useEffect(() => {
    const productsRef = collection(db, 'SellerProduct');
    const unsubscribe = onSnapshot(productsRef, (snapshot) => {
      const counts = {};
      snapshot.docs.forEach((doc) => {
        const { category } = doc.data();
        if (category) {
          counts[category] = (counts[category] || 0) + 1;
        }
      });
      setProductCounts(counts);
    });

    return () => unsubscribe();
  }, []);

  // Fetch WasteReq quantities
  useEffect(() => {
    const wasteRef = collection(db, 'WasteReq');
    const unsubscribe = onSnapshot(wasteRef, (snapshot) => {
      const counts = {};
      snapshot.docs.forEach((doc) => {
        const { category, quantity } = doc.data();
        if (category && quantity) {
          counts[category] = (counts[category] || 0) + quantity;
        }
      });
      setWasteCounts(counts);
    });

    return () => unsubscribe();
  }, []);

  // Handle new products click
  const handleNewProductsClick = async () => {
    try {
      const productsRef = collection(db, 'SellerProduct');
      const q = query(productsRef, where('status', '==', 'new'));
      const snapshot = await getDocs(q);

      const updates = snapshot.docs.map((docSnap) =>
        updateDoc(docSnap.ref, { status: 'seen' })
      );
      await Promise.all(updates);

      navigate('/seller-product');
    } catch (error) {
      console.error('Error updating product status:', error);
    }
  };

  // Build chart data
  const allCategories = Array.from(
    new Set([...Object.keys(productCounts), ...Object.keys(wasteCounts)])
  );

  const data = {
    labels: allCategories,
    datasets: [
      {
        label: 'Products',
        data: allCategories.map((cat) => productCounts[cat] || 0),
        backgroundColor: '#f0f0f0'
      },
      {
        label: 'WasteReq',
        data: allCategories.map((cat) => wasteCounts[cat] || 0),
        backgroundColor: '#8db600'
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: 'white',
          font: { size: 10 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: 'white', font: { size: 10 } },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      y: {
        ticks: { color: 'white', font: { size: 10 } },
        grid: { color: 'rgba(255,255,255,0.05)' }
      }
    }
  };

  const ChatCard = ({ title, unread, color, onClick, disabled }) => (
    <div
      onClick={!disabled ? onClick : null}
      style={{
        backgroundColor: disabled ? '#333' : '#070a11',
        padding: '15px 20px',
        borderRadius: '12px',
        color: disabled ? 'gray' : 'white',
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: disabled ? 'not-allowed' : 'pointer',
        position: 'relative',
        opacity: disabled ? 0.6 : 1,
        flex: 1,
        margin: '5px'
      }}
    >
      <h5 style={{ margin: 0, fontSize: '16px' }}>{title}</h5>
      <div style={{ position: 'relative' }}>
        <FaBell size={20} color={disabled ? 'gray' : color} />
        {unread > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              background: 'red',
              color: 'white',
              borderRadius: '50%',
              padding: '3px 6px',
              fontSize: '11px',
              fontWeight: 'bold'
            }}
          >
            {unread}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <>
     {/* Notifications row */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <ChatCard
          title="Worker Chat"
          unread={workerUnread}
          color="#8db600"
          onClick={() => navigate('/admin-chat?userType=worker')}
        />

        <ChatCard
          title="Seller Chat"
          unread={sellerUnread}
          color="#8db600"
          onClick={() => navigate('/admin-chat?userType=seller')}
        />

        <ChatCard
          title="New Products"
          unread={newProducts}
          color="#8db600"
          onClick={handleNewProductsClick}
          disabled={newProducts === 0}
        />
      </div>
      {/* Chart on top */}
      <div
        style={{
          backgroundColor: '#070a11',
          padding: '20px',
          borderRadius: '12px',
          color: 'white',
          height:"320px",
          marginBottom: '20px'
        }}
      >
        <Bar data={data} options={options} />
      </div>

     
    </>
  );
};

export default BarChartComponent;
