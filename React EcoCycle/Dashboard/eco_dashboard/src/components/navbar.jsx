import React from "react";
import { Bell, MessageCircle, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  // ✅ Get user from localStorage
  const storedUser = JSON.parse(localStorage.getItem("adminUser")) || {};
  const { name = "Guest", email = "", avatar } = storedUser;

  const handleLogout = () => {
    localStorage.removeItem("adminUser"); // clear user data
    navigate("/admin-login"); // redirect to login
  };

  return (
    <nav
      className="navbar navbar-expand-lg py-3"
      style={{
        backgroundColor: "#070a11",
        borderBottom: "1px solid #2a2a2a",
      }}
    >
      <div
        className="container-lg d-flex justify-content-between align-items-center"
        style={{ maxWidth: "1400px" }}
      >
        {/* Left Side Placeholder */}
        <div />

        {/* Right Side */}
        <div className="d-flex align-items-center gap-4">
          {/* Notifications */}
          {/* <div className="position-relative">
            <Bell className="text-white cursor-pointer" />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-main">
              3
            </span>
          </div> */}

          {/* Messages */}
          {/* <div className="position-relative">
            <MessageCircle className="text-white cursor-pointer" />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-main">
              2
            </span>
          </div> */}

          {/* Settings */}
          <Settings className="text-white cursor-pointer" />

          {/* User Dropdown */}
          <div className="dropdown">
            <div
              className="d-flex align-items-center gap-2 dropdown-toggle text-white"
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <img
                src={
                  avatar ||
                  "https://t3.ftcdn.net/jpg/05/53/79/60/360_F_553796090_XHrE6R9jwmBJUMo9HKl41hyHJ5gqt9oz.jpg"
                }
                alt="user"
                className="rounded-circle"
                style={{ width: "35px", height: "35px", objectFit: "cover" }}
              />
              <div className="text-start">
                <div style={{ fontSize: "14px", fontWeight: 600 }}>{name}</div>
                <div style={{ fontSize: "12px" }} className="text-secondary">
                  {email}
                </div>
              </div>
            </div>
            <ul className="dropdown-menu dropdown-menu-end bg-dark border-0">
              <li>
                <a className="dropdown-item text-white bg-dark" href="#">
                  Profile
                </a>
              </li>
              <li>
                <a className="dropdown-item text-white bg-dark" href="#">
                  Settings
                </a>
              </li>
              <li>
                <hr className="dropdown-divider bg-secondary" />
              </li>
              <li>
                <button
                  className="dropdown-item text-danger bg-dark"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
