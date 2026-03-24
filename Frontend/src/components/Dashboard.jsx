import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import { FiTrendingUp, FiStar, FiZap } from "react-icons/fi";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";
import { FaReact, FaPalette, FaUserTie, FaLaptopCode } from "react-icons/fa";
import { SiPython } from "react-icons/si";
import { MdDesignServices } from "react-icons/md";

const iconMap = {
  react: <FaReact />,
  design: <FaPalette />,
  python: <SiPython />,
  mentor: <FaUserTie />,
  dev: <FaLaptopCode />,
  ui: <MdDesignServices />,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      if (!token) {
        navigate("/login");
        return;
      }

      const userRes = await fetch("/api/user/me", {
        method: "GET",
        credentials: "include",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (userRes.status === 401) {
        navigate("/login");
        return;
      }

      const userData = await userRes.json();
      console.log(userData);
      setUser(userData);

      const exploreRes = await fetch("/api/user/explore", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const exploreData = await exploreRes.json();
      setMatches(Array.isArray(exploreData) ? exploreData : []);

      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <>
      <div className="dashboard">
        <div className="main">

          <div className="topbar">
            <input
              className="search"
              placeholder="Search skills, people, or sessions..."
            />
            <div className="mail">✉</div>
          </div>

          <div className="content">
            <div className="header">
              <span>Welcome back {user ? user.username : "..."} 👋</span>
            </div>

            {/* CREDIT CARD */}
            <div className="credit-card">
              <div>
                <p className="label">Available Credits</p>
                <h1>
                  {user ? user.credits : "..."} <span>credits</span>
                </h1>
                <p className="subtext">
                  Use credits to learn new skills from expert mentors
                </p>
              </div>
              <div className="icon-circle">✦</div>
            </div>

            {/* STATS */}
            <div className="stats">

              <div className="stat-card">
                <div>
                  <p>Skills Learned</p>
                  <h2>{loading ? "..." : user?.skillsLearn?.length ?? 0}</h2>
                </div>
                <div className="icon purple">
                  <FiTrendingUp />
                </div>
              </div>

              <div className="stat-card">
                <div>
                  <p>Skills Taught</p>
                  <h2>{loading ? "..." : user?.skillsTeach?.length ?? 0}</h2>
                </div>
                <div className="icon pink">
                  <FiStar />
                </div>
              </div>

              <div className="stat-card">
                <div>
                  <p>Total Sessions</p>
                  <h2>{loading ? "..." : user?.sessionsCompleted ?? 0}</h2>
                </div>
                <div className="icon blue">
                  <FiZap />
                </div>
              </div>

            </div>

            {/* RECOMMENDED — based on skillsLearn */}
            <section className="recommended">
              <h2>Recommended for You</h2>
              <div className="rec-grid">
                {!user?.skillsLearn?.length ? (
                  <p>No recommendations yet</p>
                ) : (
                  user.skillsLearn.map((skill, i) => (
                    <div className="rec-card" key={i}>
                      <div className="rec-icon">
                        {iconMap[skill.toLowerCase()] || "⭐"}
                      </div>
                      <h3>{skill}</h3>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* TOP MATCHES */}
            <section className="top-matches">
              <div className="section-header">
                <h2>Top Matches</h2>
                <span className="view-all">View All →</span>
              </div>

              <div className="match-grid">
                {matches.length === 0 ? (
                  <p>No matches found</p>
                ) : (
                  matches.map((m, i) => (
                    <div className="match-card" key={i}>
                      <div className="match-badge">{m.match}% match</div>

                      <div className="avatar blue">👤</div>

                      <h3>{m.name}</h3>

                      <div className="tags">
                        {m.skills?.map((skill, idx) => (
                          <span key={idx}>{skill}</span>
                        ))}
                      </div>

                      <button
                        className="request-btn"
                        onClick={() =>
                          fetch(`/api/session/request/`, {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            credentials: "include",
                            body: JSON.stringify({
                              teacherId: m.id,
                              skill: m.skills?.[0] || "",
                            }),
                          })
                            .then((r) => r.json())
                            .then((d) => alert(d.message))
                            .catch(console.error)
                        }
                      >
                        Request Session
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}