import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Button, Card, Modal, Form } from "react-bootstrap";

const WasteRequest = () => {
  const [requests, setRequests] = useState([]);
  const [companyReqs, setCompanyReqs] = useState([]);
  const [approvedReqs, setApprovedReqs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState({
    totalPayable: 0,
    pickupProfit: 0,
    approvedProfit: 0,
    totalProfit: 0,
    totalRequests: 0,
    approvedCount: 0,
  });

  const [offerInputs, setOfferInputs] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [showApprovedModal, setShowApprovedModal] = useState(false);
  const [editOffers, setEditOffers] = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  // Month selection (default current month)
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
  });

  // 🔹 Helper: normalize timestamp
  const toDateSafe = (val) => {
    if (!val) return null;
    if (val.toDate) return val.toDate();
    if (val instanceof Date) return val;
    return new Date(val);
  };

  const isInSelectedMonth = (val) => {
    const date = toDateSafe(val);
    if (!date || isNaN(date)) return false;
    const [year, month] = selectedMonth.split("-");
    return (
      date.getFullYear() === Number(year) &&
      date.getMonth() + 1 === Number(month)
    );
  };

  // Fetch WasteReq
  const fetchRequests = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "WasteReq"));
     const data = querySnapshot.docs.map((doc) => {
  const d = doc.data();
  return {
    id: doc.id,
    ...d,
    createdAt: d.createdAt || d.created_at, // ✅ add this
  };
});


      const filtered = data.filter((item) => isInSelectedMonth(item.createdAt));

      const totalPayable = filtered.reduce(
        (acc, item) => acc + (item.total_amount || 0),
        0
      );
      const pickupProfit = filtered.reduce(
        (acc, item) => acc + (item.pickup ? 300 : 0),
        0
      );

      setRequests(filtered);

      setSummary((prev) => ({
        ...prev,
        totalPayable,
        pickupProfit,
        totalRequests: filtered.length,
        totalProfit: pickupProfit + prev.approvedProfit,
      }));
      console.log("Raw WasteReq data:", data);

    } catch (error) {
      console.error("Error fetching WasteReq:", error);
    }
    setLoading(false);
  };

  // Fetch CompanyReq
  const fetchCompanyReqs = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "CompanyReq"));
      const data = querySnapshot.docs.map((doc) => {
  const d = doc.data();
  return {
    id: doc.id,
    ...d,
    createdAt: d.createdAt || d.created_at, // ✅ add this
  };
});


      const filtered = data.filter((item) => isInSelectedMonth(item.createdAt));

      const normal = filtered.filter((req) => req.status !== "AdminApproved");
      const approved = filtered.filter((req) => req.status === "AdminApproved");

      setCompanyReqs(normal);
      setApprovedReqs(approved);

      const edits = {};
      normal.forEach((req) => {
        edits[req.id] = req.offer_amount;
      });
      setEditOffers(edits);

      const approvedProfit = approved.reduce(
        (acc, item) => acc + (item.admin_profit || 0),
        0
      );

      setSummary((prev) => ({
        ...prev,
        approvedCount: approved.length,
        approvedProfit,
        totalProfit: prev.pickupProfit + approvedProfit,
      }));
    } catch (error) {
      console.error("Error fetching CompanyReq:", error);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchRequests();
    fetchCompanyReqs();
  }, [selectedMonth]);

  const handleOfferChange = (id, value) => {
    setOfferInputs((prev) => ({ ...prev, [id]: value }));
  };

  const handlePostCompanyReq = async (req) => {
    if (!offerInputs[req.id]) {
      alert("Please enter offer amount first!");
      return;
    }
    try {
      await addDoc(collection(db, "CompanyReq"), {
        user_id: req.id,
        user_name: req.user_name,
        email: req.email,
        category: req.category,
        quantity: req.quantity,
        total_amount: req.total_amount,
        admin_profit: req.pickup ? 500 : 0,
        offer_amount: Number(offerInputs[req.id]),
        status: "Pending",
        createdAt: new Date(),
      });
      alert("Company request posted successfully!");
      fetchCompanyReqs();
    } catch (err) {
      console.error("Error posting company request:", err);
      alert("Failed to post company request!");
    }
  };

  const handleUpdateCompanyReq = async (reqId) => {
    try {
      const reqRef = doc(db, "CompanyReq", reqId);
      await updateDoc(reqRef, {
        offer_amount: Number(editOffers[reqId]),
      });
      alert("Offer updated successfully!");
      fetchCompanyReqs();
    } catch (err) {
      console.error("Error updating company request:", err);
      alert("Failed to update company request!");
    }
  };

  const handleDeleteCompanyReq = async (reqId) => {
    try {
      await deleteDoc(doc(db, "CompanyReq", reqId));
      alert("Company request deleted!");
      fetchCompanyReqs();
    } catch (err) {
      console.error("Error deleting company request:", err);
      alert("Failed to delete company request!");
    }
  };
const getMonthName = (date) => {
  if (!(date instanceof Date)) return "";
  const options = { month: "long", year: "numeric" };
  return date.toLocaleDateString("en-US", options); // e.g., "August 2025"
};

const filteredRequests = requests.filter((req) => {
  if (!searchQuery) return true; // show all if no search
  return (
    req.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );
});

  return (
    <div
      className="container-fluid"
      style={{
        padding: "40px",
        color: "white",
        backgroundColor: "#070a11",
        minHeight: "100vh",
      }}
    >
<div
  className="d-flex align-items-center justify-content-between mb-4"
  style={{ flexWrap: "wrap", width: "100%" }}
>
  {/* Heading + Punchline */}
  <div style={{ color: "white", flex: 1, minWidth: "250px" }}>
    <h3 style={{ margin: 0, fontSize: "1.8rem" }}>
      {selectedMonth ? getMonthName(new Date(selectedMonth)) : "Select Month"}
    </h3>
    <p style={{ margin: 0, fontSize: "1rem", opacity: 0.8 }}>
      📊 Analytics for {selectedMonth ? getMonthName(new Date(selectedMonth)) : "selected month"} Waste
    </p>
  </div>

  {/* Calendar + Month Picker */}
  <div
    className="d-flex flex-column align-items-end"
    style={{ flex: 1, minWidth: "250px" }}
  >
    <span style={{ color: "#aaa", marginBottom: "5px", fontSize: "0.9rem" }}>
      Select Month
    </span>
    <div className="d-flex align-items-center">
      <i
        className="bi bi-calendar"
        style={{ fontSize: "1.5rem", color: "white", marginRight: "10px" }}
      ></i>
      <input
        type="month"
        value={selectedMonth}
        onChange={(e) => setSelectedMonth(e.target.value)}
        style={{
          width: "220px",
          maxWidth: "100%",
          backgroundColor: "black",
          color: "white",
          border: "1px solid #555",
          padding: "5px 10px",
        }}
      />
    </div>
  </div>
</div>


      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <Card className="p-3 text-center text-white shadow-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <h5>Total Requests</h5>
            <h3>{summary.totalRequests}</h3>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="p-3 text-center text-white shadow-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <h5>Total Payable (to Users)</h5>
            <h3>{summary.totalPayable} PKR</h3>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="p-3 text-center text-white shadow-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <h5>Approved Requests</h5>
            <h3>{summary.approvedCount}</h3>
          </Card>
        </div>
        <div className="col-md-3">
          <Card className="p-3 text-center text-white shadow-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <h5>Profit from Pickup Charges</h5>
            <h3>{summary.pickupProfit} PKR</h3>
          </Card>
        </div>
        <div className="col-md-3 mt-3">
          <Card className="p-3 text-center text-white shadow-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <h5>Profit from Approved by Company</h5>
            <h3>{summary.approvedProfit} PKR</h3>
          </Card>
        </div>
        <div className="col-md-3 mt-3">
          <Card className="p-3 text-center text-white shadow-lg" style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <h5>Total Profit from Waste Contracts</h5>
            <h3>{summary.totalProfit} PKR</h3>
          </Card>
        </div>
      </div>

      {/* Buttons + Search */}
      <div className="d-flex align-items-center mb-3">
        <Button variant="success" className="me-3" onClick={() => setShowModal(true)}>
          View Company Requests
        </Button>
        <Button variant="danger" className="me-3" onClick={() => setShowApprovedModal(true)}>
          View Approved Requests
        </Button>
        <Form.Control
          type="text"
          placeholder="Search by name, email, category"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
          style={{
            maxWidth: "550px",
            backgroundColor: "black",
            color: "white",
            border: "1px solid #555",
          }}
        />
        <style>{`.search-input::placeholder { color: white; opacity: 0.8; }`}</style>
      </div>

      {/* Waste Requests Table */}
      {loading ? (
        <p>Loading...</p>
      ) : filteredRequests.length > 0 ? (
        <div style={{ overflowX: "auto" }}>
          <table className="table table-dark table-striped table-hover text-center align-middle shadow-lg"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Category</th>
                <th>Address</th>
                <th>Image</th>
                <th>Pickup</th>
                <th>Qty</th>
                <th>User Payable</th>
                <th>Contact</th>
                <th>Offer Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((item) => {
                const companyReq = [...companyReqs, ...approvedReqs].find(
                  (req) => req.user_id === item.id
                );
                const alreadyPosted = !!companyReq;
                const isAdminApproved = companyReq?.status === "AdminApproved";

                return (
                  <tr key={item.id}>
                    <td>{item.user_name}</td>
                    <td>{item.email}</td>
                    <td>{item.category}</td>
                    <td>{item.address}</td>
                    <td>
                      {item.image_url ? (
                        <img src={item.image_url} alt="waste"
                          style={{ width: "80px", height: "50px", objectFit: "cover", borderRadius: "6px" }} />
                      ) : "No Image"}
                    </td>
                    <td>{item.pickup ? "Yes" : "No"}</td>
                    <td>{item.quantity}</td>
                    <td>₹ {item.total_amount}</td>
                    <td>{item.contact}</td>
                    <td>
                      {alreadyPosted || isAdminApproved ? (
                        <span className="text-warning">Posted Already</span>
                      ) : (
                        <Form.Control
                          type="number"
                          placeholder="Enter offer"
                          value={offerInputs[item.id] || ""}
                          onChange={(e) => handleOfferChange(item.id, e.target.value)}
                          style={{ width: "120px", margin: "auto" }}
                        />
                      )}
                    </td>
                    <td>
                      {isAdminApproved ? (
                        <span className="text-success fw-bold">Contract Completed</span>
                      ) : (
                        <Button
                          variant="success"
                          size="sm"
                          disabled={alreadyPosted}
                          onClick={() => handlePostCompanyReq(item)}
                        >
                          Post to Company
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No Waste Requests Found</p>
      )}

      {/* CompanyReq Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered dialogClassName="modal-lg"
        contentClassName="bg-black text-light">
        <Modal.Header closeButton>
          <Modal.Title>Company Requests</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {companyReqs.length > 0 ? (
            <table className="table table-dark table-striped table-hover text-center align-middle">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>User Payable</th>
                  <th>Offer Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {companyReqs.map((req) => (
                  <tr key={req.id}>
                    <td>{req.user_name}</td>
                    <td>{req.email}</td>
                    <td>{req.category}</td>
                    <td>{req.quantity}</td>
                    <td>₹ {req.total_amount}</td>
                    <td>
                      <Form.Control
                        type="number"
                        value={editOffers[req.id] || ""}
                        onChange={(e) => setEditOffers((prev) => ({
                          ...prev, [req.id]: e.target.value,
                        }))}
                        style={{ width: "120px", margin: "auto" }}
                        disabled={req.status === "AdminApproved"}
                      />
                    </td>
                    <td>{req.status}</td>
                    <td>
                      {req.status === "AdminApproved" ? (
                        <span className="text-success fw-bold">Contract Completed</span>
                      ) : req.status === "Accepted" ? (
                        <Button variant="primary" size="sm"
                          onClick={() => (window.location.href = `/admin-approved/${req.id}`)}>
                          Proceed Further
                        </Button>
                      ) : (
                        <>
                          <Button variant="warning" size="sm" className="me-2"
                            onClick={() => handleUpdateCompanyReq(req.id)}>
                            Update
                          </Button>
                          <Button variant="danger" size="sm"
                            onClick={() => handleDeleteCompanyReq(req.id)}>
                            Delete
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No Company Requests Found</p>
          )}
        </Modal.Body>
      </Modal>

      {/* Approved Requests Modal */}
      <Modal show={showApprovedModal} onHide={() => setShowApprovedModal(false)} centered dialogClassName="modal-lg"
        contentClassName="bg-black text-light">
        <Modal.Header closeButton>
          <Modal.Title>Approved Requests</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {approvedReqs.length > 0 ? (
            <table className="table table-dark table-striped table-hover text-center align-middle">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>User Payable</th>
                  <th>Offer Amount</th>
                  <th>Admin Profit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {approvedReqs.map((req) => (
                  <tr key={req.id}>
                    <td>{req.user_name}</td>
                    <td>{req.email}</td>
                    <td>{req.category}</td>
                    <td>{req.quantity}</td>
                    <td>₹ {req.total_amount}</td>
                    <td>₹ {req.offer_amount}</td>
                    <td>₹ {req.admin_profit}</td>
                    <td>{req.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No Approved Requests Found</p>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default WasteRequest;
