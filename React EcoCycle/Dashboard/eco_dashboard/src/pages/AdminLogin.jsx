import React, { useState } from "react";
import { db } from "../firebase/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaLock,
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaRecycle,
} from "react-icons/fa";
import Swal from "sweetalert2";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      let isAuthenticated = false;
      let loggedInUser = null;

      querySnapshot.forEach((doc) => {
        const user = doc.data();
        if (user.Email === email && user.Password === password) {
          isAuthenticated = true;
          loggedInUser = user;
        }
      });

      if (isAuthenticated && loggedInUser) {
        localStorage.setItem(
          "adminUser",
          JSON.stringify({
            email: loggedInUser.Email,
            name: loggedInUser.Name || "Admin",
            role: loggedInUser.Role || "Super Admin",
          })
        );

        // ✅ SweetAlert2 Success Popup
        Swal.fire({
          title: "Login Successful 🎉",
          text: `Welcome back, ${loggedInUser.Name || "Admin"}!`,
          icon: "success",
          confirmButtonColor: "#0f0",
          background: "#111",
          color: "#fff",
        }).then(() => {
          navigate("/main");
        });
      } else {
        setError("Invalid Email or Password");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Something went wrong. Try again!");
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #0f0f0f, #1a1a1a)",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "380px",
          padding: "35px",
          borderRadius: "15px",
          backgroundColor: "#111",
          boxShadow: "0 0 25px rgba(0,0,0,0.6)",
          color: "#fff",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "25px",
            fontSize: "22px",
            fontWeight: "bold",
            letterSpacing: "1px",
            whiteSpace: "nowrap",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <FaRecycle style={{ color: "#0f0" }} /> EcoCycle Admin Login
        </h2>

        {error && (
          <div
            style={{
              backgroundColor: "#dc3545",
              color: "white",
              padding: "10px",
              borderRadius: "8px",
              marginBottom: "15px",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          {/* Email */}
          <div style={{ marginBottom: "18px", position: "relative" }}>
            <FaUser
              style={{
                position: "absolute",
                top: "50%",
                left: "12px",
                transform: "translateY(-50%)",
                color: "#888",
              }}
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email"
              required
              style={{
                width: "100%",
                padding: "12px 12px 12px 40px",
                borderRadius: "8px",
                border: "1px solid #444",
                backgroundColor: "#000",
                color: "#fff",
                fontSize: "14px",
                outline: "none",
                transition: "0.3s",
              }}
              onFocus={(e) => (e.target.style.border = "1px solid #0f0")}
              onBlur={(e) => (e.target.style.border = "1px solid #444")}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: "18px", position: "relative" }}>
            <FaLock
              style={{
                position: "absolute",
                top: "50%",
                left: "12px",
                transform: "translateY(-50%)",
                color: "#888",
              }}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              required
              style={{
                width: "100%",
                padding: "12px 12px 12px 40px",
                borderRadius: "8px",
                border: "1px solid #444",
                backgroundColor: "#000",
                color: "#fff",
                fontSize: "14px",
                outline: "none",
                transition: "0.3s",
              }}
              onFocus={(e) => (e.target.style.border = "1px solid #0f0")}
              onBlur={(e) => (e.target.style.border = "1px solid #444")}
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "12px",
              backgroundColor: "#0f0",
              color: "#000",
              fontWeight: "bold",
              fontSize: "16px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              transition: "0.3s",
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = "#fff";
              e.target.style.color = "#111";
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = "#0f0";
              e.target.style.color = "#000";
            }}
          >
            Login
          </button>
        </form>

        {/* Social Icons */}
        <div
          style={{
            textAlign: "center",
            marginTop: "20px",
            fontSize: "14px",
            color: "#aaa",
          }}
        >
          <p>Or connect with</p>
          <div
            style={{ display: "flex", justifyContent: "center", gap: "15px" }}
          >
            <a href="#" style={{ color: "#3b5998", fontSize: "20px" }}>
              <FaFacebook />
            </a>
            <a href="#" style={{ color: "#E1306C", fontSize: "20px" }}>
              <FaInstagram />
            </a>
            <a href="#" style={{ color: "#1DA1F2", fontSize: "20px" }}>
              <FaTwitter />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
