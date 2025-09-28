import React, { useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChartComponent = () => {
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'SellerProduct'));

        // Count occurrences of each category
        const categoryCounts = {};
        querySnapshot.forEach(doc => {
          const data = doc.data();
          const category = data.category;
          if (category) {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
          }
        });

        const labels = Object.keys(categoryCounts);
        const counts = Object.values(categoryCounts);
        const total = counts.reduce((a, b) => a + b, 0);

        setChartData({
          labels,
          datasets: [
            {
              data: counts,
              backgroundColor: [
                '#1c1c1c', '#8db600', '#f0f0f0', '#e1c542', '#777777', '#ff6f61', '#6a0dad',
              ],
              borderColor: '#070a11',
              borderWidth: 1,
            }
          ],
          percentages: counts.map(count => ((count / total) * 100).toFixed(1)) // Added percentages
        });
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const options = {
    cutout: '60%',
    plugins: {
      legend: {
        labels: {
          color: 'white',
          font: {
            size: 14,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const dataset = context.dataset;
            const index = context.dataIndex;
            const value = dataset.data[index];
            const percentage = chartData.percentages ? chartData.percentages[index] : 0;
            return `${context.label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
  };

  return (
    <div style={{ backgroundColor: '#070a11', padding: '20px', borderRadius: '12px', height: '380px' }}>
      <h6 style={{ color: 'white', marginBottom: '10px' }}>Top Categories</h6>
      <Pie data={chartData} options={options} />
    </div>
  );
};

export default PieChartComponent;
