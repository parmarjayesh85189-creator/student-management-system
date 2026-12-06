import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { getUser } from "../auth";

function Dashboard() {
  const [stats, setStats] = useState({ total: 0, byCourse: [], bySemester: [], recent: [] });

  useEffect(() => {
    api.get("/students/stats").then((res) => setStats(res.data)).catch(() => {});
  }, []);

  const maxSem = Math.max(1, ...stats.bySemester.map((s) => s.count));
  const maxCourse = Math.max(1, ...stats.byCourse.map((c) => c.count));

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="sub">Welcome back, {getUser()?.name || "Admin"} 👋</p>
        </div>
        <Link className="btn" to="/add">+ Add Student</Link>
      </div>

      <div className="stat-cards">
        <div className="stat red"><span>Total Students</span><b>{stats.total}</b></div>
        <div className="stat dark"><span>Total Courses</span><b>{stats.byCourse.length}</b></div>
        <div className="stat orange"><span>Latest Added</span><b>{stats.recent.length}</b></div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3>Course-wise Students</h3>
          {stats.byCourse.length === 0 && <p className="muted">No data available yet</p>}
          {stats.byCourse.map((c) => (
            <div className="hbar" key={c._id}>
              <span>{c._id}</span>
              <div className="track"><div style={{ width: (c.count / maxCourse) * 100 + "%" }} /></div>
              <b>{c.count}</b>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>Semester-wise Students</h3>
          <div className="vbars">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
              const found = stats.bySemester.find((s) => s._id === sem);
              const count = found ? found.count : 0;
              return (
                <div className="vbar" key={sem}>
                  <b>{count}</b>
                  <div className="col" style={{ height: (count / maxSem) * 120 + "px" }} />
                  <span>Sem {sem}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Recently Added Students</h3>
        <table>
          <thead><tr><th>Name</th><th>Roll No</th><th>Course</th><th>Sem</th></tr></thead>
          <tbody>
            {stats.recent.length === 0 ? (
              <tr><td colSpan="4" className="center">No students found</td></tr>
            ) : (
              stats.recent.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td><td>{s.rollNo}</td><td>{s.course}</td><td>{s.semester}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default Dashboard;
