// ✅ FIXED + DYNAMIC Explore.jsx (backend + protected + correct fields)

import React, { useEffect, useState } from "react";
import "./Explore.css";
import { FiSearch, FiFilter } from "react-icons/fi";
import Footer from "./Footer";

function Explore() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("all");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async (q = "", sort = "") => {
    setLoading(true);
    try {
      let url = "/api/user/explore";
      const params = new URLSearchParams();
      if (q) params.append("q", q);
      if (sort === "match") params.append("sort", "match");
      if (sort === "rating") params.append("sort", "rating");
      if (sort === "reviews") params.append("sort", "reviews");
      if (Array.from(params).length > 0) url += `?${params.toString()}`;

      const res = await fetch(url, {
        method: "GET",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await res.json();
      setUsers(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="explore">

        <div className="explore-header">
          <h1>Explore Skills</h1>
          <p>Find the perfect match for your learning journey</p>
        </div>

        <div className="search-row">
          <div className="search-box">
            <FiSearch />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  fetchUsers(searchTerm, sortOption);
                }
              }}
              placeholder="Search by skill, name, or expertise..."
            />
            <button className="search-btn" onClick={() => fetchUsers(searchTerm, sortOption)}>
              Search
            </button>
          </div>

          <div className="filters">
            <button
              className={sortOption === "all" ? "active" : ""}
              onClick={() => { setSortOption("all"); fetchUsers(searchTerm, "all"); }}
            >
              All
            </button>
            <button
              className={sortOption === "match" ? "active" : ""}
              onClick={() => { setSortOption("match"); fetchUsers(searchTerm, "match"); }}
            >
              Highest match
            </button>
            <button
              className={sortOption === "rating" ? "active" : ""}
              onClick={() => { setSortOption("rating"); fetchUsers(searchTerm, "rating"); }}
            >
              Top rated
            </button>
            <button
              className={sortOption === "reviews" ? "active" : ""}
              onClick={() => { setSortOption("reviews"); fetchUsers(searchTerm, "reviews"); }}
            >
              Most reviews
            </button>
            <button className="filter-btn">
              <FiFilter /> More Filters
            </button>
          </div>
        </div>

        <div className="explore-grid">
          {loading ? (
            <p>Loading users...</p>
          ) : users.length === 0 ? (
            <p>No users found</p>
          ) : (
            users.map((user) => (
              <div className="explore-card" key={user.id}>

                {/* NAME + MATCH % */}
                <div className="card-header">
                  <div>
                    <h3>{user.name}</h3>
                    <p>AI Match: {user.aiMatch !== undefined ? user.aiMatch : user.match}%</p>
                  </div>
                </div>

                {/* SKILLS TEACH */}
                <div className="skills">
                  {user.skills?.map((skill, idx) => (
                    <span key={idx}>{skill}</span>
                  ))}
                </div>

                {/* EXTRA */}
                <div className="meta">
                  <span>⭐ {user.rating || 0}</span>
                  <span>📝 {user.reviews || 0} reviews</span>
                </div>

                <button className="request-btn" onClick={() => {
                  const token = localStorage.getItem("token");
                  fetch("/api/session/request", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`
                    },
                    credentials: "include",
                    body: JSON.stringify({
                      teacherId: user.id,
                      skill: user.skills?.[0] || ""
                    })
                  })
                  .then(r => r.json())
                  .then(d => alert(d.message))
                  .catch(console.error);
                }}>
                  Request Session
                </button>

              </div>
            ))
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Explore;