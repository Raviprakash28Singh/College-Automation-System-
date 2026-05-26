import React, { useState } from 'react';

export default function LoginPortal({ title, type, usernameType, icon }) {

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          loginId,
          password,
          role: type   // ⭐ send portal role
        })
      });

      const data = await res.json();

      if (data.success) {

        // ⭐ store user info for personalized dashboards
        localStorage.setItem("studentId", data.studentId || "");
        localStorage.setItem("teacherId", data.teacherId || "");
        localStorage.setItem("parentId", data.parentId || "");
        localStorage.setItem("adminId", data.adminId || "");
        localStorage.setItem("libraryId", data.libraryId || "");
        localStorage.setItem("accountId", data.accountId || "");
        localStorage.setItem("role", data.role);
        localStorage.setItem("studentName", data.name || "Student");

        // Store student details from login response (no need for separate API call)
        if (type === "student") {
          localStorage.setItem("studentClass", data.class || "");
          localStorage.setItem("studentBranch", data.branch || "");
          localStorage.setItem("studentDivision", data.division || "");
          localStorage.setItem("studentBatch", data.batch || "");
          localStorage.setItem("studentRollNumber", data.rollNumber || "");
          localStorage.setItem("studentEmail", data.email || "");
          localStorage.setItem("studentPhone", data.phone || "");
        }

        // Route based on role
        const routeMap = {
          student: "/student",
          teacher: "/teacher",
          administration: "/admin",
          parent: "/parent",
          library: "/library",
          accounts: "/accounts"
        };

        window.location.href = routeMap[type] || "/";

      } else {
        alert("Invalid login credentials for this portal");
      }

    } catch (error) {
      console.error("Login error:", error);
      alert("Server connection failed");
    }
  };

  return (
    <div className={`login-portal ${type}`}>
        <div className="portal-icon">{icon}</div>
        <h3>{title}</h3>

        <form onSubmit={handleLogin}>

            <input
                type="text"
                placeholder={usernameType}
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
            />

            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit">Login</button>

        </form>
    </div>
  );
}