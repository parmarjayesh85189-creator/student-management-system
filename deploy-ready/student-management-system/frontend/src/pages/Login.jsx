import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { saveSession, homePath } from "../auth";

function Login() {
  const navigate = useNavigate();
  const [portal, setPortal] = useState("student"); // "student" ya "staff"
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const finish = (res) => {
    saveSession(res.data);
    navigate(homePath(res.data.user));
  };
  const fail = (err) => setError(err.response?.data?.message || "Unable to connect to server");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      finish(await api.post("/auth/login", { ...form, portal }));
    } catch (err) {
      fail(err);
    }
    setLoading(false);
  };

  const demo = async (role) => {
    setError("");
    setLoading(true);
    try {
      finish(await api.post("/auth/demo", { role }));
    } catch (err) {
      fail(err);
    }
    setLoading(false);
  };

  const switchPortal = (p) => {
    setPortal(p);
    setError("");
  };

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={handleSubmit}>
        <div className="login-icon">🎓</div>
        <h2>Student Management System</h2>

        <div className="tabs">
          <button type="button" className={portal === "student" ? "active" : ""} onClick={() => switchPortal("student")}>
            Student Login
          </button>
          <button type="button" className={portal === "staff" ? "active" : ""} onClick={() => switchPortal("staff")}>
            Faculty / Admin Login
          </button>
        </div>

        {error && <p className="error">{error}</p>}
        <input
          placeholder={portal === "student" ? "Email" : "Admin username or Faculty email"}
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input type="password" placeholder="Password" value={form.password}
               onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button className="btn full" type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>

        <p className="small-text">
          New user? <Link className="link" to="/register">Register here</Link>
        </p>

        <div className="divider">Quick Demo Access</div>
        <div className="demo-row">
          <button type="button" className="btn outline" disabled={loading} onClick={() => demo("admin")}>Demo Admin</button>
          <button type="button" className="btn outline" disabled={loading} onClick={() => demo("faculty")}>Demo Faculty</button>
          <button type="button" className="btn outline" disabled={loading} onClick={() => demo("student")}>Demo Student</button>
        </div>
      </form>
    </div>
  );
}
export default Login;
