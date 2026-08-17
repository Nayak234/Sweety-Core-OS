import { useEffect, useState, type FormEvent } from "react";
import "./sweety-login.css";

type Mode = "signin" | "signup";

const hero = "https://raw.githubusercontent.com/Nayak234/Sweety-Core-OS/main/attached_assets/image_1784549888579.png";

export default function App() {
  const [mode, setMode] = useState<Mode>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [dark, setDark] = useState(true);
  const [message, setMessage] = useState("");
  const [tilt, setTilt] = useState({ x: -4, y: 1, bgX: 0, bgY: 0 });

  useEffect(() => {
    const move = (event: MouseEvent) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      setTilt({ x: x * 9, y: y * -6, bgX: x * -7, bgY: y * -4 });
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  const notify = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2400);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    if (!email || !password) {
      notify("Please enter your email and password.");
      return;
    }
    notify("3D login UI is live — API authentication can now be connected.");
  };

  return (
    <main className={`sweety-login ${dark ? "dark" : "light"}`}>
      <img className="scene-image" src={hero} alt="" style={{ transform: `scale(1.025) translate(${tilt.bgX}px, ${tilt.bgY}px)` }} />
      <div className="scene-shade" />
      <header className="top-hud">
        <div className="brand">SWEETY AI OS</div>
        <div className="hud-actions">
          <span className="online"><i /> SYSTEM ONLINE</span>
          <button onClick={() => setDark((v) => !v)}>{dark ? "◐ Dark" : "☼ Light"}</button>
          <button onClick={() => notify("Language selector ready")}>◎ English</button>
        </div>
      </header>

      <section className="login-shell" style={{ transform: `translateY(-50%) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg) translateZ(22px)` }}>
        <div className="login-logo">S</div>
        <h1>SWEETY AI SYSTEM</h1>
        <p className="subtitle">YOUR PERSONAL AI ASSISTANT &amp; COMMAND CENTER</p>
        <div className="tabs">
          <button className={mode === "signin" ? "active" : ""} onClick={() => setMode("signin")}>Sign In</button>
          <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Create Account</button>
        </div>

        {mode === "signin" ? (
          <form onSubmit={submit}>
            <label className="field"><span>✉</span><input name="email" type="email" placeholder="Enter your email" autoComplete="email" /></label>
            <label className="field"><span>♙</span><input name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" /><button type="button" className="eye" onClick={() => setShowPassword((v) => !v)}>{showPassword ? "◉" : "◎"}</button></label>
            <div className="row"><label className="remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label><button type="button" className="link" onClick={() => notify("Password recovery selected")}>Forgot password?</button></div>
            <button className="primary" type="submit">Sign In <b>→</b></button>
          </form>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); notify("Create Account flow is live in the UI."); }}>
            <label className="field"><span>◉</span><input placeholder="Your full name" /></label>
            <label className="field"><span>✉</span><input type="email" placeholder="Email address" /></label>
            <label className="field"><span>♙</span><input type="password" placeholder="Create password" /></label>
            <button className="primary" type="submit">Create Account <b>→</b></button>
          </form>
        )}

        <div className="divider"><span>or continue with</span></div>
        <button className="google" onClick={() => notify("Google OAuth button is ready for provider wiring.")}><strong>G</strong> Sign in with Google</button>
        <div className="secure">◈ Your data is secure and encrypted</div>
        <div className="legal"><button onClick={() => notify("Terms")}>Terms</button><button onClick={() => notify("Privacy")}>Privacy</button><button onClick={() => notify("Help")}>Help</button></div>
      </section>

      <aside className="capabilities">
        <h3>✦ SWEETY CAN HELP YOU:</h3>
        {[["⌕", "Research & Analysis", "Find best information"],["</>", "Coding & Development", "Write & review code"],["▤", "Document Processing", "Read, extract & summarize"],["✉", "Email & Communication", "Manage your inbox"],["▥", "Business Intelligence", "Analyze & create reports"],["▣", "Device Control", "Control your devices"],["☆", "And Much More...", "Your all-in-one AI assistant"]].map(([icon, title, desc]) => (
          <div className="capability" key={title}><span className="cap-icon">{icon}</span><div><b>{title}</b><small>{desc}</small></div></div>
        ))}
      </aside>
      <div className="welcome">Hi Boss! 👋<br /><span>I'm Sweety, your personal<br />AI assistant.</span><br /><em>Let's build something amazing together!</em></div>
      <div className="footer">© 2024 Sweety AI OS. All rights reserved.</div>
      {message && <div className="toast">{message}</div>}
    </main>
  );
}
