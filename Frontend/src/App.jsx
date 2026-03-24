import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./components/Landing";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Register from "./components/Register";
import Layout from "./components/Layout";
import Explore from "./components/Explore";
import Requests from "./components/Requests";
import "./App.css";
import Sessions from "./components/Sessions";
import Profile from "./components/Profile";


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Landing (no sidebar) */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />


        {/* All dashboard pages (WITH sidebar) */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/sessions" element={<Sessions/>} />
          <Route path="/profile" element={<Profile/>} />



          
        </Route>

      </Routes>
    </BrowserRouter>

  );
}

export default App;



