import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { FaTrash, FaPaperPlane } from "react-icons/fa";
import "../css/ChatBox.css";

const AdminChat = () => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [otherUserOnline, setOtherUserOnline] = useState(false);

  const adminId = "admin_1";

  // Read from URL query
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const userType = params.get("userType") || "worker"; // worker or seller

  const otherUserId = `${userType}_1`;
  const chatId = `${otherUserId}_${adminId}`;

  // Set admin online
  useEffect(() => {
    const statusRef = doc(db, "status", adminId);
    setDoc(statusRef, { online: true });
    return () => {
      setDoc(statusRef, { online: false });
    };
  }, []);

  // Listen to other user's online status
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "status", otherUserId), (snapshot) => {
      if (snapshot.exists()) {
        setOtherUserOnline(snapshot.data().online || false);
      }
    });
    return () => unsub();
  }, [userType]);

  // Fetch messages and mark as seen
  useEffect(() => {
    const msgRef = collection(db, "chats", chatId, "messages");
    const q = query(msgRef, orderBy("timestamp", "asc"));

    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        msgs.push({ id: docSnap.id, ...data });
      });

      // Mark as seen if message from the other user
      msgs.forEach((msg) => {
        if (msg.sender === userType && msg.status !== "seen") {
          updateDoc(doc(db, "chats", chatId, "messages", msg.id), {
            status: "seen",
          });
        }
      });

      setMessages(msgs);
    });

    return () => unsub();
  }, [userType]);

  // Send message
  const sendMessage = async () => {
    if (!message.trim()) return;
    const msgRef = collection(db, "chats", chatId, "messages");

    await addDoc(msgRef, {
      sender: "admin",
      message,
      timestamp: serverTimestamp(),
      status: "sent",
      isDeleted: false,
    });

    setMessage("");
  };

  // Delete message
  const deleteMessage = async (id) => {
    await updateDoc(doc(db, "chats", chatId, "messages", id), {
      isDeleted: true,
      message: "",
    });
  };

  // Clear only admin's messages
  const clearChat = async () => {
    const msgRef = collection(db, "chats", chatId, "messages");
    const snapshot = await getDocs(msgRef);
    snapshot.forEach(async (docSnap) => {
      const data = docSnap.data();
      if (data?.sender === "admin") {
        await deleteDoc(docSnap.ref);
      }
    });
  };

  return (
    <div className="chat-container">
      <div className="chat-box">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-user">
            <img
              src="https://www.vhv.rs/dpng/d/421-4212514_user-icon-round-png-png-download-user-round.png"
              alt={userType}
            />
            <div>
              <h4>{userType === "worker" ? "Worker Chat" : "Seller Chat"}</h4>
              <span className={otherUserOnline ? "online" : "offline"}>
                {otherUserOnline ? "Online" : "Offline"}
              </span>
            </div>
          </div>
          <button
            className="delete-btn"
            onClick={clearChat}
            title="Clear my messages"
          >
            <FaTrash />
          </button>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg) => {
            const isMe = msg.sender === "admin";
            const isDeleted = msg.isDeleted;
            return (
              <div
                key={msg.id}
                className={`message-row ${isMe ? "right" : "left"}`}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if (isMe && !isDeleted) deleteMessage(msg.id);
                }}
              >
                <div className={`message-bubble ${isMe ? "admin-msg" : "worker-msg"}`}>
                  <p>
                    {isDeleted
                      ? isMe
                        ? "You deleted this message"
                        : "This message was deleted"
                      : msg.message}
                  </p>
                  <small>
                    {msg.timestamp?.toDate
                      ? new Date(msg.timestamp.toDate()).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                    {isMe && !isDeleted && (
                      <span className="ticks">
                        {msg.status === "sent" && "✓"}
                        {msg.status === "delivered" && "✓✓"}
                        {msg.status === "seen" && (
                          <span className="seen">✓✓</span>
                        )}
                      </span>
                    )}
                  </small>
                </div>
              </div>
            );
          })}
        </div>

        {/* Input */}
        <div className="chat-input">
          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage}>
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminChat;
