import React, { useState } from "react";
import "./Register.css";
import { useNavigate } from "react-router-dom";
import { FiHome } from "react-icons/fi";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    skillsTeach: "",
    skillsLearn: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // ✅ IMPORTANT
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            password: formData.password,
            skillsTeach: formData.skillsTeach.split(",").map(s => s.trim()).filter(Boolean),
            skillsLearn: formData.skillsLearn.split(",").map(s => s.trim()).filter(Boolean),
          }),
        },
      );

      const data = await response.json();

      console.log(data);

      if (response.ok) {
        alert("Registered Successfully");
        navigate("/login");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div className="home-icon" onClick={() => navigate("/")}>
        <FiHome />
      </div>

      <div className="auth-page">
        <div className="auth-card">
          <h2>Create Account</h2>
          <p>Join the SkillSwap network</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="username"
              placeholder="Username"
              onChange={handleChange}
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
            />

            <input
              type="text"
              name="skillsTeach"
              placeholder="Skills You Teach (comma separated)"
              onChange={handleChange}
            />

            <input
              type="text"
              name="skillsLearn"
              placeholder="Skills You Want to Learn (comma separated)"
              onChange={handleChange}
            />

            <button type="submit">Register</button>
          </form>

          <span className="switch" onClick={() => navigate("/login")}>
            Already have an account? Login
          </span>
        </div>
      </div>
    </>
  );
}

export default Register;
