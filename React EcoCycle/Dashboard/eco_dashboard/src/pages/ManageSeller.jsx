import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa';

const ManageSeller = () => {
  const [sellers, setSellers] = useState([]);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchSellers = async () => {
      const snapshot = await getDocs(collection(db, 'sellers'));
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSellers(fetched);
    };
    fetchSellers();
  }, []);

  const handleSelect = (seller) => {
    setSelectedSeller(seller);
    setEditData({});
    setIsModalOpen(true);
  };

  const handleEdit = (seller) => {
    setEditData(seller);
    setSelectedSeller(null);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const sellerRef = doc(db, 'sellers', editData.id);
    await updateDoc(sellerRef, editData);
    setIsModalOpen(false);
    alert('Seller updated!');
    window.location.reload();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure to delete this seller?')) {
      await deleteDoc(doc(db, 'sellers', id));
      alert('Seller deleted!');
      setSellers(prev => prev.filter(s => s.id !== id));
    }
  };

  return (
    <div className="container-fluid px-0 p-4 manage-sellers-container">
      <div className="row g-0">
        <div className="col-lg-12 mb-4 px-0">
          <div className="glass-box p-4">
            <div className="header-glass d-flex align-items-center justify-content-between mb-4 px-3 py-2">
              <div className="d-flex align-items-center gap-2">
                <FaEye className="header-icon" />
                <h3 className="m-0 header-title">Manage Sellers</h3>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table custom-table">
                <thead>
                  <tr>
                    <th>Seller Name</th>
                    <th>Last Name</th>
                    <th>Email</th>
                    <th>Password</th>
                    <th>Phone</th>
                    <th>Brand Name</th>
                    <th>Categories</th>
                    <th>Address</th>
                    <th>Status</th>
                    <th>Image</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sellers.map(seller => (
                    <tr key={seller.id}>
                      <td>{seller.sellerName}</td>
                      <td>{seller.lastName}</td>
                      <td>{seller.email}</td>
                      <td>{seller.password}</td>
                      <td>{seller.phone}</td>
                      <td>{seller.brandName}</td>
                      <td>{Array.isArray(seller.categories) ? seller.categories.join(', ') : seller.categories}</td>
                      <td>{seller.address}</td>
                      <td style={{ color: seller.active === 'Active' ? '#8db600' : '#e1c542' }}>
                        {seller.status}
                      </td>
                      <td>
                        {seller.image_url ? (
                          <img
                            src={seller.image_url}
                            alt={seller.sellerName}
                            style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                        ) : (
                          <span>No Image</span>
                        )}
                      </td>
                      <td>
                        <button className="btn btn-sm btn-success me-1" onClick={() => handleEdit(seller)}>
                          <FaEdit />
                        </button>
                        <button className="btn btn-sm btn-danger me-1" onClick={() => handleDelete(seller.id)}>
                          <FaTrash />
                        </button>
                        <button className="btn btn-sm btn-primary" onClick={() => handleSelect(seller)}>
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
        <h5 className="m-0">{editData.id ? 'Edit Seller' : 'Seller Details'}</h5>
        <button
          type="button"
          className="btn-close btn-close-white"
          onClick={() => setIsModalOpen(false)}
        ></button>
      </div>

      <div className="modal-body">
        {editData.id ? (
          <form className="d-flex flex-column gap-3">
            <div className="row">
              {/* Seller Name */}
              <div className="col-md-6">
                <label className="form-label text-white">Seller Name:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.sellerName || ''}
                  onChange={(e) => setEditData({ ...editData, sellerName: e.target.value })}
                />
              </div>

              {/* Last Name */}
              <div className="col-md-6">
                <label className="form-label text-white">Last Name:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.lastName || ''}
                  onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                />
              </div>

              {/* Email */}
              <div className="col-md-6">
                <label className="form-label text-white">Email:</label>
                <input
                  type="email"
                  className="form-control"
                  value={editData.email || ''}
                  onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                />
              </div>

              {/* Password */}
              <div className="col-md-6">
                <label className="form-label text-white">Password:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.password || ''}
                  onChange={(e) => setEditData({ ...editData, password: e.target.value })}
                />
              </div>

              {/* Phone */}
              <div className="col-md-6">
                <label className="form-label text-white">Phone:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.phone || ''}
                  onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                />
              </div>

              {/* Brand Name */}
              <div className="col-md-6">
                <label className="form-label text-white">Brand Name:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.brandName || ''}
                  onChange={(e) => setEditData({ ...editData, brandName: e.target.value })}
                />
              </div>

              {/* Categories */}
              <div className="col-md-6">
                <label className="form-label text-white">Categories (comma separated):</label>
                <input
                  type="text"
                  className="form-control"
                  value={Array.isArray(editData.categories) ? editData.categories.join(', ') : editData.categories || ''}
                  onChange={(e) => setEditData({ ...editData, categories: e.target.value.split(',').map(c => c.trim()) })}
                />
              </div>

              {/* Address */}
              <div className="col-md-6">
                <label className="form-label text-white">Address:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.address || ''}
                  onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                />
              </div>

              {/* Status */}
              <div className="col-md-6">
                <label className="form-label text-white">Status:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.active || ''}
                  onChange={(e) => setEditData({ ...editData, active: e.target.value })}
                />
              </div>

              {/* Image URL */}
              <div className="col-md-6">
                <label className="form-label text-white">Image URL:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editData.image_url || ''}
                  onChange={(e) => setEditData({ ...editData, image_url: e.target.value })}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end mt-3">
              <button type="button" className="btn btn-success" onClick={handleSave}>
                Save
              </button>
            </div>
          </form>
        ) : (
          <div className="row">
            {[
              'sellerName', 'lastName', 'email', 'phone', 'brandName', 'categories', 'address', 'active'
            ].map((key) => (
              <div key={key} className="col-md-6 mb-2 text-white">
                <strong>{key.replace('_', ' ')}:</strong> {selectedSeller[key]}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="modal-footer">
        {!editData.id && (
          <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
            Close
          </button>
        )}
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default ManageSeller;
