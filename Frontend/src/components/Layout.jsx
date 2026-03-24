import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

function Layout() {
  return (
    <div className="layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          ✦ <span>SkillSwap AI</span>
        </div>

        <nav>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/requests">Requests</NavLink>
          <NavLink to="/sessions">Sessions</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="content">
        <Outlet />
      </main>

    </div>
  );
}

export default Layout;