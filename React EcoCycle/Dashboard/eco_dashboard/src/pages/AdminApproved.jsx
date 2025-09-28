import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Card, Button, Row, Col } from "react-bootstrap";

const AdminApproved = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const docRef = doc(db, "CompanyReq", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setData({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (err) {
        console.error("Error fetching request:", err);
      }
    };
    fetchData();
  }, [id]);

  const handleAdminApprove = async () => {
    if (window.confirm("Are you sure you want to mark this as AdminApproved?")) {
      try {
        const reqRef = doc(db, "CompanyReq", id);
        await updateDoc(reqRef, { status: "AdminApproved" });
        alert("Status updated to AdminApproved!");
        navigate("/"); // redirect back to dashboard
      } catch (err) {
        console.error("Error updating status:", err);
        alert("Failed to update status.");
      }
    }
  };

  if (!data) return <p className="text-light">Loading...</p>;

  return (
    <div
      className="container-fluid"
      style={{
        padding: "40px",
        color: "white",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #070a11, #070a11)",
      }}
    >
      <h2 className="mb-4 text-center" style={{ letterSpacing: "1px" }}>
         Company Request Details
      </h2>

      <Row className="g-4">
        {/* Company Info */}
        <Col md={6}>
          <Card
             className="p-3 text-center text-white shadow-lg"
  style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
          >
            <h4 className="mb-3 text-success">Request Information</h4>
            <p><strong>User:</strong> {data.user_name}</p>
            <p><strong>Email:</strong> {data.email}</p>
            <p><strong>Category:</strong> {data.category}</p>
            <p><strong>Quantity:</strong> {data.quantity}</p>
            <p><strong>Total Amount:</strong> ₹ {data.total_amount}</p>
            <p><strong>Offer Amount:</strong> ₹ {data.offer_amount}</p>
            <p><strong>Admin Profit:</strong> ₹ {data.admin_profit}</p>
            <p><strong>Status:</strong> 
              <span className="badge bg-success ms-2">{data.status}</span>
            </p>
   

            {data.image_url && (
              <div className="text-center mt-3">
                <img
                  src={data.image_url}
                  alt="waste"
                  style={{
                    width: "250px",
                    borderRadius: "12px",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.6)",
                  }}
                />
              </div>
            )}
          </Card>
        </Col>

        {/* NGO Info */}
        <Col md={6}>
          <Card
              className="p-3 text-center text-white shadow-lg"
  style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
          >
            <h4 className="mb-3 text-success">NGO Information</h4>
            <p><strong>NGO Name:</strong> {data.ngoData?.ngoname}</p>
            <p><strong>NGO Email:</strong> {data.ngoData?.email || "N/A"}</p>
            <p><strong>Phone:</strong> {data.ngoData?.phone}</p>
            <p><strong>NGO Address:</strong> {data.ngoData?.address}</p>
            <p><strong>NGO Status:</strong> {data.ngoData?.status}</p>
            <p><strong>NGO Type:</strong> {data.ngoData?.type}</p>
                     <p>
              <strong>Payment Date:</strong>{" "}
              {data.payment_date?.toDate
                ? data.payment_date.toDate().toLocaleString()
                : "N/A"}
            </p>
            <p><strong>Payment Method:</strong> {data.payment_method}</p>
          </Card>
        </Col>
      </Row>

      <div className="text-center mt-5">
        <Button
          variant="success"
          size="lg"
          className="px-4 py-2 shadow"
          style={{
            borderRadius: "30px",
            letterSpacing: "0.5px",
          }}
          onClick={handleAdminApprove}
        >
          ✅ Mark as Admin Approved
        </Button>
      </div>
    </div>
  );
};

export default AdminApproved;
