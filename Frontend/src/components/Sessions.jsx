import "./Sessions.css";
import { Calendar, Clock, Video, CheckCircle, ExternalLink } from "lucide-react";
import { FiSearch } from "react-icons/fi";
import Footer from "./Footer";
import { useEffect, useState } from "react";

export default function Sessions() {
    const [activeSessions, setActiveSessions] = useState([]);
    const [completedSessions, setCompletedSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("token");

    const fetchSessions = async () => {
        try {
            const [activeRes, completedRes] = await Promise.all([
                fetch("/api/session/active", {
                    headers: { Authorization: `Bearer ${token}` },
                    credentials: "include",
                }),
                fetch("/api/session/completed", {
                    headers: { Authorization: `Bearer ${token}` },
                    credentials: "include",
                }),
            ]);

            const activeData = await activeRes.json();
            console.log(activeData);
            const completedData = await completedRes.json();
            console.log(completedData);

            setActiveSessions(Array.isArray(activeData) ? activeData : []);
            setCompletedSessions(Array.isArray(completedData) ? completedData : []);
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSessions();
    }, []);
   

    return (
        <>
            <div className="sessions-page">
                <div className="sessions-container">

                    {/* HEADER */}
                    <h1>Sessions</h1>
                    <p className="subtitle">Manage your learning and teaching sessions</p>
                    <div className="topbar">
                        <div className="search">
                            <FiSearch />
                            <input placeholder="Search skills, people, or sessions..." />
                        </div>
                    </div>

                    {/* ACTIVE SESSIONS */}
                    <h2 className="section-title">Active Sessions</h2>

                    <div className="active-grid">
                        {loading ? (
                            <p>Loading...</p>
                        ) : activeSessions.length === 0 ? (
                            <p>No active sessions</p>
                        ) : (
                            activeSessions.map((session, i) => (
                                <div className="session-card" key={i}>

                                    <div className="session-top">
                                        <div className="session-user">
                                            <div className="avatar">👤</div>
                                            <div className="user-info">
                                                <h3>{session.name}</h3>
                                                <p>{session.skill}</p>
                                            </div>
                                        </div>

                                        <div className={`badge ${session.role?.toLowerCase()}`}>
                                            {session.role}
                                        </div>
                                    </div>

                                    <div className="session-details">
                                        <div className="detail-item">
                                            <Calendar size={16} />
                                            <span>{session.time}</span>
                                        </div>
                                        <div className="detail-item">
                                            <Clock size={16} />
                                            <span>{session.duration}</span>
                                        </div>
                                    </div>

                                    {session.meetingLink && (
                                        <button
                                          className="meeting-btn"
                                          onClick={async () => {
                                            try {
                                              const token = localStorage.getItem("token");
                                              const resp = await fetch(`/api/session/join/${session.id}`, {
                                                method: "PUT",
                                                credentials: "include",
                                                headers: {
                                                  Authorization: `Bearer ${token}`
                                                }
                                              });

                                              if (!resp.ok) {
                                                const err = await resp.json();
                                                throw new Error(err.message || "Unable to join session");
                                              }

                                              window.open(session.meetingLink, "_blank");
                                            } catch (err) {
                                              console.error(err);
                                              alert(err.message || "Failed to join session");
                                            }
                                          }}
                                        >
                                            <Video size={18} />
                                            Join Meeting
                                        </button>
                                    )}

                                    {session.meetingLink && (
                                        <div className="meeting-link">
                                            <ExternalLink size={14} />
                                            <span>{session.meetingLink}</span>
                                        </div>
                                    )}

                                </div>
                            ))
                        )}
                    </div>

                    {/* COMPLETED SESSIONS */}
                    <h2 className="section-title">Completed Sessions</h2>

                    <div className="completed-list">
                        {loading ? (
                            <p>Loading...</p>
                        ) : completedSessions.length === 0 ? (
                            <p>No completed sessions</p>
                        ) : (
                            completedSessions.map((item, i) => (
                                <div key={i} className="completed-card">
                                    <div className="left">
                                        <div className="avatar small">👤</div>
                                        <div>
                                            <div className="title-row">
                                                <h3>{item.skill}</h3>
                                                <CheckCircle size={16} className="check" />
                                            </div>
                                            <p>with {item.name} • {item.time} • {item.duration}</p>
                                        </div>
                                    </div>

                                    <div className="right">
                                        <span className={`status ${item.status?.toLowerCase()}`}>
                                            {item.status}
                                        </span>
                                        <div className="stars">
                                            {[...Array(5)].map((_, index) => (
                                                <span key={index}>
                                                    {index < (item.rating || 0) ? "★" : "☆"}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* STATS */}
                    <div className="stats">
                        <div className="stat-card">
                            <p>Total Sessions</p>
                            <h3>{loading ? "..." : activeSessions.length + completedSessions.length}</h3>
                            <span>All time</span>
                        </div>

                        <div className="stat-card">
                            <p>Active</p>
                            <h3>{loading ? "..." : activeSessions.length}</h3>
                            <span>In progress</span>
                        </div>

                        <div className="stat-card">
                            <p>Completed</p>
                            <h3>{loading ? "..." : completedSessions.length}</h3>
                            <span>All time</span>
                        </div>
                    </div>

                </div>
            </div>
            <Footer />
        </>
    );
}