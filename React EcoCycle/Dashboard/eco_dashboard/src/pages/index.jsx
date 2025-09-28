import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import Navbar from '../components/navbar';
import Register from './Register';
import ManageSeller from './ManageSeller';
import ManageWorkers from './ManageWorkers';
import ManageNgos from './ManageNgos'; 
import Body from '../components/body';
import Wallet from './Wallet';
import AdminChat from '../charts/AdminChat';
import ManageCompetition from './ManageCompetition';
import AddCategory from './AddCategory';
import SellerProducts from './SellerProducts';
import WasteProduct from './WasteProduct';
import ManageAdminAccount from './ManageAdminAccount';
import WasteRequest from './WasteRequest';
import AssignWorker from './AssignWorker';
import AdminApproved from './AdminApproved';
import AdminLogin from './AdminLogin';
import ManageRegistration from './ManageRegistration';

const Index = () => {
  return (
    <Routes>
      {/* ✅ Default route → Admin Login */}
      <Route path="/" element={<Navigate to="/admin-login" replace />} />

      {/* ✅ Login page without Sidebar + Navbar */}
      <Route path="/admin-login" element={<AdminLogin />} />

      {/* ✅ All other pages with Sidebar + Navbar */}
      <Route
        path="/*"
        element={
          <div className="d-flex">
            <Sidebar />
            <div className="flex-grow-1" style={{ backgroundColor: '#1f2126', minHeight: '100vh' }}>
              <Navbar />
              <div className="p-4 text-white">
                <Routes>
                  <Route path="/main" element={<Body />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/manage-seller" element={<ManageSeller />} />
                  <Route path="/manage-workers" element={<ManageWorkers />} />
                  <Route path="/manage-ngo" element={<ManageNgos />} />
                  <Route path="/add-category" element={<AddCategory />} />
                  <Route path="/seller-product" element={<SellerProducts />} />
                  <Route path="/waste-product" element={<WasteProduct />} />
                  <Route path="/Manage-AdminAccount" element={<ManageAdminAccount />} />
                  <Route path="/Waste-Request" element={<WasteRequest />} />
                  <Route path="/Assign-Worker" element={<AssignWorker />} />
                  <Route path="/admin-approved/:id" element={<AdminApproved />} />
                  <Route path="/admin-chat" element={<AdminChat />} />
                  <Route path="/manage-competition" element={<ManageCompetition />} />
                  <Route path="/wallet" element={<Wallet />} />
                  <Route path="/manage-registration" element={<ManageRegistration/>} />


                </Routes>
              </div>
            </div>
          </div>
        }
      />
    </Routes>
  );
};

export default Index;
