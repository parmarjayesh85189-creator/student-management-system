import { useEffect, useState } from "react";
import api from "../api";

function Profile() {
  const [student, setStudent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/students/me")
      .then((res) => setStudent(res.data))
      .catch((err) => setError(err.response?.data?.message || "Unable to load profile"));
  }, []);

  const rows = student
    ? [["Full Name", student.name], ["Roll No", student.rollNo], ["Email", student.email], ["Phone", student.phone],
       ["Gender", student.gender], ["Date of Birth", student.dob], ["Course", student.course],
       ["Semester", student.semester], ["Address", student.address || "-"]]
    : [];

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>My Profile</h1>
          <p className="sub">Your details as saved in college records</p>
        </div>
      </div>
      <div className="panel">
        {error && <p className="error">{error}</p>}
        {student && (
          <div className="profile-grid">
            {rows.map(([label, value]) => (
              <div key={label}><label>{label}</label><p>{value}</p></div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default Profile;
