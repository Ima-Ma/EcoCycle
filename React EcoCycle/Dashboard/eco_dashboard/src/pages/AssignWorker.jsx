import React, { useEffect, useState } from "react";
import { db } from "../firebase/firebaseConfig";
import { collection, getDocs, addDoc, Timestamp } from "firebase/firestore";

const AssignWorker = () => {
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [assignType, setAssignType] = useState(""); // user or ngo
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Fetch workers
  const fetchWorkers = async () => {
    const querySnapshot = await getDocs(collection(db, "workers"));
    const data = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setWorkers(data);
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  // Fetch data for modal based on type
  const fetchRequests = async (type) => {
    if (type === "user") {
      const querySnapshot = await getDocs(collection(db, "WasteReq"));
      const data = querySnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item.pickup === true);
      setRequests(data);
      setSelectedRequest(null);
    } else if (type === "ngo") {
      const querySnapshot = await getDocs(collection(db, "ngo"));
      const data = querySnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item.er_q === "accepted");
      setRequests(data);
      setSelectedRequest(null);
    }
  };

  // Assign work to worker
  const handleAssign = async () => {
    if (!selectedWorker || !assignType || !selectedRequest) {
      alert("Please select type and request!");
      return;
    }

    // Save into AssignWork collection
    await addDoc(collection(db, "AssignWork"), {
      workerId: selectedWorker.id,
      workerName: selectedWorker.WorkerName,
      type: assignType,
      requestId: selectedRequest.id,
      assigned_at: Timestamp.now(),

      // For user requests (WasteReq)
      ...(assignType === "user" && {
        user_name: selectedRequest.user_name,
        address: selectedRequest.address,
        category: selectedRequest.category,
        contact: selectedRequest.contact,
        total_amount: selectedRequest.total_amount,
      }),

      // For NGO requests
      ...(assignType === "ngo" && {
        ngo_name: selectedRequest.ngo_name,
        address: selectedRequest.address,
        category: selectedRequest.category,
        contact: selectedRequest.contact,
      }),
    });

    alert("Work assigned successfully!");
    setShowModal(false);
    setAssignType("");
    setRequests([]);
    setSelectedRequest(null);
  };

  return (
    <div
      className="container"
      style={{ padding: "30px", color: "white", backgroundColor: "#070a11" }}
    >
      
<h3 style={{ marginBottom: "20px" }}>  Assign Work for Worker</h3>
      <div style={{ overflowX: "auto" }}>
        <table
          className="table table-dark table-bordered table-striped"
          style={{ textAlign: "center" }}
        >
          <thead>
            <tr>
              <th>Worker Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Assign</th>
            </tr>
          </thead>
          <tbody>
            {workers.length > 0 ? (
              workers.map((worker) => (
                <tr key={worker.id}>
                  <td>{worker.WorkerName}</td>
                  <td>{worker.email}</td>
                  <td>{worker.status}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        setSelectedWorker(worker);
                        setShowModal(true);
                      }}
                    >
                      Assign Work
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No Workers Found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="modal"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "#1a1d29",
              padding: "20px",
              borderRadius: "8px",
              width: "600px",
            }}
          >
            <h4>Assign Work to {selectedWorker?.WorkerName}</h4>

            {/* Type selection */}
            <div style={{ marginBottom: "15px" }}>
              <label>
                <input
                  type="radio"
                  name="assignType"
                  value="user"
                  checked={assignType === "user"}
                  onChange={(e) => {
                    setAssignType(e.target.value);
                    fetchRequests("user");
                  }}
                />{" "}
                Pick & Drop (Users)
              </label>
              <br />
              <label>
                <input
                  type="radio"
                  name="assignType"
                  value="ngo"
                  checked={assignType === "ngo"}
                  onChange={(e) => {
                    setAssignType(e.target.value);
                    fetchRequests("ngo");
                  }}
                />{" "}
                Pick & Drop (NGO)
              </label>
            </div>

            {/* Show requests */}
            {requests.length > 0 ? (
              <select
                className="form-control"
                value={selectedRequest?.id || ""}
                onChange={(e) => {
                  const req = requests.find((r) => r.id === e.target.value);
                  setSelectedRequest(req);
                }}
              >
                <option value="">Select Request</option>
                {requests.map((req) => (
                  <option key={req.id} value={req.id}>
                    {assignType === "user" ? req.user_name : req.ngo_name}
                  </option>
                ))}
              </select>
            ) : (
              <p style={{ color: "white" }}>No data found</p>
            )}

            {/* Buttons */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "15px",
                gap: "10px",
              }}
            >
              <button
                className="btn btn-secondary"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              {requests.length > 0 && selectedRequest && (
                <button className="btn btn-success" onClick={handleAssign}>
                  Assign
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignWorker;
