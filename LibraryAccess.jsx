import React, { useState } from 'react';

export default function LibraryAccess({ title, icon }) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    // Try librarian role first (most specific), then student, then teacher
    const rolesToTry = ["library", "student", "teacher"];
    let authenticated = false;
    let lastError = "";

    for (const role of rolesToTry) {
      try {
        const res = await fetch("http://localhost:5000/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ loginId, password, role })
        });

        const data = await res.json();
        console.log(`Login attempt as ${role}:`, data);

        if (data.success) {
          // Store user credentials
          localStorage.setItem("studentId", data.studentId || "");
          localStorage.setItem("teacherId", data.teacherId || "");
          localStorage.setItem("parentId", data.parentId || "");
          localStorage.setItem("adminId", data.adminId || "");
          localStorage.setItem("libraryId", data.libraryId || data.libraryId || ""); // handle both
          localStorage.setItem("accountId", data.accountId || "");
          localStorage.setItem("role", data.role || role);
          localStorage.setItem("studentName", data.name || "Student");
          localStorage.setItem("name", data.name || "User");

          if (data.class) localStorage.setItem("studentClass", data.class);
          if (data.branch) localStorage.setItem("studentBranch", data.branch);
          if (data.division) localStorage.setItem("studentDivision", data.division);
          if (data.batch) localStorage.setItem("studentBatch", data.batch);
          if (data.rollNumber) localStorage.setItem("studentRollNumber", data.rollNumber);
          if (data.email) localStorage.setItem("studentEmail", data.email);
          if (data.phone) localStorage.setItem("studentPhone", data.phone);

          window.location.href = "/library";
          authenticated = true;
          break;
        } else {
          lastError = data.error || "Invalid credentials";
        }
      } catch (error) {
        console.error(`Login attempt as ${role} failed:`, error);
        lastError = "Server connection failed";
      }
    }

    if (!authenticated) {
      alert("Login failed: " + lastError);
    }
  };

  return (
    <div className={`login-portal library`}>
      <div className="portal-icon">{icon}</div>
      <h3>{title || "LIBRARY ACCESS"}</h3>
      <form onSubmit={handleLogin}>
        <input
          type="text"
          placeholder="Login ID (S001, T001, L001)"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Enter Library</button>
      </form>
      <p style={{ fontSize: "0.8rem", marginTop: "10px", opacity: 0.7 }}>
        Students, Teachers & Librarians can login here
      </p>
    </div>
  );
}
