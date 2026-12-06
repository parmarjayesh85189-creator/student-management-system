import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { useToast } from "../components/Toast.jsx";

function Register() {
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", role: "student", rollNo: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match");
    try {
      const { confirm, ...data } = form;
      await api.post("/auth/register", data);
      toast("Registration successful. Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect to server");
    }
  };

  return (
    <div className="login-page">
      <form className="login-box" onSubmit={handleSubmit}>
        <div className="login-icon">🎓</div>
        <h2>New User Registration</h2>
        {error && <p className="error">{error}</p>}
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="student">I am a Student</option>
          <option value="faculty">I am Faculty</option>
        </select>
        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        {form.role === "student" && (
          <input name="rollNo" placeholder="Roll No (same as in college records)" value={form.rollNo} onChange={handleChange} required />
        )}
        <input type="password" name="password" placeholder="Password (min 6 characters)" value={form.password} onChange={handleChange} required />
        <input type="password" name="confirm" placeholder="Confirm Password" value={form.confirm} onChange={handleChange} required />
        <button className="btn full" type="submit">Register</button>
        <p className="small-text">
          Already registered? <Link className="link" to="/login">Back to Login</Link>
        </p>
      </form>
    </div>
  );
}
export default Register;
