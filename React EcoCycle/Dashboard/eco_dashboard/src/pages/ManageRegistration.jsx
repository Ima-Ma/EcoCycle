import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

const ManageRegistration = () => {
  const [activeTab, setActiveTab] = useState('ngo');
  const [ngos, setNgos] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');

  const fetchData = async () => {
    setLoading(true);
    try {
      const ngoSnapshot = await getDocs(collection(db, 'ngos'));
      const workerSnapshot = await getDocs(collection(db, 'workers'));
      const sellerSnapshot = await getDocs(collection(db, 'sellers'));

      setNgos(ngoSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setWorkers(workerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setSellers(sellerSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      showAlert('Failed to fetch data!', 'danger');
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (msg, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 3000);
  };

  const changeStatus = async (collectionName, item) => {
    const newStatus = item.status === 'active' ? 'Requested' : 'active';
    if (window.confirm(`Are you sure you want to change status to "${newStatus}"?`)) {
      const docRef = doc(db, collectionName, item.id);
      await updateDoc(docRef, { status: newStatus, created_at: Timestamp.now() });
      showAlert(`Status changed to "${newStatus}"`, 'success');
      fetchData();
    }
  };

  const renderTable = (data, collectionName) => (
    <div style={{ overflowX: 'auto' }}>
      <table className="table table-dark table-striped table-bordered" style={{ width: '100%', textAlign: 'center', marginTop: '10px' }}>
        <thead>
          <tr>
            {collectionName === 'ngos' && <>
              <th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Status</th><th>Active At</th><th>Action</th>
            </>}
            {collectionName === 'workers' && <>
              <th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Availability</th><th>Status</th><th>Active At</th><th>Action</th>
            </>}
            {collectionName === 'sellers' && <>
              <th>Name</th><th>Brand</th><th>Email</th><th>Phone</th><th>Address</th><th>Status</th><th>Active At</th><th>Action</th>
            </>}
          </tr>
        </thead>
        <tbody>
          {data.length ? data.map(item => (
            <tr key={item.id}>
              {collectionName === 'ngos' && <>
                <td>{item.ngoname}</td>
                <td>{item.email}</td>
                <td>{item.phone}</td>
                <td>{item.address}</td>
                <td style={{ color: item.status === 'active' ? 'limegreen' : 'orange', fontWeight: 'bold' }}>{item.status}</td>
                <td>{item.created_at?.toDate ? item.created_at.toDate().toLocaleString() : '-'}</td>
                <td>
                  <button className="btn btn-sm btn-success" onClick={() => changeStatus('ngos', item)}>
                    {item.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </>}
              {collectionName === 'workers' && <>
                <td>{item.WorkerName}</td>
                <td>{item.email}</td>
                <td>{item.phone}</td>
                <td>{item.address}</td>
                <td>{item.availability}</td>
                <td style={{ color: item.status === 'active' ? 'limegreen' : 'orange', fontWeight: 'bold' }}>{item.status}</td>
                <td>{item.created_at?.toDate ? item.created_at.toDate().toLocaleString() : '-'}</td>
                <td>
                  <button className="btn btn-sm btn-success" onClick={() => changeStatus('workers', item)}>
                    {item.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </>}
              {collectionName === 'sellers' && <>
                <td>{item.sellerName}</td>
                <td>{item.brandName}</td>
                <td>{item.email}</td>
                <td>{item.phone}</td>
                <td>{item.address}</td>
                <td style={{ color: item.status === 'active' ? 'limegreen' : 'orange', fontWeight: 'bold' }}>{item.status}</td>
                <td>{item.created_at?.toDate ? item.created_at.toDate().toLocaleString() : '-'}</td>
                <td>
                  <button className="btn btn-sm btn-success" onClick={() => changeStatus('sellers', item)}>
                    {item.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </>}
            </tr>
          )) : (
            <tr><td colSpan={collectionName === 'workers' ? 8 : 7}>No records found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="container-fluid" style={{ minHeight: '100vh', color: 'white', backgroundColor: '#070a11', padding: '20px' }}>
      
      {/* Heading + Pills Row */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '15px', marginLeft: '20px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Manage Registrations</h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#c0c0c0' }}>
            View and update status of all registered NGOs, Workers, and Sellers
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginLeft: '20px' }}>
          {['ngo', 'worker', 'seller'].map(tab => (
            <button
              key={tab}
              className={`btn btn-lg ${activeTab === tab ? 'active' : ''}`}
              style={{
                backgroundColor: activeTab === tab ? '#8db600' : '#333',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                fontSize: '1rem'
              }}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'ngo' ? 'NGOs' : tab === 'worker' ? 'Workers' : 'Sellers'}
            </button>
          ))}
        </div>
      </div>

      {/* Alert */}
      {alertMsg && (
        <div className={`alert ${alertType === 'success' ? 'alert-success' : 'alert-danger'}`} style={{ textAlign: 'center', marginBottom: '10px' }}>
          {alertMsg}
        </div>
      )}

      {/* Table */}
      {loading ? <p>Loading...</p> : (
        <>
          {activeTab === 'ngo' && renderTable(ngos, 'ngos')}
          {activeTab === 'worker' && renderTable(workers, 'workers')}
          {activeTab === 'seller' && renderTable(sellers, 'sellers')}
        </>
      )}
    </div>
  );
};

export default ManageRegistration;
