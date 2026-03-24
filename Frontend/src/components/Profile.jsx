import "./Profile.css";
import Footer from "./Footer";
import { useEffect, useState } from "react";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    username: "",
    bio: "",
    skillsTeach: "",
    skillsLearn: "",
  });

  const token = localStorage.getItem("token");

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/user/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUser(data);
      setForm({
        username: data.username || "",
        bio: data.bio || "",
        skillsTeach: data.skillsTeach?.join(", ") || "",
        skillsLearn: data.skillsLearn?.join(", ") || "",
      });

      if (data?._id) {
        const revRes = await fetch(`/api/review/${data._id}`);
        const revData = await revRes.json();
        setReviews(Array.isArray(revData) ? revData : []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch("/api/user/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({
          username: form.username,
          bio: form.bio,
          skillsTeach: form.skillsTeach.split(",").map((s) => s.trim()).filter(Boolean),
          skillsLearn: form.skillsLearn.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        setEditing(false);
        alert("Profile updated successfully!");
      } else {
        alert(data.msg || "Error updating profile");
      }
      setUser(data);
      setEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <>
      <div className="profile-page">

        {/* HEADER */}
        <div className="profile-header">
          <div>
            <h1>Profile</h1>
            <p>Manage your skills and preferences</p>
          </div>
          <button className="edit-btn" onClick={() => setEditing(!editing)}>
            ✏️ {editing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        <div className="profile-card-main">
          <div className="profile-left">

            <div className="profile-avatar">👤</div>

            <div className="profile-info">
              {editing ? (
                <>
                  <input
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    placeholder="Username"
                  />
                  <input
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Bio"
                  />
                  <input
                    value={form.skillsTeach}
                    onChange={(e) => setForm({ ...form, skillsTeach: e.target.value })}
                    placeholder="Skills You Teach (comma separated)"
                  />
                  <input
                    value={form.skillsLearn}
                    onChange={(e) => setForm({ ...form, skillsLearn: e.target.value })}
                    placeholder="Skills You Want to Learn (comma separated)"
                  />
                  <button className="edit-btn" onClick={handleUpdate}>💾 Save</button>
                </>
              ) : (
                <>
                  <h2>{user ? user.username : "..."}</h2>
                  <p>{user ? user.bio || "No bio added" : "..."}</p>

                  <div className="profile-meta">
                    <span>{user ? user.credits : "..."} Credits</span>
                    <span>{user ? user.sessionsCompleted : "..."} Sessions</span>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {/* SKILLS */}
        <div className="skills-section">

          <div className="skills-box">
            <h3>Skills I Teach</h3>
            <div className="tags green">
              {user?.skillsTeach?.length
                ? user.skillsTeach.map((s, i) => <span key={i}>{s}</span>)
                : <span>No skills added</span>}
            </div>
          </div>

          <div className="skills-box">
            <h3>Skills I Want to Learn</h3>
            <div className="tags blue">
              {user?.skillsLearn?.length
                ? user.skillsLearn.map((s, i) => <span key={i}>{s}</span>)
                : <span>No skills added</span>}
            </div>
          </div>

        </div>

        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <h2>{user?.skillsTeach?.length || 0}</h2>
            <p>Skills Taught</p>
          </div>

          <div className="stat-card">
            <h2>{user?.skillsLearn?.length || 0}</h2>
            <p>Skills Learned</p>
          </div>

          <div className="stat-card">
            <h2>{user?.credits || 0}</h2>
            <p>Credits</p>
          </div>

          <div className="stat-card">
            <h2>{user?.sessionsCompleted || 0}</h2>
            <p>Sessions Completed</p>
          </div>
        </div>

        {/* REVIEWS */}
        <div className="reviews-section">
          <h2>Reviews</h2>

          {reviews.length === 0 ? (
            <p>No reviews yet</p>
          ) : (
            reviews.map((r, i) => (
              <div className="review-card" key={i}>
                <div className="review-left">
                  <div className="avatar">👩‍💻</div>
                  <div>
                    <h4>{r.name}</h4>
                    <p className="review-text">{r.feedback}</p>
                  </div>
                </div>

                <div className="review-right">
                  {"⭐".repeat(r.rating)}
                  <span>{new Date(r.time).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          )}
        </div>

      </div>

      <Footer />
    </>
  );
}