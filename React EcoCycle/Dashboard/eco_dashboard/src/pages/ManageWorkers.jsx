import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import '../css/ManageWorkers.css';

// Helper function to calculate working hours
const calculateWorkingHours = (start, end) => {
  if (!start || !end) return '';

  const [startHour, startMin] = start.split(':').map(Number);
  const [endHour, endMin] = end.split(':').map(Number);

  const startDate = new Date();
  const endDate = new Date();

  startDate.setHours(startHour, startMin, 0);
  endDate.setHours(endHour, endMin, 0);

  const diffMs = endDate - startDate;
  if (diffMs <= 0) return 'Invalid time range';

  const totalMinutes = diffMs / 60000;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.floor(totalMinutes % 60);

  return minutes === 0 ? `${hours} hours` : `${hours} hours ${minutes} minutes`;
};

const ManageWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState({});

  // Fetch workers from Firestore
  useEffect(() => {
    const fetchWorkers = async () => {
      const snapshot = await getDocs(collection(db, 'workers'));
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setWorkers(fetched);
    };
    fetchWorkers();
  }, []);

  const handleSelect = (worker) => {
    setSelectedWorker(worker);
    setEditData({});
    setIsModalOpen(true);
  };

  const handleEdit = (worker) => {
    setEditData(worker);
    setSelectedWorker(null);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const workerRef = doc(db, 'workers', editData.id);
    await updateDoc(workerRef, editData);
    setIsModalOpen(false);
    alert('Worker updated!');
    window.location.reload();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure to delete this worker?')) {
      await deleteDoc(doc(db, 'workers', id));
      alert('Worker deleted!');
      setWorkers(prev => prev.filter(w => w.id !== id));
    }
  };

  return (
    <div className="container-fluid px-0 p-4 manage-workers-container">
      <div className="row g-0">
        <div className="col-lg-12 mb-4 px-0">
          <div className="glass-box p-4">
            <div className="header-glass d-flex align-items-center justify-content-between mb-4 px-3 py-2">
              <div className="d-flex align-items-center gap-2">
                <FaEye className="header-icon" />
                <h3 className="m-0 header-title">Manage Workers</h3>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table custom-table">
                <thead>
                  <tr>
                    <th>Worker Name</th>
                    <th>Email</th>
                    <th>Password</th>
                    <th>Phone</th>
                    <th>Address</th>
                    {/* <th>Available</th> */}
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Working Hours</th>
                    <th>Status</th>
                    <th>Image</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map(worker => (
                    <tr key={worker.id}>
                      <td>{worker.WorkerName}</td>
                      <td>{worker.email}</td>
                      <td>{worker.password}</td>
                      <td>{worker.phone}</td>
                      <td>{worker.address}</td>
                      {/* //<td>{worker.availability}</td>// */}
                      <td>{worker.start_time}</td>
                      <td>{worker.end_time}</td>
                      <td>{worker.working_hours}</td>
                      <td style={{ color: worker.status === 'Active' ? '#8db600' : '#e1c542' }}>
                        {worker.status}
                      </td>
                      <td>
                        {worker.image_url ? (
                          <img
                            src={worker.image_url}
                            alt={worker.WorkerName}
                            style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                        ) : (
                          <span>No Image</span>
                        )}
                      </td>
                      <td>
                        <button className="btn btn-sm btn-success me-1" onClick={() => handleEdit(worker)}>
                          <FaEdit />
                        </button>
                        <button className="btn btn-sm btn-danger me-1" onClick={() => handleDelete(worker.id)}>
                          <FaTrash />
                        </button>
                        <button className="btn btn-sm btn-primary" onClick={() => handleSelect(worker)}>
                          <FaEye />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="custom-modal-backdrop">
          <div className="custom-modal-content">
            <div className="modal-header d-flex justify-content-between align-items-center">
              <h5 className="m-0">{editData.id ? 'Edit Worker' : 'Worker Details'}</h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)}></button>
            </div>
            <div className="modal-body">
              {editData.id ? (
                <form className="d-flex flex-column gap-2">
                  <div className="row">
                    {['WorkerName','email','phone','address'].map((key) => (
                      <div className="col-md-6 mb-2" key={key}>
                        <label className="form-label text-white">{key.replace('_',' ')}:</label>
                        <input
                          type={key === 'email' ? 'email' : 'text'}
                          className="form-control"
                          value={editData[key] || ''}
                          onChange={(e) => setEditData({ ...editData, [key]: e.target.value })}
                        />
                      </div>
                    ))}

                    <div className="col-md-6 mb-2">
                      <label className="form-label text-white">Availability:</label>
                      <select
                        className="form-select"
                        value={editData.availability || ''}
                        onChange={(e) => setEditData({ ...editData, availability: e.target.value })}
                      >
                        <option value="Morning">Morning</option>
                        <option value="Evening">Evening</option>
                      </select>
                    </div>

                    <div className="col-md-3 mb-2">
                      <label className="form-label text-white">Start Time:</label>
                      <input
                        type="time"
                        className="form-control"
                        value={editData.start_time || ''}
                        onChange={(e) => {
                          const newStart = e.target.value;
                          setEditData(prev => ({
                            ...prev,
                            start_time: newStart,
                            working_hours: calculateWorkingHours(newStart, prev.end_time)
                          }));
                        }}
                      />
                    </div>

                    <div className="col-md-3 mb-2">
                      <label className="form-label text-white">End Time:</label>
                      <input
                        type="time"
                        className="form-control"
                        value={editData.end_time || ''}
                        onChange={(e) => {
                          const newEnd = e.target.value;
                          setEditData(prev => ({
                            ...prev,
                            end_time: newEnd,
                            working_hours: calculateWorkingHours(prev.start_time, newEnd)
                          }));
                        }}
                      />
                    </div>

                    <div className="col-md-6 mb-2">
                      <label className="form-label text-white">Working Hours:</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editData.working_hours || ''}
                        readOnly
                      />
                    </div>

                    <div className="col-md-6 mb-2 d-flex align-items-end">
                      <div className="w-100 me-2">
                        <label className="form-label text-white">Status:</label>
                        <input
                          type="text"
                          className="form-control"
                          value={editData.status || ''}
                          onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                        />
                      </div>
                      <button type="button" className="btn btn-success mt-4 btn-sm" onClick={handleSave}>
                        Save
                      </button>
                    </div>

                    <div className="col-md-6 mb-2">
                      <label className="form-label text-white">Upload Image:</label>
                      <input
                        type="file"
                        name="image_url"
                        accept="image/*"
                        className="form-control"
                        onChange={(e) => setEditData({ ...editData, newFile: e.target.files[0] })}
                      />
                    </div>
                  </div>
                </form>
              ) : (
                <div className="row">
                  {['WorkerName','email','phone','address','availability','working_hours','start_time','end_time','status'].map(key => (
                    <div key={key} className="col-md-6 mb-2 text-white">
                      <strong>{key.replace('_',' ')}:</strong> {selectedWorker[key]}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              {!editData.id && (
                <button className="btn btn-secondary btn-sm" onClick={() => setIsModalOpen(false)}>Close</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageWorkers;
