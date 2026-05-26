import React, { useState, useEffect } from "react";
import AIChatbot from "./AIChatbot";
import "./App.css";

export default function ParentDashboard() {
  const parentId = localStorage.getItem("parentId");
  const linkedStudentId = localStorage.getItem("linkedStudentId");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  
  // Data states
  const [studentInfo, setStudentInfo] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [records, setRecords] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [enteredStudentId, setEnteredStudentId] = useState("");
  const [currentStudentId, setCurrentStudentId] = useState(linkedStudentId || "");
  const [error, setError] = useState("");
  const [selectedNotifications, setSelectedNotifications] = useState([]);

  useEffect(() => {
    if (currentStudentId) {
      fetchStudentData(currentStudentId);
    }
  }, [currentStudentId]);

  // Fetch notifications for student
  useEffect(() => {
    if (currentStudentId) {
      fetchNotifications(currentStudentId);
    }
  }, [currentStudentId]);

  const fetchNotifications = async (studentId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/notifications/parent/${studentId}`);
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  // Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/read/${notificationId}`, {
        method: "PUT"
      });
      setNotifications(prev => prev.map(n => n._id === notificationId ? { ...n, read: true } : n));
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  // Delete a single notification
  const deleteNotification = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/${notificationId}`, {
        method: "DELETE"
      });
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      setSelectedNotifications(prev => prev.filter(id => id !== notificationId));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  // Toggle notification selection
  const toggleNotificationSelection = (notificationId) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId) 
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  // Select all notifications
  const selectAllNotifications = () => {
    if (selectedNotifications.length === notifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(notifications.map(n => n._id));
    }
  };

  // Delete selected notifications
  const deleteSelectedNotifications = async () => {
    if (selectedNotifications.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedNotifications.length} notification(s)?`)) {
      return;
    }
    try {
      await fetch("http://localhost:5000/api/notifications/delete-multiple", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationIds: selectedNotifications })
      });
      setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n._id)));
      setSelectedNotifications([]);
    } catch (err) {
      console.error("Error deleting selected notifications:", err);
    }
  };

  // Delete all notifications
  const deleteAllNotifications = async () => {
    if (notifications.length === 0) return;
    if (!window.confirm("Are you sure you want to delete all notifications?")) {
      return;
    }
    try {
      await fetch(`http://localhost:5000/api/notifications/all/${currentStudentId}`, {
        method: "DELETE"
      });
      setNotifications([]);
      setSelectedNotifications([]);
    } catch (err) {
      console.error("Error deleting all notifications:", err);
    }
  };

  // Unread count
  const unreadCount = notifications.filter(n => !n.read).length;

  const fetchStudentData = async (studentId) => {
    try {
      // Fetch student info
      const infoRes = await fetch(`http://localhost:5000/api/students/${studentId}`);
      const infoData = await infoRes.json();
      
      // Check if student exists (has valid data)
      if (!infoData || !infoData.name) {
        setError("Student not found. Please check the Student ID.");
        setStudentInfo(null);
        setAttendance([]);
        setRecords([]);
        return;
      }
      
      setStudentInfo(infoData);

      // Fetch attendance
      const attRes = await fetch(`http://localhost:5000/api/attendance/${studentId}`);
      const attData = await attRes.json();
      setAttendance(Array.isArray(attData) ? attData : []);

      // Fetch academic records
      const recRes = await fetch(`http://localhost:5000/api/records/${studentId}`);
      const recData = await recRes.json();
      setRecords(Array.isArray(recData) ? recData : []);

      setError("");
    } catch (err) {
      console.error("Error fetching student data:", err);
      setError("Unable to fetch student data. Please check the Student ID.");
      setStudentInfo(null);
    }
  };

  const handleSearchStudent = (e) => {
    e.preventDefault();
    if (!enteredStudentId.trim()) {
      setError("Please enter a valid Student ID");
      return;
    }
    // Clear error before searching
    setError("");
    setCurrentStudentId(enteredStudentId);
    localStorage.setItem("linkedStudentId", enteredStudentId);
    fetchStudentData(enteredStudentId);
    fetchNotifications(enteredStudentId);
  };

  const handleSearchStudentInSection = (section) => {
    if (!enteredStudentId.trim()) {
      setError("Please enter a valid Student ID");
      return;
    }
    setError("");
    setCurrentStudentId(enteredStudentId);
    localStorage.setItem("linkedStudentId", enteredStudentId);
    fetchStudentData(enteredStudentId);
    fetchNotifications(enteredStudentId);
    setActiveSection(section);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Calculate overall attendance percentage
  const calculateOverallAttendance = () => {
    if (attendance.length === 0) return 0;
    const totalPresent = attendance.reduce((acc, r) => acc + (r.present || 0), 0);
    const total = attendance.reduce((acc, r) => acc + (r.present || 0) + (r.absent || 0), 0);
    return total > 0 ? ((totalPresent / total) * 100).toFixed(1) : 0;
  };

  // Calculate GPA
  const calculateGPA = () => {
    if (records.length === 0) return "N/A";
    const gradePoints = { "A": 10, "A-": 9, "B": 8, "B-": 7, "C": 6, "C-": 5, "D": 4, "F": 0 };
    let totalPoints = 0;
    let count = 0;
    records.forEach(rec => {
      const grade = rec.grade?.toUpperCase();
      if (gradePoints[grade] !== undefined) {
        totalPoints += gradePoints[grade];
        count++;
      }
    });
    return count > 0 ? (totalPoints / count).toFixed(2) : "N/A";
  };

  const renderContent = () => {
    if (!studentInfo && !linkedStudentId) {
      return (
        <div className="section-content">
          <h2>🔍 Find Your Child's Information</h2>
          <p className="info-text">Please enter your child's Student ID to view their academic progress.</p>
          
          <form className="search-form" onSubmit={handleSearchStudent}>
            <div className="form-group">
              <label>Student ID:</label>
              <input 
                type="text" 
                placeholder="Enter Student ID"
                value={enteredStudentId}
                onChange={(e) => setEnteredStudentId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">Search</button>
          </form>
          
          {error && <p className="error-message">{error}</p>}
        </div>
      );
    }

    switch (activeSection) {
      case "attendance":
        if (!currentStudentId) {
          return (
            <div className="section-content">
              <h2>✅ Attendance Record</h2>
              <p className="info-text">Please enter your child's Student ID to view attendance records.</p>
              <form className="search-form" onSubmit={(e) => { e.preventDefault(); handleSearchStudentInSection("attendance"); }}>
                <div className="form-group">
                  <label>Student ID:</label>
                  <input 
                    type="text" 
                    placeholder="Enter Student ID"
                    value={enteredStudentId}
                    onChange={(e) => setEnteredStudentId(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary">View Attendance</button>
              </form>
              {error && <p className="error-message">{error}</p>}
            </div>
          );
        }
        return (
          <div className="section-content">
            <h2>✅ Attendance Record</h2>
            
            <div className="summary-card">
              <h3>Overall Attendance: {calculateOverallAttendance()}%</h3>
              <div className="attendance-bar-large">
                <div 
                  className="attendance-fill" 
                  style={{ 
                    width: `${calculateOverallAttendance()}%`,
                    backgroundColor: calculateOverallAttendance() >= 75 ? '#4caf50' : '#f44336'
                  }}
                ></div>
              </div>
            </div>
            
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Classes Held</th>
                  <th>Classes Attended</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length === 0 ? (
                  <tr><td colSpan="5">No attendance data available</td></tr>
                ) : (
                  attendance.map((record, index) => {
                    const total = (record.present || 0) + (record.absent || 0);
                    const percent = total > 0 ? ((record.present / total) * 100).toFixed(1) : 0;
                    return (
                      <tr key={index}>
                        <td>{record.subject}</td>
                        <td>{total}</td>
                        <td>{record.present}</td>
                        <td>
                          <span className={`percent ${percent >= 75 ? 'good' : 'low'}`}>
                            {percent}%
                          </span>
                        </td>
                        <td>
                          <span className={`status ${percent >= 75 ? 'good' : 'low'}`}>
                            {percent >= 75 ? "✅ Good" : "⚠️ Low"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        );
      
      case "records":
        if (!currentStudentId) {
          return (
            <div className="section-content">
              <h2>📚 Academic Records</h2>
              <p className="info-text">Please enter your child's Student ID to view academic records.</p>
              <form className="search-form" onSubmit={(e) => { e.preventDefault(); handleSearchStudentInSection("records"); }}>
                <div className="form-group">
                  <label>Student ID:</label>
                  <input 
                    type="text" 
                    placeholder="Enter Student ID"
                    value={enteredStudentId}
                    onChange={(e) => setEnteredStudentId(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary">View Records</button>
              </form>
              {error && <p className="error-message">{error}</p>}
            </div>
          );
        }
        return (
          <div className="section-content">
            <h2>📚 Academic Records</h2>
            
            <div className="summary-card">
              <h3>Current GPA: {calculateGPA()}</h3>
              <p>Based on {records.length} subjects</p>
            </div>
            
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Grade</th>
                  <th>Grade Points</th>
                  <th>Credits</th>
                  <th>Semester</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="5">No academic records available</td></tr>
                ) : (
                  records.map((rec, index) => {
                    const gradePoints = { "A": 10, "A-": 9, "B": 8, "B-": 7, "C": 6, "C-": 5, "D": 4, "F": 0 };
                    return (
                      <tr key={index}>
                        <td>{rec.subject}</td>
                        <td><span className={`grade ${rec.grade?.toLowerCase()}`}>{rec.grade}</span></td>
                        <td>{gradePoints[rec.grade?.toUpperCase()] || "N/A"}</td>
                        <td>{rec.credits || 4}</td>
                        <td>{rec.semester || "I"}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        );
      
      case "notifications":
        if (!currentStudentId) {
          return (
            <div className="section-content">
              <h2>🔔 Notifications</h2>
              <p className="info-text">Please enter your child's Student ID to view notifications.</p>
              <form className="search-form" onSubmit={(e) => { e.preventDefault(); handleSearchStudentInSection("notifications"); }}>
                <div className="form-group">
                  <label>Student ID:</label>
                  <input 
                    type="text" 
                    placeholder="Enter Student ID"
                    value={enteredStudentId}
                    onChange={(e) => setEnteredStudentId(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary">View Notifications</button>
              </form>
              {error && <p className="error-message">{error}</p>}
            </div>
          );
        }
        return (
          <div className="section-content">
            <h2>🔔 Notifications</h2>
            {notifications.length > 0 && (
              <div className="notification-actions">
                <button 
                  className="btn-select-all"
                  onClick={selectAllNotifications}
                >
                  {selectedNotifications.length === notifications.length ? '☑️ Deselect All' : '☐ Select All'}
                </button>
                {selectedNotifications.length > 0 && (
                  <button 
                    className="btn-delete-selected"
                    onClick={deleteSelectedNotifications}
                  >
                    🗑️ Delete Selected ({selectedNotifications.length})
                  </button>
                )}
                <button 
                  className="btn-delete-all"
                  onClick={deleteAllNotifications}
                >
                  🗑️ Delete All
                </button>
              </div>
            )}
            <div className="notifications-list">
              {notifications.length === 0 ? (
                <div className="notification-card">
                  <h3>No Notifications</h3>
                  <p>You don't have any notifications yet.</p>
                </div>
              ) : (
                notifications.map((notif, index) => (
                  <div key={index} className={`notification-card ${notif.read ? 'read' : 'unread'} ${selectedNotifications.includes(notif._id) ? 'selected' : ''}`}>
                    <div className="notification-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.includes(notif._id)}
                        onChange={() => toggleNotificationSelection(notif._id)}
                      />
                    </div>
                    <div className="notification-icon">
                      {notif.type === 'marks_published' ? '📊' : notif.type === 'timetable_published' ? '📅' : '📢'}
                    </div>
                    <div className="notification-content">
                      <h4>{notif.message}</h4>
                      <p className="notification-details">
                        {notif.examType && `Exam: ${notif.examType}`}
                      </p>
                      <span className="notification-date">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="notification-buttons">
                      {!notif.read && (
                        <button 
                          className="mark-read-btn"
                          onClick={() => markNotificationAsRead(notif._id)}
                        >
                          Mark as Read
                        </button>
                      )}
                      <button 
                        className="delete-notification-btn"
                        onClick={() => deleteNotification(notif._id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      
      default:
        return (
          <div className="dashboard-home">
            <h1>Welcome Parent 👪</h1>
            
            {studentInfo ? (
              <>
                <div className="student-info-card">
                  <h2>👨‍🎓 Student Information</h2>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Name:</label>
                      <span>{studentInfo.name || "Student"}</span>
                    </div>
                    <div className="info-item">
                      <label>Student ID:</label>
                      <span>{studentInfo.studentId || linkedStudentId}</span>
                    </div>
                    <div className="info-item">
                      <label>Class:</label>
                      <span>{studentInfo.class || "AIDS"}</span>
                    </div>
                    <div className="info-item">
                      <label>Year:</label>
                      <span>{studentInfo.year || "TY"}</span>
                    </div>
                  </div>
                </div>
                
                <div className="dashboard-cards">
                  <div className="card" onClick={() => setActiveSection("attendance")}>
                    <h3>✅ Attendance</h3>
                    <p className="big-number">{calculateOverallAttendance()}%</p>
                    <p>Overall attendance</p>
                  </div>
                  
                  <div className="card" onClick={() => setActiveSection("records")}>
                    <h3>📚 Academic Records</h3>
                    <p className="big-number">{calculateGPA()}</p>
                    <p>Current GPA</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="search-prompt">
                <p>Enter your child's Student ID to view their academic progress.</p>
                <form className="search-form" onSubmit={handleSearchStudent}>
                  <div className="form-group">
                    <input 
                      type="text" 
                      placeholder="Enter Student ID"
                      value={enteredStudentId}
                      onChange={(e) => setEnteredStudentId(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-primary">View Progress</button>
                </form>
                {error && <p className="error-message">{error}</p>}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Parent Panel</h2>
        <ul>
          <li 
            className={activeSection === "dashboard" ? "active" : ""} 
            onClick={() => setActiveSection("dashboard")}
          >
            🏠 Dashboard
          </li>
          <li 
            className={activeSection === "attendance" ? "active" : ""} 
            onClick={() => setActiveSection("attendance")}
          >
            ✅ Attendance
          </li>
          <li 
            className={activeSection === "records" ? "active" : ""} 
            onClick={() => setActiveSection("records")}
          >
            📚 Academic Records
          </li>
          <li 
            className={activeSection === "notifications" ? "active" : ""} 
            onClick={() => setActiveSection("notifications")}
          >
            🔔 Notifications
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </li>
          <li onClick={handleLogout} className="logout">
            🚪 Logout
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        {renderContent()}

        {/* AI Assistant Button */}
        <button
          className="ai-button"
          onClick={() => setIsChatOpen(!isChatOpen)}
          title="Ask AI Assistant"
        >
          🤖
        </button>
      </div>

      {/* AI Chatbot */}
      <AIChatbot 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        userRole="parent"
      />
    </div>
  );
}
