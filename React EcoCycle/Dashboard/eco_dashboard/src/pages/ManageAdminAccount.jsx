import React, { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { FaTrash, FaToggleOn, FaToggleOff, FaPlus } from 'react-icons/fa';

const ManageAdminAccount = () => {
  const [accounts, setAccounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newAccount, setNewAccount] = useState({
    username: '',
    email: '',
    accountName: '',
    profilePic: null,
    bio: ''
  });
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [loading, setLoading] = useState(false);

  const imgbbApiKey = "90cb66237e5781971422bd58ed770554";

  // Fetch accounts
  const fetchAccounts = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'SocialAccount'));
      setAccounts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      showAlert('Failed to fetch accounts!', 'danger');
      console.error(err);
    }
  };

  useEffect(() => { fetchAccounts(); }, []);

  const showAlert = (msg, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 3000);
  };

  const handleToggleStatus = async (account) => {
    const newStatus = account.status === 'Public' ? 'Private' : 'Public';
    await updateDoc(doc(db, 'SocialAccount', account.id), { status: newStatus });
    setAccounts(prev => prev.map(acc => acc.id === account.id ? { ...acc, status: newStatus } : acc));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      await deleteDoc(doc(db, 'SocialAccount', id));
      setAccounts(prev => prev.filter(acc => acc.id !== id));
      showAlert('Account deleted!', 'danger');
    }
  };

  const uploadImageToImgBB = async (file) => {
    const form = new FormData();
    form.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, { method: 'POST', body: form });
    const data = await res.json();
    if (data.success) return data.data.url;
    throw new Error("Image upload failed");
  };

  const generateLoginId = () => Math.random().toString(36).substring(2, 10).toUpperCase();

  const handleAddAccount = async () => {
    if (!newAccount.username || !newAccount.email) {
      showAlert("Username and Email are required!", "danger");
      return;
    }
    setLoading(true);
    try {
      let imageUrl = '';
      if (newAccount.profilePic) imageUrl = await uploadImageToImgBB(newAccount.profilePic);

      const newDoc = {
        loginId: generateLoginId(),
        username: newAccount.username,
        email: newAccount.email,
        accountName: newAccount.accountName,
        followers: 0,
        following: 0,
        profilePic: imageUrl,
        bio: newAccount.bio,
        status: "Public",
        created_at: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, 'SocialAccount'), newDoc);
      setAccounts(prev => [...prev, { id: docRef.id, ...newDoc }]);
      setShowModal(false);
      setNewAccount({ username: '', email: '', accountName: '', profilePic: null, bio: '' });
      showAlert('Account added successfully!', 'success');
    } catch (err) {
      console.error(err);
      showAlert('Failed to add account!', 'danger');
    }
    setLoading(false);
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>Manage Admin Accounts</h3>
        <button
          onClick={() => setShowModal(true)}
          style={{ padding: '10px 20px', backgroundColor: '#007bff', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}
        >
          <FaPlus /> Add New Account
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table className="table table-dark table-striped table-bordered" style={{ color: 'white', width: '100%', textAlign: 'center' }}>
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Account Name</th>
              <th>Followers</th>
              <th>Following</th>
              <th>Bio</th>
              <th>Profile</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {accounts.length > 0 ? accounts.map(acc => (
              <tr key={acc.id}>
                <td>{acc.username}</td>
                <td>{acc.email}</td>
                <td>{acc.accountName}</td>
                <td>{acc.followers}</td>
                <td>{acc.following}</td>
                <td>{acc.bio}</td>
                <td>
                  {acc.profilePic ? <img src={acc.profilePic} alt={acc.username} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} /> : 'No Image'}
                </td>
                <td style={{ color: acc.status === 'Public' ? 'green' : 'red', fontWeight: 'bold' }}>{acc.status}</td>
                <td>
                  <button
                    onClick={() => handleToggleStatus(acc)}
                    style={{ marginRight: '5px', padding: '5px 10px', borderRadius: '4px', background: '#ffc107', border: 'none', cursor: 'pointer' }}
                  >
                    {acc.status === 'Public' ? <FaToggleOff /> : <FaToggleOn />}
                  </button>
                  <button
                    onClick={() => handleDelete(acc.id)}
                    style={{ padding: '5px 10px', borderRadius: '4px', background: 'red', color: 'white', border: 'none', cursor: 'pointer' }}
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="9">No accounts found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Account Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{ background: '#1a1d29', padding: '20px', borderRadius: '8px', width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h4 style={{ marginBottom: '15px' }}>Add New Admin Account</h4>
            <form style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {['username', 'email', 'accountName', 'bio'].map(key => (
                <input
                  key={key}
                  type="text"
                  placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                  value={newAccount[key]}
                  onChange={e => setNewAccount({ ...newAccount, [key]: e.target.value })}
                  style={{ padding: '10px', borderRadius: '6px', border: '1px solid #555', background: 'transparent', color: 'white' }}
                />
              ))}
              <input
                type="file"
                accept="image/*"
                onChange={e => setNewAccount({ ...newAccount, profilePic: e.target.files[0] })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '8px 16px', background: '#6c757d', border: 'none', borderRadius: '6px', color: 'white' }}>Cancel</button>
                <button type="button" onClick={handleAddAccount} disabled={loading} style={{ padding: '8px 16px', background: '#28a745', border: 'none', borderRadius: '6px', color: 'white' }}>
                  {loading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ManageAdminAccount;
