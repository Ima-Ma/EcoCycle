import React, { useState, useEffect } from 'react'; 
import PieChartCard from '../charts/PieChartCard';
import '../css/registerworker.css';
import { db } from '../firebase/firebaseConfig';
import { collection, addDoc, getDocs, Timestamp } from 'firebase/firestore';
import emailjs from '@emailjs/browser';
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";

const Register = () => {
  const [activeTab, setActiveTab] = useState('NGO');
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    WorkerName: '',
    ngoname: '',
    sellerName: '',
    lastName: '',
    brandName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    status: 'active',
    categories: [],
    image_url: ''
  });

  const imgbbApiKey = "90cb66237e5781971422bd58ed770554"; // your ImgBB API key

  useEffect(() => {
    const fetchCategories = async () => {
      const catSnapshot = await getDocs(collection(db, 'sellercategory'));
      const catList = catSnapshot.docs.map(doc => doc.data().categoryname);
      setCategories(catList);
    };
    fetchCategories();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFormData({
      WorkerName: '',
      ngoname: '',
      sellerName: '',
      lastName: '',
      brandName: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      status: 'active',
      categories: [],
      image_url: ''
    });
  };

  const handleChange = (e) => {
    const { name, value, files, options } = e.target;

    if (name === 'image_url') {
      setFormData(prev => ({ ...prev, image_url: files[0] }));
    } else if (name === 'categories') {
      const selected = Array.from(options).filter(o => o.selected).map(o => o.value);
      setFormData(prev => ({ ...prev, categories: selected }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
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
    if (data.success) return data.data.url;
    else throw new Error("Image upload failed");
  };

  const sendEmail = async (name, email, role, password) => {
    try {
      await emailjs.send(
        'service_1gdgeub',
        'template_ms2v52q',
        { to_name: name, to_email: email, role, email, password, year: new Date().getFullYear() },
        'O8DI2wIYVwPRtysoh'
      );
      console.log('Email sent successfully!');
    } catch (error) {
      console.error('Error sending email:', error);
    }
  };

  const validateForm = () => {
    switch(activeTab){
      case 'Worker':
        return formData.WorkerName && formData.email && formData.password && formData.phone && formData.address;
      case 'NGO':
        return formData.ngoname && formData.email && formData.password && formData.phone && formData.address;
      case 'Seller':
        return formData.sellerName && formData.lastName && formData.email && formData.password && formData.phone && formData.address && formData.brandName && formData.categories.length > 0;
      default:
        return false;
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if(!validateForm()){
    alert('Please fill in all required fields!');
    return;
  }

  try {
    let imageUrl = '';
    if (formData.image_url) {
      imageUrl = await uploadImageToImgBB(formData.image_url);
    }

    if (activeTab === 'Worker') {
      const { WorkerName, email, password, phone, address } = formData;

      const workerData = { 
        WorkerName, 
        email: email.toLowerCase(),   
        phone, 
        address, 
        image_url: imageUrl, 
        created_at: Timestamp.now(), 
        status: 'active',
        role: 'Worker',
        password: password         
      };
      await addDoc(collection(db, 'workers'), workerData);
      await sendEmail(WorkerName, email, 'Worker', password);
      alert('✅ Worker registered and email sent successfully!');
    }

    if (activeTab === 'NGO') {
      const { ngoname, email, password, phone, address } = formData;

      const ngoData = {
        ngoname,
        email: email.toLowerCase(),
        phone,
        address,
        type: 'NGO',
        image_url: imageUrl,
        created_at: Timestamp.now(),
        status: 'active',
        role: 'NGO',
        password: password 
      };
      await addDoc(collection(db, 'ngos'), ngoData);
      await sendEmail(ngoname, email, 'NGO', password);
      alert('✅ NGO registered and email sent successfully!');
    }

    if (activeTab === 'Seller') {
      const { sellerName, lastName, email, password, phone, address, brandName, categories } = formData;

      const sellerData = { 
        sellerName,
        lastName,
        email: email.toLowerCase(),
        phone,
        address,
        brandName,
        categories,
        image_url: imageUrl,
        created_at: Timestamp.now(),
        status: 'active',
        role: 'Seller',
        password: password 
      };
      await addDoc(collection(db, 'sellers'), sellerData);
      await sendEmail(sellerName, email, 'Seller', password);
      alert('✅ Seller registered and email sent successfully!');
    }

    // Reset form after submit
    setFormData({
      WorkerName: '',
      ngoname: '',
      sellerName: '',
      lastName: '',
      brandName: '',
      email: '',
      password: '',
      phone: '',
      address: '',
      status: 'active',
      categories: [],
      image_url: ''
    });

  } catch (error) {
    console.error('Error adding document: ', error);
    alert('❌ Failed to register. Please try again.');
  }
};


  const renderForm = () => {
    switch (activeTab) {
      case 'NGO':
        return (
          <>
            <div className="form-row">
              <input name="ngoname" placeholder="Ngo Name" value={formData.ngoname} onChange={handleChange} />
              <input name="email" placeholder="Email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="password" placeholder="Password" value={formData.password} onChange={handleChange} />
              <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input type="file" name="image_url" accept="image/*" onChange={handleChange} />
            </div>
          </>
        );
      case 'Worker':
        return (
          <>
            <div className="form-row">
              <input name="WorkerName" placeholder="Worker Name" value={formData.WorkerName} onChange={handleChange} />
              <input name="email" placeholder="Email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="password" placeholder="Password" value={formData.password} onChange={handleChange} />
              <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input type="file" name="image_url" accept="image/*" onChange={handleChange} />
            </div>
          </>
        );
      case 'Seller':
        return (
          <>
            <div className="form-row">
              <input name="sellerName" placeholder="First Name" value={formData.sellerName} onChange={handleChange} />
              <input name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="email" placeholder="Email" value={formData.email} onChange={handleChange} />
              <input name="password" placeholder="Password" value={formData.password} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="phone" placeholder="Phone" value={formData.phone} onChange={handleChange} />
              <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} />
            </div>
            <div className="form-row">
              <input name="brandName" placeholder="Brand Name" value={formData.brandName} onChange={handleChange} />
            </div>
            <div className="form-row">
              <label style={{ display: 'block', marginBottom: '5px' }}>Select Categories:</label>
              {categories.map(cat => (
                <label key={cat} style={{ display: 'inline-block', marginRight: '15px' }}>
                  <input
                    type="checkbox"
                    name="categories"
                    value={cat}
                    checked={formData.categories.includes(cat)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData(prev => ({ ...prev, categories: [...prev.categories, cat] }));
                      } else {
                        setFormData(prev => ({ ...prev, categories: prev.categories.filter(c => c !== cat) }));
                      }
                    }}
                  />{' '}{cat}
                </label>
              ))}
            </div>
            <div className="form-row">
              <input type="file" name="image_url" accept="image/*" onChange={handleChange} />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="container-fluid py-5 px-4" style={{ backgroundColor: '#070a11', color: 'white' }}>
      <div className="row g-5">
        <div className="col-md-4 d-flex flex-column align-items-start">
          <div className="w-100 mb-4">
            <PieChartCard />
          </div>
        </div>
        <div className="col-md-8">
          <div className="d-flex justify-content-start gap-3 mb-4">
            {['NGO', 'Worker', 'Seller'].map(tab => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`py-2 px-4 rounded-pill btn ${activeTab === tab ? 'active-tab' : 'inactive-tab'}`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="glass-box p-4 rounded mb-4">
            <h5 className="mb-4">Register {activeTab}</h5>
            <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
              {renderForm()}
              <button type="submit" className="btn btn-success">Register {activeTab}</button>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        input, select {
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
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: transform 0.8s ease;
        }
        .active-tab {
          background-color: #8db600;
          color: white;
          width:150px;
          border: none;
        }
        .inactive-tab {
          background-color: transparent;
          color: white;
          border: 1px solid #8db600;
        }
      `}</style>
    </div>
  );
};

export default Register;
