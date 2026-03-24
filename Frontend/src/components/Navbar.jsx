import React, { useEffect, useState } from "react";
import "./Navbar.css";
import { useNavigate } from "react-router-dom";


export default function Navbar() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });
      
      localStorage.removeItem("token");
      setIsLoggedIn(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className="navbar">
        <div className="logo">
          <div className="logo-icon">✦</div>
          <span>SkillSwap AI</span>
        </div>

        <div className="nav-links">
          <a href="#">Platform</a>
          <a href="#">Method</a>
          <a href="#">Community</a>
        </div>

        <div className="nav-actions">
          {isLoggedIn ? (
            <button className="btn primary" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <button className="btn ghost" onClick={() => navigate("/login")}>
                Log in
              </button>
              <button className="btn primary" onClick={() => navigate("/register")}>
                Register
              </button>
            </>
          )}
        </div>
      </nav>
  );
}