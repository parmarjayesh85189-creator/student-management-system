import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getUser, clearSession } from "../auth";

const roleLabel = { admin: "Admin", faculty: "Faculty", student: "Student" };

function Layout() {
  const navigate = useNavigate();
  const user = getUser();
  const [open, setOpen] = useState(false);

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div className="app">
      <aside className={"sidebar " + (open ? "open" : "")} onClick={() => setOpen(false)}>
        <div className="brand">
          <div className="brand-icon">🎓</div>
          <div>
            <h3>SMS</h3>
            <small>Student Management System</small>
          </div>
        </div>
        <nav>
          {user.role === "student" ? (
            <NavLink to="/profile">👤 My Profile</NavLink>
          ) : (
            <>
              <NavLink to="/" end>📊 Dashboard</NavLink>
              <NavLink to="/students">🎓 All Students</NavLink>
              <NavLink to="/add">➕ Add Student</NavLink>
            </>
          )}
        </nav>
        <button className="logout" onClick={logout}>⎋ Logout</button>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(!open)}>☰</button>
          <h3>Student Management System</h3>
          <span className="admin-badge">👤 {user.name} ({roleLabel[user.role]})</span>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
export default Layout;
