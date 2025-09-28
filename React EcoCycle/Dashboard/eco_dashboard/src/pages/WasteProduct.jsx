import React, { useState, useEffect } from 'react'; 
import { db } from '../firebase/firebaseConfig';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';

const WasteProduct = () => {
  const [categories, setCategories] = useState([]);
  const [wasteData, setWasteData] = useState([]);
  const [formData, setFormData] = useState({ category: '', rate: '', description: '', image: null });
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [viewItem, setViewItem] = useState(null); // 👁 view modal state

  const imgbbApiKey = "90cb66237e5781971422bd58ed770554";

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'sellercategory'));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, categoryname: doc.data().categoryname }));
      setCategories(data);
    } catch (error) {
      console.error(error);
      showAlert('Failed to fetch categories!', 'danger');
    }
  };

  // Fetch waste entries
  const fetchWasteData = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'waste_submissions'));
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setWasteData(data);
    } catch (error) {
      console.error(error);
      showAlert('Failed to fetch waste data!', 'danger');
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchWasteData();
  }, []);

  const showAlert = (msg, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 3000);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setFormData(prev => ({ ...prev, image: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const uploadImageToImgBB = async (file) => {
    const form = new FormData();
    form.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
      method: 'POST',
      body: form
    });
    const data = await res.json();
    if (data.success) return data.data.url;
    throw new Error("Image upload failed");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (!formData.category) {
        showAlert('Please select a category!', 'danger');
        setLoading(false);
        return;
      }

      let imageUrl = editing ? editing.image_url : '';
      if (formData.image) imageUrl = await uploadImageToImgBB(formData.image);

      if (editing) {
        await updateDoc(doc(db, 'waste_submissions', editing.id), {
          category: formData.category,
          rate: parseFloat(formData.rate),
          description: formData.description,
          image_url: imageUrl,
        });
        setEditing(null);
        showAlert('Waste category updated successfully!', 'success');
      } else {
        await addDoc(collection(db, 'waste_submissions'), {
          category: formData.category,
          rate: parseFloat(formData.rate),
          description: formData.description,
          image_url: imageUrl,
          created_at: Timestamp.now()
        });
        showAlert('Waste category added successfully!', 'success');
      }

      setFormData({ category: '', rate: '', description: '', image: null });
      fetchWasteData();
      setShowModal(false);
    } catch (error) {
      console.error(error);
      showAlert('Failed to save waste category!', 'danger');
    }
    setLoading(false);
  };

  const handleEdit = (item) => {
    setEditing(item);
    setFormData({
      category: item.category,
      rate: item.rate,
      description: item.description,
      image: null,
    });
    setShowModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'waste_submissions', deleteId));
      showAlert('Waste category deleted!', 'danger');
      fetchWasteData();
    } catch (error) {
      console.error(error);
      showAlert('Failed to delete!', 'danger');
    }
    setDeleteId(null);
  };

  return (
    <div className="container" style={{ padding: '40px', color: 'white', backgroundColor: '#070a11' }}>
      {/* Alert */}
      {alertMsg && (
        <div className={`alert ${alertType === 'success' ? 'alert-success' : 'alert-danger'}`} style={{ textAlign: 'center' }}>
          {alertMsg}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Waste Categories</h3>
        <button
          onClick={() => { setEditing(null); setFormData({ category: '', rate: '', description: '', image: null }); setShowModal(true); }}
          style={{ padding: '10px 20px', backgroundColor: '#007bff', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'white' }}
        >
          + Add Waste Category
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', marginTop: '20px' }}>
        <table className="table table-dark table-striped table-bordered" style={{ color: 'white', width: '100%', textAlign: 'center' }}>
          <thead>
            <tr>
              <th>Category</th>
              <th style={{ whiteSpace: 'nowrap' }}>Rate (PKR/kg)</th>
              <th>Description</th>
              <th>Image</th>
              <th style={{ width: '200px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {wasteData.length > 0 ? wasteData.map(item => (
              <tr key={item.id}>
                <td>{item.category}</td>
                <td>{item.rate}</td>
                <td>{item.description}</td>
                <td>
                  {item.image_url && <img src={item.image_url} alt={item.category} style={{ width: '80px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />}
                </td>
                <td>
                  {/* 👁 Eye Button */}
                  <button onClick={() => setViewItem(item)} style={{ marginRight: '5px', padding: '5px 10px', borderRadius: '4px', background: '#17a2b8', border: 'none', color: 'white' }}>👁</button>
                  <button onClick={() => handleEdit(item)} style={{ marginRight: '5px', padding: '5px 10px', borderRadius: '4px', background: '#ffc107', border: 'none', color: 'black' }}>Edit</button>
                  <button onClick={() => setDeleteId(item.id)} style={{ backgroundColor: 'red', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px' }}>Delete</button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5">No Waste Categories Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View Modal 👁 */}
      {viewItem && (
       <div className="modal" style={{
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: 'rgba(0,0,0,0.6)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center'
}}>
  <div style={{
    background: '#1a1d29',
    padding: '20px',
    borderRadius: '8px',
    width: '450px',
    maxHeight: '90vh',
    overflowY: 'auto'
  }}>
    <h4>View Waste Category</h4>
    <p><b>Category:</b> {viewItem.category}</p>
    <p><b>Rate:</b> {viewItem.rate} PKR/kg</p>
    <p><b>Description:</b> {viewItem.description}</p>

    {viewItem.image_url && (
      <img
        src={viewItem.image_url}
        alt="preview"
        style={{
          maxWidth: '100%',
          maxHeight: '200px',
          borderRadius: '6px',
          marginTop: '10px',
          objectFit: 'contain',
          display: 'block',
          marginLeft: 'auto',
          marginRight: 'auto'
        }}
      />
    )}

    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
      <button
        onClick={() => setViewItem(null)}
        style={{
          padding: '8px 16px',
          background: '#6c757d',
          border: 'none',
          borderRadius: '6px',
          color: 'white'
        }}
      >
        Close
      </button>
    </div>
  </div>
</div>

      )}

      {/* Add/Edit Modal (existing) */}
      {showModal && (
        <div className="modal" style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{ background: '#1a1d29', padding: '20px', borderRadius: '8px', width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h4 style={{ marginBottom: '15px' }}>{editing ? 'Edit Waste Category' : 'Add Waste Category'}</h4>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <select name="category" value={formData.category} onChange={handleChange} required
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #555', background: '#1e1e2f', color: 'white' }}>
                <option value="" disabled>Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.categoryname}>{cat.categoryname}</option>
                ))}
              </select>
              <input type="number" name="rate" placeholder="Rate (PKR per kg)" value={formData.rate} onChange={handleChange} required
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #555', background: 'transparent', color: 'white' }} />
              <textarea name="description" placeholder="Example Products Description" value={formData.description} onChange={handleChange} required
                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #555', background: 'transparent', color: 'white' }} />
              <input type="file" name="image" accept="image/*" onChange={handleChange} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '8px 16px', background: '#6c757d', border: 'none', borderRadius: '6px', color: 'white' }}>Cancel</button>
                <button type="submit" disabled={loading} style={{ padding: '8px 16px', background: '#28a745', border: 'none', borderRadius: '6px', color: 'white' }}>
                  {loading ? 'Saving...' : editing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (existing) */}
      {deleteId && (
        <div className="modal" style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{ background: '#1a1d29', padding: '20px', borderRadius: '8px', width: '400px' }}>
            <h4>Confirm Delete</h4>
            <p>Are you sure you want to delete this waste category?</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setDeleteId(null)} style={{ padding: '8px 16px', background: '#6c757d', border: 'none', borderRadius: '6px', color: 'white' }}>Cancel</button>
              <button onClick={confirmDelete} style={{ padding: '8px 16px', background: 'red', border: 'none', borderRadius: '6px', color: 'white' }}>Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default WasteProduct;
