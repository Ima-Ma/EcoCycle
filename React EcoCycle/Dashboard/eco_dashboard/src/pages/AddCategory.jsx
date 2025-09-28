import React, { useState, useEffect } from 'react';
import '../css/registerworker.css';
import { db } from '../firebase/firebaseConfig';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore';

const AddCategory = () => {
  const [formData, setFormData] = useState({ categoryname: '', image_url: null });
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [viewCategory, setViewCategory] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');

  const imgbbApiKey = "90cb66237e5781971422bd58ed770554"; 

  const fetchCategories = async () => {
    const querySnapshot = await getDocs(collection(db, 'sellercategory'));
    const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setCategories(data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const showAlert = (msg, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 3000);
  };

  const handleChange = (e) => {
    const { name, files, value } = e.target;
    if (name === 'image_url') {
      setFormData((prev) => ({ ...prev, image_url: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const uploadImageToImgBB = async (file) => {
    const imgData = new FormData();
    imgData.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
      method: "POST",
      body: imgData,
    });

    const data = await res.json();
    if (data.success) {
      return data.data.url;
    } else {
      throw new Error("Image upload failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = '';
      if (formData.image_url) {
        imageUrl = await uploadImageToImgBB(formData.image_url);
      }

      await addDoc(collection(db, 'sellercategory'), {
        categoryname: formData.categoryname,
        image_url: imageUrl,
        created_at: Timestamp.now()
      });

      setFormData({ categoryname: '', image_url: null });
      setShowAddModal(false);
      fetchCategories();
      showAlert('Category added successfully!', 'success');
    } catch (error) {
      console.error('Error adding category:', error);
      showAlert('Failed to add category!', 'danger');
    }
  };

  const openEditModal = (cat) => setEditingCategory({ ...cat });

  const handleEditChange = (e) => {
    const { name, files, value } = e.target;
    if (name === 'image_url' && files.length > 0) {
      setEditingCategory((prev) => ({ ...prev, newFile: files[0] }));
    } else {
      setEditingCategory((prev) => ({ ...prev, [name]: value }));
    }
  };



  const handleEditSave = async () => {
    try {
      let imageUrl = editingCategory.image_url;
      if (editingCategory.newFile) {
        imageUrl = await uploadImageToImgBB(editingCategory.newFile);
      }

      await updateDoc(doc(db, 'sellercategory', editingCategory.id), {
        categoryname: editingCategory.categoryname,
        image_url: imageUrl,
      });

      setEditingCategory(null);
      fetchCategories();
      showAlert('Category updated successfully!', 'success');
    } catch (error) {
      console.error('Error updating category:', error);
      showAlert('Failed to update category!', 'danger');
    }
  };

  return (
    <div className="container-fluid py-5 px-4" style={{ backgroundColor: '#070a11', color: 'white' }}>
      {alertMsg && (
        <div className={`alert ${alertType === 'success' ? 'alert-success' : 'alert-danger'} text-center`}>
          {alertMsg}
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>Categories</h5>
        <button className="btn btn-success" onClick={() => setShowAddModal(true)}>+ Add Category</button>
      </div>

      {/* Categories Table */}
      <div className="glass-box p-4">
        <table className="table table-dark table-striped table-hover text-white">
          <thead>
            <tr>
              <th>#</th>
              <th>Category Name</th>
              <th>Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat, index) => (
              <tr key={cat.id}>
                <td>{index + 1}</td>
                <td>{cat.categoryname}</td>
                <td>
                  {cat.image_url && (
                    <img
                      src={cat.image_url}
                      alt={cat.categoryname}
                      style={{ width: '100px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                    />
                  )}
                </td>
                <td>
                  <button className="btn btn-info btn-sm me-2" onClick={() => setViewCategory(cat)}>👁</button>
                  <button className="btn btn-primary btn-sm me-2" onClick={() => openEditModal(cat)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(cat.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h5>Add Category</h5>
            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
              <input
                name="categoryname"
                placeholder="Category Name"
                value={formData.categoryname}
                onChange={handleChange}
                required
              />
              <input
                type="file"
                name="image_url"
                accept="image/*"
                onChange={handleChange}
              />
              <div className="d-flex justify-content-between mt-3">
                <button type="submit" className="btn btn-success">Add</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCategory && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h5>Edit Category</h5>
            <input
              name="categoryname"
              value={editingCategory.categoryname}
              onChange={handleEditChange}
              placeholder="Category Name"
            />
            <input
              type="file"
              name="image_url"
              accept="image/*"
              onChange={handleEditChange}
            />
            {editingCategory.image_url && (
              <img src={editingCategory.image_url} alt="preview" style={{ width: '100%', marginTop: '10px' }} />
            )}
            <div className="mt-3 d-flex justify-content-between">
              <button className="btn btn-success" onClick={handleEditSave}>Save</button>
              <button className="btn btn-secondary" onClick={() => setEditingCategory(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewCategory && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h5>View Category</h5>
            <p><b>Name:</b> {viewCategory.categoryname}</p>
            {viewCategory.image_url && (
              <img src={viewCategory.image_url} alt="preview" style={{ width: '100%', marginTop: '10px' }} />
            )}
            <div className="mt-3 d-flex justify-content-end">
              <button className="btn btn-secondary" onClick={() => setViewCategory(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h5>Confirm Delete</h5>
            <p>Are you sure you want to delete this category?</p>
            <div className="d-flex justify-content-between mt-3">
              <button 
                className="btn btn-danger" 
                onClick={async () => {
                  try {
                    await deleteDoc(doc(db, 'sellercategory', deleteId));
                    fetchCategories();
                    setDeleteId(null);
                    showAlert('Category deleted successfully!', 'danger'); 
                  } catch (error) {
                    console.error('Error deleting category:', error);
                    showAlert('Failed to delete category!', 'danger');
                  }
                }}
              >
                Yes, Delete
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        input {
          background: transparent;
          border: 1px solid #ffffff22;
          border-radius: 8px;
          color: white;
          padding: 10px 14px;
          font-size: 14px;
        }
        .glass-box {
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 4px 20px rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(14px);
          color: white;
        }
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
        }
        .modal-content {
          background: #070a11;
          padding: 20px;
          border-radius: 16px;
          width: 400px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .alert {
          padding: 12px;
          margin-bottom: 20px;
          border-radius: 8px;
        }
        .alert-success {
          background-color: #28a745;
          color: white;
        }
        .alert-danger {
          background-color: #dc3545;
          color: white;
        }
      `}</style>
    </div>
  );
};

export default AddCategory;
