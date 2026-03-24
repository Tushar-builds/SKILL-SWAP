import React from "react";
import "./Landing.css";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import AnimatedCard from "./AnimatedCard";
import Footer from "./Footer";

const experts = [
    {
        name: "John Wick",
        role: "Senior Product Designer",
        skill: "Expert in Design Systems",
        sessions: 127,
    },
    {
        name: "Chris Evans",
        role: "Full-Stack Engineer",
        skill: "Expert in Web Development",
        sessions: 203,
    },
    {
        name: "Robert Downey",
        role: "ML Research Scientist",
        skill: "Expert in Deep Learning",
        sessions: 89,
    },
];

const testimonials = [
    {
        text: "I learned Python in 2 weeks by teaching JavaScript. This platform changed how I think about education.",
        name: "Marcus Johnson",
        role: "SOFTWARE ENGINEER",
        credits: 47,
    },
    {
        text: "The AI matching is incredible. Every person I've been paired with has been exactly what I needed.",
        name: "Emma Wilson",
        role: "PRODUCT DESIGNER",
        credits: 63,
    },
    {
        text: "From zero to deploying ML models, all without spending a dime. Just shared my design knowledge.",
        name: "David Chen",
        role: "DATA SCIENTIST",
        credits: 91,
    },
];

function Landing() {
    const navigate = useNavigate();

    return (
        <>
            <Navbar></Navbar>


            <div className="hero-page">

                <section className="hero">

                    <div className="badges">
                        ⚡ AI-Powered Learning Economy
                    </div>

                    <h1 className="hero-title">
                        Knowledge <br />
                        <span>as Currency.</span>
                    </h1>

                    <p className="hero-subtext">
                        Exchange your expertise. Learn anything from top minds.{" "}
                        <span className="highlight">Zero cost, infinite possibilities.</span>
                    </p>

                    <div className="hero-buttons">
                        <button className="btn primary big" onClick={() => navigate("/dashboard")}>
                            Start Exchanging →
                        </button>


                    </div>

                </section>
            </div>
            <div className="experts-page">



                {/* SECTION */}
                <section className="experts">

                    <h1>
                        Elite Minds, <br />
                        <span>Zero Barriers.</span>
                    </h1>

                    <p className="subtitle">
                        Match with verified professionals instantly.
                    </p>

                    <div className="cards">
                        {experts.map((e, i) => (
                            <div className="card" key={i}>

                                <div className="avatar-wrapper">
                                    <div className="avatar"> <img src="man-user-circle-icon.svg" alt="" /></div>
                                </div>

                                <h3>{e.name}</h3>
                                <p className="role">{e.role}</p>

                                <div className="tag">{e.skill}</div>

                                <div className="bottom">
                                    <div>
                                        <span className="label">SESSIONS</span>
                                        <p>{e.sessions}</p>
                                    </div>

                                    <div className="cost">
                                        <span className="label">COST</span>
                                        <p>0 Credits</p>
                                    </div>
                                </div>

                            </div>
                        ))}
                    </div>

                </section>
            </div>
            <div className="features-page">



                {/* SECTION */}
                <section className="features">

                    {/* LEFT */}
                    <div className="left">

                        <h1>
                            Architected for <br />
                            <span>Deep Work.</span>
                        </h1>

                        <p className="subtitle">
                            A pristine environment designed to maximize knowledge transfer.
                            No ads, no paywalls, just pure focus and connection.
                        </p>

                        <div className="feature-item">
                            <div className="icon">🧠</div>
                            <div>
                                <h4>Neural Matching Algorithm</h4>
                                <p>Predictive modeling finds your exact learning counterpart.</p>
                            </div>
                        </div>

                        <div className="feature-item">
                            <div className="icon">⚡</div>
                            <div>
                                <h4>Zero-Latency Video</h4>
                                <p>Custom WebRTC infrastructure for flawless pair programming.</p>
                            </div>
                        </div>

                        <div className="feature-item">
                            <div className="icon">🛡️</div>
                            <div>
                                <h4>Cryptographic Verification</h4>
                                <p>Skills are proven, not claimed. Immutable reputation system.</p>
                            </div>
                        </div>

                    </div>

                    {/* RIGHT */}
                    <div className="right">
                        <div className="visual"><AnimatedCard/></div>
                    </div>

                </section>
            </div>
            <div className="community-page">



                {/* SECTION */}
                <section className="community">

                    <h1>The Community</h1>

                    <div className="cards">
                        {testimonials.map((t, i) => (
                            <div className="card" key={i}>

                                <p className="quote">"{t.text}"</p>

                                <div className="divider"></div>

                                <div className="user-row">
                                    <div className="user">
                                        <div className="avatar"></div>
                                        <div>
                                            <h4>{t.name}</h4>
                                            <span>{t.role}</span>
                                        </div>
                                    </div>

                                    <div className="credits">{t.credits} ¢</div>
                                </div>

                            </div>
                        ))}
                    </div>

                </section>
            </div>
            <div className="upgrade-page">


                <section className="cta">
                    <h1>
                        Ready to <br />
                        <span>Upgrade?</span>
                    </h1>

                    <p>
                        Stop paying for courses. Start building real connections and compounding
                        your knowledge.
                    </p>

                    <button className="cta-btn" onClick={() => navigate("/dashboard")}>
                        Enter Platform <span>→</span>
                    </button>
                </section>

                <Footer></Footer>


            </div>

        </>

    );
}

export default Landing;