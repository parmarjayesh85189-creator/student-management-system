import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import StudentList from "./pages/StudentList.jsx";
import StudentForm from "./pages/StudentForm.jsx";
import Profile from "./pages/Profile.jsx";
import { getUser, homePath } from "./auth";

const STAFF = ["admin", "faculty"];

// Login aur role dono check karta hai
function Protected({ children, roles }) {
  const user = getUser();
  if (!localStorage.getItem("token") || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homePath(user)} replace />;
  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index element={<Protected roles={STAFF}><Dashboard /></Protected>} />
        <Route path="students" element={<Protected roles={STAFF}><StudentList /></Protected>} />
        <Route path="add" element={<Protected roles={STAFF}><StudentForm /></Protected>} />
        <Route path="edit/:id" element={<Protected roles={STAFF}><StudentForm /></Protected>} />
        <Route path="profile" element={<Protected roles={["student"]}><Profile /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
export default App;
