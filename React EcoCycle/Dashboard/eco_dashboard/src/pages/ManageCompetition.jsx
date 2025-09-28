import React, { useState, useEffect } from 'react';
import { db } from '../firebase/firebaseConfig';
import { collection, getDocs, addDoc, Timestamp } from 'firebase/firestore';

const ManageCompetition = () => {
  // Modal states
  const [showCompetitionModal, setShowCompetitionModal] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showAudienceModal, setShowAudienceModal] = useState(false);

  // Form states
  const [competitionData, setCompetitionData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    image: null,
    competitionType: '',
    audience: ''
  });
  const [competitionTypeName, setCompetitionTypeName] = useState('');
  const [audienceName, setAudienceName] = useState('');

  // Dropdown options
  const [competitionTypes, setCompetitionTypes] = useState([]);
  const [audiences, setAudiences] = useState([]);

  // Table data
  const [competitions, setCompetitions] = useState([]);

  const imgbbApiKey = '90cb66237e5781971422bd58ed770554';

  // Fetch CompetitionType and TargetAudience
  const fetchOptions = async () => {
    const typeSnapshot = await getDocs(collection(db, 'CompetitionType'));
    setCompetitionTypes(typeSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

    const audienceSnapshot = await getDocs(collection(db, 'TargetAudience'));
    setAudiences(audienceSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  // Fetch Competition data
  const fetchCompetitions = async () => {
    const snapshot = await getDocs(collection(db, 'Competition'));
    setCompetitions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchOptions();
    fetchCompetitions();
  }, []);

  // Handle input changes
  const handleCompetitionChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setCompetitionData(prev => ({ ...prev, image: files[0] }));
    } else {
      setCompetitionData(prev => ({ ...prev, [name]: value }));
    }
  };

  // Upload image to ImgBB
  const uploadImageToImgBB = async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (data.success) return data.data.url;
    else throw new Error('Image upload failed');
  };

  // Add Competition
// Add Competition
const handleAddCompetition = async (e) => {
  e.preventDefault();
  try {
    let imageUrl = '';
    if (competitionData.image) {
      imageUrl = await uploadImageToImgBB(competitionData.image);
    }

    // 1️⃣ Add competition
    await addDoc(collection(db, 'Competition'), {
      ...competitionData,
      image: imageUrl,
      created_at: Timestamp.now()
    });

    // 2️⃣ Add notification
    await addDoc(collection(db, 'Notifications'), {
      title: '🎉 New Competition Announcement!',
      body: `A new competition "${competitionData.title}" has been added. Check it out!`,
      route: '/AddCompetition',  // aapke app ka route
      timestamp: Timestamp.now(),
      isRead: false,
    });

    setCompetitionData({
      title: '',
      description: '',
      startDate: '',
      endDate: '',
      image: null,
      competitionType: '',
      audience: ''
    });
    setShowCompetitionModal(false);
    alert('Competition added successfully with notification!');
    fetchCompetitions();
  } catch (error) {
    console.error(error);
    alert('Failed to add competition!');
  }
};


  // Add CompetitionType
  const handleAddType = async () => {
    try {
      await addDoc(collection(db, 'CompetitionType'), { name: competitionTypeName });
      setCompetitionTypeName('');
      setShowTypeModal(false);
      fetchOptions();
      alert('Competition Type added!');
    } catch (error) {
      console.error(error);
      alert('Failed to add Competition Type!');
    }
  };

  // Add TargetAudience
  const handleAddAudience = async () => {
    try {
      await addDoc(collection(db, 'TargetAudience'), { name: audienceName });
      setAudienceName('');
      setShowAudienceModal(false);
      fetchOptions();
      alert('Audience added!');
    } catch (error) {
      console.error(error);
      alert('Failed to add Audience!');
    }
  };

  return (
    <div className="container py-5">
      <h3>Manage Competitions</h3>
      <div className="my-3 d-flex gap-2">
        <button className="btn btn-success" onClick={() => setShowCompetitionModal(true)}>+ Add Competition</button>
        <button className="btn btn-primary" onClick={() => setShowTypeModal(true)}>Add Competition Type</button>
        <button className="btn btn-info" onClick={() => setShowAudienceModal(true)}>Add Who Can Participate</button>
      </div>

      {/* Competitions Table */}
      <div className="mt-4">
        <table className="table table-dark table-striped table-hover text-white">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Description</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Type</th>
              <th>Audience</th>
              <th>Image</th>
            </tr>
          </thead>
          <tbody>
            {competitions.map((comp, index) => (
              <tr key={comp.id}>
                <td>{index + 1}</td>
                <td>{comp.title}</td>
                <td>{comp.description}</td>
                <td>{comp.startDate}</td>
                <td>{comp.endDate}</td>
                <td>{comp.competitionType}</td>
                <td>{comp.audience}</td>
                <td>
                  {comp.image && <img src={comp.image} alt={comp.title} style={{ width: '100px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Competition Modal */}
      {showCompetitionModal && (
        <div className="modal-overlay" onClick={() => setShowCompetitionModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h5>Add Competition</h5>
            <form onSubmit={handleAddCompetition} className="d-flex flex-column gap-2">
              <input name="title" placeholder="Title" value={competitionData.title} onChange={handleCompetitionChange} required />
              <textarea name="description" placeholder="Description" value={competitionData.description} onChange={handleCompetitionChange} required />
              <input type="date" name="startDate" value={competitionData.startDate} onChange={handleCompetitionChange} required />
              <input type="date" name="endDate" value={competitionData.endDate} onChange={handleCompetitionChange} required />
      <select
  name="competitionType"
  value={competitionData.competitionType}
  onChange={(e) =>
    setCompetitionData((prev) => ({
      ...prev,
      competitionType: e.target.value
    }))
  }
  required
  style={{
    backgroundColor: '#070a11', // modal background ke saath match kare
    color: 'white',
    border: '1px solid #ffffff22',
    borderRadius: '8px',
    padding: '8px 12px'
  }}
>
  <option value="">Select Competition Type</option>
  {competitionTypes.map((ct) => (
    <option key={ct.id} value={ct.name}>
      {ct.name}
    </option>
  ))}
</select>

<select
  name="audience"
  value={competitionData.audience}
  onChange={(e) =>
    setCompetitionData((prev) => ({
      ...prev,
      audience: e.target.value
    }))
  }
  required
  style={{
    backgroundColor: '#070a11',
    color: 'white',
    border: '1px solid #ffffff22',
    borderRadius: '8px',
    padding: '8px 12px'
  }}
>
  <option value="">Select Audience</option>
  {audiences.map((a) => (
    <option key={a.id} value={a.name}>
      {a.name}
    </option>
  ))}
</select>

              <input type="file" name="image" accept="image/*" onChange={handleCompetitionChange} />
              <div className="d-flex justify-content-between mt-2">
                <button type="submit" className="btn btn-success">Add</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCompetitionModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Competition Type Modal */}
      {showTypeModal && (
        <div className="modal-overlay" onClick={() => setShowTypeModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h5>Add Competition Type</h5>
            <input placeholder="Type Name" value={competitionTypeName} onChange={(e) => setCompetitionTypeName(e.target.value)} />
            <div className="d-flex justify-content-between mt-2">
              <button className="btn btn-success" onClick={handleAddType}>Add</button>
              <button className="btn btn-secondary" onClick={() => setShowTypeModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Audience Modal */}
      {showAudienceModal && (
        <div className="modal-overlay" onClick={() => setShowAudienceModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h5>Add Audience</h5>
            <input placeholder="Audience Name" value={audienceName} onChange={(e) => setAudienceName(e.target.value)} />
            <div className="d-flex justify-content-between mt-2">
              <button className="btn btn-success" onClick={handleAddAudience}>Add</button>
              <button className="btn btn-secondary" onClick={() => setShowAudienceModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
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
          color: white;
        }
        input, select, textarea {
          background: transparent;
          border: 1px solid #ffffff22;
          border-radius: 8px;
          color: white;
          padding: 8px 12px;
        }
        textarea { resize: none; height: 60px; }
      `}</style>
    </div>
  );
};

export default ManageCompetition;
