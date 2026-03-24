import React, { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import { FiHome } from "react-icons/fi";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",   // ✅ same as backend requirement
                body: JSON.stringify(formData)
            });

            let data;
            try {
                data = await response.json();
            } catch (_e) {
                const text = await response.text();
                console.error("Non-JSON login response:", text);
                throw new Error(`Login API returned non-JSON response (status ${response.status})`);
            }

            if (response.ok) {
                localStorage.setItem("token", data.token);
                console.log(data);
                alert("Login Successful");
                navigate("/dashboard");
            } else {
                const message = data?.message || data?.error || `Login failed (${response.status})`;
                alert(message);
            }

        } catch (err) {
            console.error(err);
            alert("Login failed");
        }
    };

    return (
        <>
            <div className="home-icon" onClick={() => navigate("/")}>
                <FiHome />
            </div>

            <div className="auth-page">
                <div className="auth-card">

                    <h2>Welcome Back</h2>
                    <p>Login to continue your learning journey</p>

                    <form className="auth-form" onSubmit={handleSubmit}>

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

                        <button type="submit">Login</button>

                    </form>

                    <span className="switch" onClick={() => navigate("/register")}>
                        Don’t have an account? Register
                    </span>

                </div>
            </div>
        </>
    );
}

export default Login;