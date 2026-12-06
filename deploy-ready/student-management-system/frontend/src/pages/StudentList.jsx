import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { COURSES } from "../constants";
import { useToast } from "../components/Toast.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { getUser } from "../auth";

function StudentList() {
  const toast = useToast();
  const canDelete = getUser()?.role === "admin"; // Faculty delete nahi kar sakta
  const [data, setData] = useState({ students: [], total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);

  const load = () => {
    api.get("/students", { params: { search, course, page, limit: 8 } })
      .then((res) => setData(res.data))
      .catch(() => toast("Failed to load students", "error"));
  };

  useEffect(() => { load(); }, [search, course, page]);

  const confirmDelete = async () => {
    try {
      await api.delete("/students/" + toDelete._id);
      toast("Student deleted successfully");
      setToDelete(null);
      load();
    } catch {
      toast("Failed to delete student", "error");
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>All Students</h1>
          <p className="sub">Total {data.total} students found</p>
        </div>
        <Link className="btn" to="/add">+ Add Student</Link>
      </div>

      <div className="filters">
        <input type="text" placeholder="🔍 Search by name, roll no, email or phone..."
               value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select value={course} onChange={(e) => { setCourse(e.target.value); setPage(1); }}>
          <option value="">All Courses</option>
          {COURSES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr><th>Student</th><th>Roll No</th><th>Contact</th><th>Course</th><th>Sem</th><th>Action</th></tr>
          </thead>
          <tbody>
            {data.students.length === 0 ? (
              <tr><td colSpan="6" className="center">No students found</td></tr>
            ) : (
              data.students.map((s) => (
                <tr key={s._id}>
                  <td>
                    <div className="person">
                      <div className="avatar">{s.name.charAt(0).toUpperCase()}</div>
                      <div><b>{s.name}</b><br /><small>{s.gender}</small></div>
                    </div>
                  </td>
                  <td>{s.rollNo}</td>
                  <td>{s.email}<br /><small>{s.phone}</small></td>
                  <td><span className="tag">{s.course}</span></td>
                  <td>{s.semester}</td>
                  <td>
                    <Link className="btn small" to={"/edit/" + s._id}>Edit</Link>
                    {canDelete && (
                      <button className="btn small danger" onClick={() => setToDelete(s)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button className="btn light small" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
        <span>Page {data.page} of {data.pages}</span>
        <button className="btn light small" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button>
      </div>

      {toDelete && (
        <ConfirmModal
          text={"Are you sure you want to delete " + toDelete.name + " (" + toDelete.rollNo + ")?"}
          onYes={confirmDelete}
          onNo={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
export default StudentList;
