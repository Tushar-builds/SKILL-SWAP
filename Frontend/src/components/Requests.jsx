import React, { useEffect, useState } from "react";
import "./Requests.css";
import { FiSearch } from "react-icons/fi";
import Footer from "./Footer";


function Requests() {
    const [incoming, setIncoming] = useState([]);
    const [sent, setSent] = useState([]);
    const [loading, setLoading] = useState(true);

    // 🔹 FETCH
    useEffect(() => {
        fetchRequests();

        // 🔥 optional real-time polling
        const interval = setInterval(fetchRequests, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("/api/session/requests", {
                headers: { Authorization: `Bearer ${token}` },
                credentials: "include"
            });
            const data = await res.json();

            console.log("REQUESTS:", data);

            setIncoming(data.incoming || []);
            setSent(data.sent || []);
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAccept = async (sessionId) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`/api/session/accept/${sessionId}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
                credentials: "include"
            });
            const data = await res.json();
            if (res.ok) {
                alert("Session accepted!");
                fetchRequests();
            } else {
                alert(data.message || "Error accepting request");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleReject = async (sessionId) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`/api/session/reject/${sessionId}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
                credentials: "include"
            });
            const data = await res.json();
            if (res.ok) {
                alert("Session rejected!");
                fetchRequests();
            } else {
                alert(data.message || "Error rejecting request");
            }
        } catch (err) {
            console.error(err);
        }
    };
    return (
        <>
            <div className="requests-layout">

                <div className="requests-main">
                    <h1 className="title">Session Requests</h1>
                    <p className="subtitle">
                        Manage your incoming and outgoing session requests
                    </p>
                    {/* TOP BAR */}
                    <div className="topbar">
                        <div className="search">
                            <FiSearch />
                            <input placeholder="Search skills, people, or sessions..." />
                        </div>
                    </div>

                    {/* TITLE */}


                    <div className="requests-grid">
                        {/* INCOMING */}
                        <div>
                            <div className="section-header">
                                <h2>Incoming Requests</h2>
                                <span className="badge">3 pending</span>
                            </div>

                            {loading ? (
                                <p>Loading...</p>
                            ) : incoming.length === 0 ? (
                                <p>No incoming requests</p>
                            ) : (
                                incoming.map((req, i) => (
                                    <div className="request-card" key={i}>
                                        <div className="card-top">
                                            <div className="user">
                                                <div className="avatar">{req.avatar || "👤"}</div>
                                                <div>
                                                    <h3>{req.name}</h3>
                                                    <p className="skill">{req.skill}</p>
                                                </div>
                                            </div>
                                            <span className="time">{req.time}</span>
                                        </div>

                                        <p className="message">{req.message}</p>

                                        <div className="card-bottom">
                                            <span className="credits">
                                                {req.credits || "+1"} credits to earn
                                            </span>

                                            <div className="actions">
                                                <button className="reject" onClick={() => handleReject(req._id)}>✕</button>
                                                <button className="accept" onClick={() => handleAccept(req._id)}>✓ Accept</button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* SENT */}
                        <div>
                            <div className="section-header">
                                <h2>Sent Requests</h2>
                                <span className="badge purple">3 total</span>
                            </div>

                            {loading ? (
                                <p>Loading...</p>
                            ) : sent.length === 0 ? (
                                <p>No sent requests</p>
                            ) : (
                                sent.map((req, i) => (
                                    <div className="request-card" key={i}>
                                        <div className="card-top">
                                            <div className="user">
                                                <div className="avatar">{req.avatar || "👤"}</div>
                                                <div>
                                                    <h3>{req.name}</h3>
                                                    <p className="skill">{req.skill}</p>
                                                </div>
                                            </div>
                                            <span className="time">{req.time}</span>
                                        </div>

                                        <p className="message">{req.message}</p>

                                        <div className="waiting">
                                            ⏳ {req.status || "Waiting for response..."}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <Footer></Footer>

        </>

    );
}

export default Requests;