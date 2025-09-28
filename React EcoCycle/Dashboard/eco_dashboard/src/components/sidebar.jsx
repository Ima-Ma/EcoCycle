import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  BarChart,
  Users,
  Trophy,
  Inbox,
  Wallet,
  PlusCircle,
  Package,
  ClipboardCheck,
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { icon: <LayoutDashboard size={16} />, label: 'Dashboard', path: '/main' },
    { icon: <CreditCard size={16} />, label: 'Register', path: '/register' },
    { icon: <BarChart size={16} />, label: 'Manage Seller', path: '/manage-seller' },
    { icon: <Users size={16} />, label: 'Manage Workers', path: '/manage-workers' },
    { icon: <Trophy size={16} />, label: 'Add Competition', path: '/manage-competition' },
    { icon: <Inbox size={16} />, label: 'Manage NGO', path: '/manage-ngo' },
    // { icon: <Wallet size={16} />, label: 'My Wallet', path: '/wallet' },
    { icon: <PlusCircle size={16} />, label: 'Add Category', path: '/add-category' },
    { icon: <Package size={16} />, label: 'Seller Product', path: '/seller-product' },
    { icon: <Package size={16} />, label: 'Waste Product', path: '/waste-product' },
    { icon: <ClipboardCheck size={16} />, label: 'Manage Account', path: '/manage-adminaccount' },
    { icon: <Package size={16} />, label: 'Waste Request', path: '/waste-request' },
    { icon: <Users size={16} />, label: 'Assign Worker', path: '/assign-worker' },
    { icon: <Users size={16} />, label: 'Manage Registration', path: '/manage-registration' },









  ];

  return (
    <div
      className="d-flex flex-column justify-content-between py-3 px-2"
      style={{
        width: '180px',
        backgroundColor: '#070a11',
        minHeight: '100vh',
        borderRight: '1px solid #2a2a2a',
      }}
    >
      <div>
        {/* Logo */}
        <div className="d-flex align-items-center mb-4 ps-2">
         
          <h6>
            <img src="../Eco.png" height={35} alt="" />
          </h6>
        </div>

        {/* Menu */}
        <ul className="nav flex-column">
          {menuItems.map((item, idx) => (
            <li key={idx} className="nav-item mb-1">
              <Link
                to={item.path}
                className={`nav-link d-flex align-items-center gap-2 rounded-3 px-2 py-2 ${
                  location.pathname === item.path ? ' text-main fw-semibold' : 'text-secondary'
                }`}
                style={{ fontSize: '13.5px' }}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
           {/* Bottom Promo */}
      
      </div>

   
    </div>
  );
};

export default Sidebar;
