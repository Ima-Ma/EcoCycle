// components/MyWalletCard.jsx
import React, { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const MyWalletCard = () => {
  const [profit, setProfit] = useState(0);

  useEffect(() => {
    // --- WasteReq Listener ---
    const wasteReqQuery = query(
      collection(db, "WasteReq"),
      where("pickup", "==", true)
    );

    const unsubscribeWaste = onSnapshot(wasteReqQuery, (snapshot) => {
      // Profit = count * 300
      const wasteProfit = snapshot.size * 300;

      // --- CompanyReq Listener ---
      const companyReqQuery = query(
        collection(db, "CompanyReq"),
        where("status", "==", "AdminApproved")
      );

      const unsubscribeCompany = onSnapshot(companyReqQuery, (snapshot2) => {
        let companyProfit = 0;
        snapshot2.forEach((doc) => {
          const data = doc.data();
          companyProfit += data?.admin_profit ? Number(data.admin_profit) : 0;
        });

        // Final Profit = WasteReq + CompanyReq
        setProfit(wasteProfit + companyProfit);
      });

      return () => unsubscribeCompany();
    });

    return () => unsubscribeWaste();
  }, []);

  return (
    <div style={cardWrapperStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <span style={companyStyle}>
            <img src="../Eco.png" height={40} alt="" />
          </span>
          <span style={chipStyle}></span>
        </div>

        <div style={balanceSection}>
          <div style={labelStyle}>Profit</div>
          <div style={amountStyle}>PKR {profit.toLocaleString()}</div>
        </div>

        <div style={cardNumberStyle}>**** **** **** 4821</div>
        <div style={cardFooter}>
          <span style={visaStyle}>VISA</span>
          <span style={expiryStyle}>Profit : August</span>
        </div>
      </div>
    </div>
  );
};

// ---------- Styles ----------
const cardWrapperStyle = {
  backgroundColor: "#070a11",
  color: "#fff",
  padding: "19px ",
  fontSize: "0.9rem",
  boxShadow: "0 0 10px rgba(0,0,0,0.3)",
  borderRadius: "12px",
  height: "120px",
};

const cardStyle = {
  background: "rgba(255, 255, 255, 0.1)",
  borderRadius: "16px",
  padding: "20px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
  backdropFilter: "blur(14px)",
  color: "white",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  transition: "transform 0.3s ease",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const companyStyle = {
  fontSize: "1.2rem",
  fontWeight: "bold",
};

const chipStyle = {
  width: "40px",
  height: "30px",
  backgroundColor: "#8db600",
  borderRadius: "6px",
  opacity: 0.7,
};

const balanceSection = {
  marginTop: "10px",
};

const labelStyle = {
  fontSize: "0.8rem",
  color: "#ddd",
};

const amountStyle = {
  fontSize: "1.8rem",
  fontWeight: "bold",
};

const cardNumberStyle = {
  letterSpacing: "3px",
  marginTop: "20px",
  fontSize: "1.2rem",
};

const cardFooter = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: "10px",
};

const visaStyle = {
  fontSize: "1.3rem",
  fontWeight: "bold",
  color: "#8db600"
};

const expiryStyle = {
  fontSize: "0.75rem",
  color: "#ccc",
};

export default MyWalletCard;
