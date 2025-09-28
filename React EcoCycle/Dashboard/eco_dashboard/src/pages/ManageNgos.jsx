import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { FaEdit, FaTrash, FaEye, FaEyeSlash } from 'react-icons/fa';
import '../css/ManageWorkers.css';

const ManageNgos = () => {
  const [ngos, setNgos] = useState([]);
  const [selectedNgo, setSelectedNgo] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchNgos = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'ngos'));
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setNgos(fetched);
      } catch (error) {
        console.error("Error fetching NGOs:", error);
      }
    };
    fetchNgos();
  }, []);

  const handleSelect = (ngo) => {
    setSelectedNgo(ngo);
    setEditData({});
    setIsModalOpen(true);
  };

  const handleEdit = (ngo) => {
    setEditData({ ...ngo, showPassword: false });
    setSelectedNgo(null);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const ngoRef = doc(db, 'ngos', editData.id);
      const {  ...updateData } = editData;
      await updateDoc(ngoRef, updateData);
      alert('NGO updated!');
      setIsModalOpen(false);
      setNgos(prev => prev.map(n => (n.id === editData.id ? updateData : n)));
    } catch (error) {
      console.error("Error updating NGO:", error);
      alert('Failed to update NGO.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure to delete this NGO?')) {
      await deleteDoc(doc(db, 'ngos', id));
      alert('NGO deleted!');
      setNgos(prev => prev.filter(n => n.id !== id));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Convert to base64 or URL for preview before saving
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditData(prev => ({ ...prev, image_url: reader.result }));
      };
      reader.readAsDataURL(file);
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
                <h3 className="m-0 header-title">Manage NGOs</h3>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table custom-table">
                <thead>
                  <tr>
                    <th>NGO Name</th>
                    <th>Email</th>
                    <th>Password</th>
                    <th>Phone</th>
                    <th>Type</th>
                    <th>Address</th>
                    <th>Status</th>
                    <th>Image</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ngos.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center text-white">No NGOs found.</td>
                    </tr>
                  ) : (
                    ngos.map(ngo => (
                      <tr key={ngo.id}>
                        <td>{ngo.ngoname}</td>
                        <td>{ngo.email}</td>
                        <td>{ngo.password}</td>
                        <td>{ngo.phone}</td>
                        <td>{ngo.type}</td>
                        <td>{ngo.address}</td>
                        <td style={{ color: ngo.status === 'Active' ? '#8db600' : '#e1c542' }}>
                          {ngo.status}
                        </td>
                        <td>
                          {ngo.image_url ? (
                            <img
                              src={ngo.image_url}
                              alt={ngo.ngoname}
                              style={{
                                width: '60px',
                                height: '60px',
                                objectFit: 'cover',
                                borderRadius: '8px'
                              }}
                            />
                          ) : (
                            <span>No Image</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-success me-1" onClick={() => handleEdit(ngo)}>
                            <FaEdit />
                          </button>
                          <button className="btn btn-sm btn-danger me-1" onClick={() => handleDelete(ngo.id)}>
                            <FaTrash />
                          </button>
                          <button className="btn btn-sm btn-primary" onClick={() => handleSelect(ngo)}>
                            <FaEye />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="custom-modal-backdrop">
          <div className="custom-modal-content" style={{ maxWidth: '600px' }}> {/* Smaller modal */}
            <div className="modal-header">
              <h5 className="modal-title">{editData.id ? 'Edit NGO' : 'NGO Details'}</h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)}></button>
            </div>

            <div className="modal-body">
              {editData.id ? (
                <form>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label text-white">NGO Name:</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editData.ngoname || ''}
                        onChange={(e) => setEditData({ ...editData, ngoname: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label text-white">Email:</label>
                      <input
                        type="email"
                        className="form-control"
                        value={editData.email || ''}
                        onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6 mb-3 position-relative">
                      <label className="form-label text-white">Password:</label>
                      <input
                        type={editData.showPassword ? 'text' : 'password'}
                        className="form-control pe-5"
                        value={editData.password || ''}
                        onChange={(e) => setEditData({ ...editData, password: e.target.value })}
                      />
                      <span
                        onClick={() => setEditData(prev => ({ ...prev, showPassword: !prev.showPassword }))}
                        className="position-absolute"
                        style={{ top: '38px', right: '15px', cursor: 'pointer', color: '#fff' }}
                      >
                        {editData.showPassword ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label text-white">Phone:</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editData.phone || ''}
                        onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label text-white">Address:</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editData.address || ''}
                        onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label text-white">Status:</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editData.status || ''}
                        onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="form-label text-white">Type of NGO:</label>
                      <select
                        className="form-control"
                        value={editData.type || ''}
                        onChange={(e) => setEditData({ ...editData, type: e.target.value })}
                      >
                        <option value="Health-based NGO">Health-based NGO</option>
                        <option value="Educational NGO">Educational NGO</option>
                        <option value="Social Welfare Organization">Social Welfare Organization</option>
                        <option value="Environmental NGO">Environmental NGO</option>
                      </select>
                    </div>

                    {/* Image Preview + Upload */}
                    <div className="col-md-12 mb-3 text-center">
                      {editData.image_url && (
                        <img
                          src={editData.image_url}
                          alt={editData.ngoname}
                          style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', marginBottom: '10px' }}
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="form-control"
                      />
                    </div>

                    <div className="col-md-12 text-end">
                      <button type="button" className="btn btn-success" onClick={handleSave}>
                        Save
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="row">
                  {[
                    { label: 'NGO Name', key: 'ngoname' },
                    { label: 'Email', key: 'email' },
                    { label: 'Password', key: 'password' },
                    { label: 'Phone', key: 'phone' },
                    { label: 'Type', key: 'type' },
                    { label: 'Address', key: 'address' },
                    { label: 'Status', key: 'status' },
                  ].map(({ label, key }) => (
                    <div key={key} className="col-md-6 mb-2 text-white">
                      <strong>{label}:</strong> {selectedNgo[key] || 'N/A'}
                    </div>
                  ))}
                  <div className="col-md-12 text-center mt-3">
                    {selectedNgo?.image_url ? (
                      <img
                        src={selectedNgo.image_url}
                        alt={selectedNgo.ngoname}
                        style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px' }}
                      />
                    ) : (
                      <p className="text-white">No image available</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageNgos;
