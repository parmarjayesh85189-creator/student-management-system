import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { COURSES } from "../constants";
import { useToast } from "../components/Toast.jsx";

const emptyForm = {
  name: "", rollNo: "", email: "", phone: "",
  gender: "", dob: "", course: "", semester: "", address: "",
};

function StudentForm() {
  const { id } = useParams(); // id hai toh Edit mode, warna Add mode
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      api.get("/students/" + id)
        .then((res) => setForm({ ...emptyForm, ...res.data }))
        .catch(() => setError("Failed to load student data"));
    } else {
      setForm(emptyForm);
    }
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{10}$/.test(form.phone)) return setError("Phone number must be 10 digits");
    try {
      if (id) await api.put("/students/" + id, form);
      else await api.post("/students", form);
      toast(id ? "Student updated successfully" : "Student added successfully");
      navigate("/students");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{id ? "Update Student" : "Add New Student"}</h1>
          <p className="sub">Fill in all the details carefully</p>
        </div>
      </div>

      <form className="panel form" onSubmit={handleSubmit}>
        {error && <p className="error">{error}</p>}
        <div className="form-grid">
          <div><label>Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} required /></div>
          <div><label>Roll No</label>
            <input name="rollNo" value={form.rollNo} onChange={handleChange} required /></div>
          <div><label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required /></div>
          <div><label>Phone</label>
            <input name="phone" maxLength="10" value={form.phone} onChange={handleChange} required /></div>
          <div><label>Gender</label>
            <select name="gender" value={form.gender} onChange={handleChange} required>
              <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
            </select></div>
          <div><label>Date of Birth</label>
            <input type="date" name="dob" value={form.dob} onChange={handleChange} required /></div>
          <div><label>Course</label>
            <select name="course" value={form.course} onChange={handleChange} required>
              <option value="">Select</option>
              {COURSES.map((c) => <option key={c}>{c}</option>)}
            </select></div>
          <div><label>Semester</label>
            <select name="semester" value={form.semester} onChange={handleChange} required>
              <option value="">Select</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
            </select></div>
        </div>
        <label>Address</label>
        <textarea name="address" rows="3" value={form.address} onChange={handleChange} />
        <div className="form-actions">
          <button className="btn" type="submit">{id ? "Update Student" : "Save Student"}</button>
          <button className="btn light" type="button" onClick={() => navigate("/students")}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
export default StudentForm;
