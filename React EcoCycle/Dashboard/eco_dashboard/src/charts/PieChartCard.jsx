import React, { useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels);

const PieChartCard = () => {
  const [counts, setCounts] = useState({ ngos: 0, sellers: 0, workers: 0 });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const ngoSnap = await getDocs(collection(db, 'ngos'));
        const sellerSnap = await getDocs(collection(db, 'sellers'));
        const workerSnap = await getDocs(collection(db, 'workers'));

        setCounts({
          ngos: ngoSnap.size,
          sellers: sellerSnap.size,
          workers: workerSnap.size
        });
      } catch (err) {
        console.error('Error fetching counts:', err);
      }
    };

    fetchCounts();
  }, []);

  const data = {
    labels: ['NGOs', 'Sellers', 'Workers'],
    datasets: [
      {
        data: [counts.ngos, counts.sellers, counts.workers],
        backgroundColor: [
          '#2e2e2e',   // Dimmer Matte Black
          '#7c9a00',   // Dim Apple Green
          '#c9ad3f'    // Dimmer Yellow
        ],
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 2,
        hoverOffset: 12,
        cutout: '45%'
      }
    ]
  };

  const options = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: 'white', font: { size: 13 } },
      },
      datalabels: {
        color: 'white',
        font: { weight: 'bold', size: 10 },
        formatter: (value, ctx) => {
          return `${ctx.chart.data.labels[ctx.dataIndex]}: ${value}`;
        },
      },
    },
    animation: { animateScale: true },
  };

  return (
    <div className="glass-pie-card mt-4 rounded">
      <div style={{ height: '220px' }}>
        <Pie data={data} options={options} />
      </div>
    </div>
  );
};

export default PieChartCard;
