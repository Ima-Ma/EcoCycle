import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

const UserTableSection = () => {
  const [usersData, setUsersData] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allUsers = [];

        const usersSnapshot = await getDocs(collection(db, 'users'));
        usersSnapshot.forEach(doc => {
          allUsers.push({
            id: doc.id,
            name: doc.data().UserName,
            email: doc.data().Email,
            role: 'User',
          });
        });

        const workersSnapshot = await getDocs(collection(db, 'workers'));
        workersSnapshot.forEach(doc => {
          allUsers.push({
            id: doc.id,
            name: doc.data().WorkerName,
            email: doc.data().email,
            role: 'Worker',
          });
        });

        const ngosSnapshot = await getDocs(collection(db, 'ngos'));
        ngosSnapshot.forEach(doc => {
          allUsers.push({
            id: doc.id,
            name: doc.data().ngoname,
            email: doc.data().email,
            role: 'NGO',
          });
        });

        const sellersSnapshot = await getDocs(collection(db, 'sellers'));
        sellersSnapshot.forEach(doc => {
          allUsers.push({
            id: doc.id,
            name: doc.data().sellerName,
            email: doc.data().email,
            role: 'Seller',
          });
        });

        setUsersData(allUsers);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredUsers = usersData.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div style={cardStyle}>
      {/* Scrollbar CSS */}
      <style>
        {`
          .custom-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scroll::-webkit-scrollbar-track {
            background: #111;
          }
          .custom-scroll::-webkit-scrollbar-thumb {
            background-color: #555;
            border-radius: 10px;
          }
          .custom-scroll {
            scrollbar-width: thin;
            scrollbar-color: #555 #111;
          }
        `}
      </style>

      <h5 style={headerStyle}>Users & Roles</h5>

      {/* Search & Filter */}
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
        <input
          type="text"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={selectStyle}
        >
          <option value="All" style={optionStyle}>All Roles</option>
          <option value="User" style={optionStyle}>User</option>
          <option value="Worker" style={optionStyle}>Worker</option>
          <option value="NGO" style={optionStyle}>NGO</option>
          <option value="Seller" style={optionStyle}>Seller</option>
        </select>
      </div>

      {/* Table */}
      <div className="custom-scroll" style={tableWrapper}>
        {loading ? (
          <p style={{ color: '#fff' }}>Loading...</p>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Role</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map(user => (
                  <tr key={user.id} style={rowStyle}>
                    <td style={tdStyle}>{user.name}</td>
                    <td style={tdStyle}>{user.email}</td>
                    <td style={tdStyle}>{user.role}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '12px', color: '#aaa' }}>
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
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
  marginTop:"200px",
  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
  maxHeight: '500px',
};

const tableWrapper = {
  maxHeight: '200px',
  overflowY: 'auto',
};

const headerStyle = {
  marginBottom: '16px',
  fontWeight: '600',
  fontSize: '1.1rem',
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
};

const thStyle = {
  padding: '10px',
  textAlign: 'left',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  fontWeight: '600',
  fontSize: '0.9rem',
};

const tdStyle = {
  padding: '10px',
  fontSize: '0.9rem',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
};

const rowStyle = {
  transition: 'background 0.3s',
};

const inputStyle = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#fff',
  border: '1px solid rgba(255,255,255,0.2)',
  fontSize: '0.85rem',
  minWidth: '180px',
  padding: '6px 10px',
  borderRadius: '8px',
};

const selectStyle = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#fff',
  border: '1px solid rgba(255,255,255,0.2)',
  fontSize: '0.85rem',
  minWidth: '180px',
  padding: '6px 10px',
  borderRadius: '8px',
};

const optionStyle = {
  backgroundColor: '#070a11',
  color: '#fff',
};

export default UserTableSection;
