import React, { useState, useEffect } from "react";
import AIChatbot from "./AIChatbot";
import "./App.css";

export default function StudentDashboard() {
  const studentId = localStorage.getItem("studentId");
  const studentName = localStorage.getItem("studentName") || "Student";
  const studentRole = localStorage.getItem("role") || "student";
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("attendance");
  const [timetable, setTimetable] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [records, setRecords] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  useEffect(() => {
    // Fetch academic records (published marks)
    fetch(`http://localhost:5000/api/marks/${studentId}`)
      .then(res => res.json())
      .then(data => {
        // Filter only published marks
        const publishedMarks = (data || []).filter(mark => mark.published);
        setRecords(publishedMarks);
      })
      .catch(err => console.error(err));
  }, [studentId]);

  useEffect(() => {
    // Fetch attendance
    fetch(`http://localhost:5000/api/attendance/student/${studentId}`)
      .then(res => res.json())
      .then(data => setAttendance(data))
      .catch(err => console.error(err));
  }, [studentId]);

  // Fetch published timetable from backend
  useEffect(() => {
    fetch("http://localhost:5000/api/timetable/published")
      .then((res) => res.json())
      .then((data) => {
        if (data.timetable) {
          // Convert the timetable object to an array format for display
          const timetableArray = [];
          const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
          const timeSlots = [
            "09:00 - 10:00", "10:00 - 11:00", "11:00 - 12:00",
            "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00",
            "15:00 - 16:00", "16:00 - 17:00"
          ];
          
          days.forEach(day => {
            if (data.timetable[day]) {
              data.timetable[day].forEach((entry, slotIndex) => {
                if (entry) {
                  timetableArray.push({
                    day: day,
                    time: entry.time || timeSlots[slotIndex],
                    subject: entry.subject,
                    room: entry.room,
                    teacher: entry.faculty,
                    type: entry.type
                  });
                }
              });
            }
          });
          
          setTimetable(timetableArray);
        } else {
          setTimetable([]);
        }
      })
      .catch((err) => {
        console.error("Error fetching published timetable:", err);
        setTimetable([]);
      });
  }, []);

  // Fetch announcements
  useEffect(() => {
    fetch("http://localhost:5000/api/announcements")
      .then((res) => res.json())
      .then((data) => {
        setAnnouncements(data);
      })
      .catch((err) => {
        console.error("Error fetching announcements:", err);
      });
  }, []);

  // Fetch student information - prioritize localStorage data from login
  useEffect(() => {
    if (studentId) {
      // First, try to use localStorage data (from login response)
      const localClass = localStorage.getItem("studentClass");
      const localBranch = localStorage.getItem("studentBranch");
      const localDivision = localStorage.getItem("studentDivision");
      const localBatch = localStorage.getItem("studentBatch");
      const localRollNumber = localStorage.getItem("studentRollNumber");
      
      // If we have localStorage data, use it directly
      if (localClass || localBranch || localDivision || localBatch || localRollNumber) {
        setStudentInfo({
          studentId: studentId,
          name: studentName,
          class: localClass || "N/A",
          branch: localBranch || "N/A",
          division: localDivision || "N/A",
          batch: localBatch || "N/A",
          rollNumber: localRollNumber || "N/A"
        });
      } else {
        // Fallback to API call if localStorage is empty
        fetch(`http://localhost:5000/api/students/${studentId}`)
          .then((res) => res.json())
          .then((data) => {
            if (data && data.studentId) {
              setStudentInfo(data);
            } else {
              // If API doesn't return data, use localStorage data
              setStudentInfo({
                studentId: studentId,
                name: studentName,
                class: "N/A",
                branch: "N/A",
                division: "N/A",
                batch: "N/A",
                rollNumber: "N/A"
              });
            }
          })
          .catch((err) => {
            console.error("Error fetching student info:", err);
            // If API call fails, use localStorage data
            setStudentInfo({
              studentId: studentId,
              name: studentName,
              class: "N/A",
              branch: "N/A",
              division: "N/A",
              batch: "N/A",
              rollNumber: "N/A"
            });
          });
      }
    }
  }, [studentId, studentName]);

  // Fetch notifications for student
  useEffect(() => {
    if (studentId) {
      fetch(`http://localhost:5000/api/notifications/${studentId}?type=student`)
        .then((res) => res.json())
        .then((data) => {
          setNotifications(data || []);
          setUnreadCount((data || []).filter(n => !n.read).length);
        })
        .catch((err) => {
          console.error("Error fetching notifications:", err);
        });
    }
  }, [studentId]);

  // Fetch attendance records for student
  useEffect(() => {
    if (studentId) {
      fetch(`http://localhost:5000/api/attendance/student/${studentId}`)
        .then((res) => res.json())
        .then((data) => {
          setAttendanceRecords(data || []);
        })
        .catch((err) => {
          console.error("Error fetching attendance records:", err);
        });
    }
  }, [studentId]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Mark notification as read
  const markNotificationAsRead = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/read/${notificationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });
      // Update local state
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  // Delete a single notification
  const deleteNotification = async (notificationId) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/${notificationId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      // Update local state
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
      // Update local state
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
      await fetch(`http://localhost:5000/api/notifications/all/${studentId}?type=student`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      // Update local state
      setNotifications([]);
      setSelectedNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error("Error deleting all notifications:", err);
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case "timetable":
        return (
          <div className="section-content">
            <h2>📅 My Timetable</h2>
            {timetable.length === 0 ? (
              <div className="no-timetable-message">
                <div className="no-timetable-icon">📋</div>
                <h3>No Timetable Published Yet</h3>
                <p>Your teacher hasn't published the timetable yet. Please check back later.</p>
              </div>
            ) : (
              <div className="timetable-container">
                <div className="timetable-header-info">
                  <span className="live-badge">🟢 LIVE</span>
                  <span className="last-updated">Updated by Teacher</span>
                </div>
                <div className="timetable-grid">
                  <table className="timetable-table">
                    <thead>
                      <tr>
                        <th>Day</th>
                        <th>Time</th>
                        <th>Subject</th>
                        <th>Room</th>
                        <th>Teacher</th>
                        <th>Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {timetable.map((lecture, index) => (
                        <tr key={index} className={`lecture-row ${lecture.type || 'theory'}`}>
                          <td className="day-cell">{lecture.day}</td>
                          <td className="time-cell">{lecture.time}</td>
                          <td className="subject-cell">{lecture.subject}</td>
                          <td className="room-cell">{lecture.room || "TBD"}</td>
                          <td className="teacher-cell">{lecture.teacher || "TBA"}</td>
                          <td className="type-cell">
                            <span className={`type-badge ${lecture.type || 'theory'}`}>
                              {lecture.type || 'theory'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );

      case "records":
        return (
          <div className="section-content">
            <h2>📚 Academic Records</h2>
            <div className="records-table">
              {records.length === 0 ? (
                <div className="no-records-message">
                  <div className="no-records-icon">📊</div>
                  <h3>No Academic Records Published Yet</h3>
                  <p>Your teacher hasn't published any academic records yet. Please check back later.</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Exam Type</th>
                      <th>Marks</th>
                      <th>Total</th>
                      <th>Percentage</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((rec, index) => (
                      <tr key={index}>
                        <td>{rec.subject}</td>
                        <td>{rec.examType}</td>
                        <td>{rec.marks}</td>
                        <td>{rec.totalMarks}</td>
                        <td>
                          <span className={`percentage-badge ${parseFloat(rec.percentage) >= 50 ? 'pass' : 'fail'}`}>
                            {rec.percentage}%
                          </span>
                        </td>
                        <td>
                          <span className="status-badge published">✅ Published</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );
      case "announcements":
        return (
          <div className="section-content">
            <h2>College Announcements</h2>
            <div className="announcements-list">
              {announcements.length === 0 ? (
                <div className="announcement-card">
                  <h3>Welcome to College!</h3>
                  <p>No new announcements at this time.</p>
                  <span className="date">--</span>
                </div>
              ) : (
                announcements.map((ann, index) => (
                  <div key={index} className="announcement-card">
                    <h3>{ann.title}</h3>
                    <p>{ann.message}</p>
                    <span className="date">{ann.date || new Date().toLocaleDateString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      case "attendance":
        return (
          <div className="section-content">
            <h2>📊 My Attendance Records</h2>
            <div className="attendance-records-list">
              {attendanceRecords.length === 0 ? (
                <div className="no-attendance">
                  <p>No attendance records found.</p>
                </div>
              ) : (
                <table className="attendance-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Type</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceRecords.map((record, index) => (
                      <tr key={index}>
                        <td>{record.date}</td>
                        <td>{record.time}</td>
                        <td>
                          <span className={`type-badge ${record.type?.toLowerCase()}`}>
                            {record.type}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${record.status?.toLowerCase()}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );
      case "notifications":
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
            <div className="welcome-section">
              <h1>Welcome {studentInfo?.name || studentName} 👋</h1>
              <p className="welcome-subtitle">Here's your academic overview</p>
            </div>
            
            {/* Student Information Card */}
            <div className="student-info-card">
              <div className="student-info-header">
                <div className="student-avatar">
                  <span className="avatar-icon">👨‍🎓</span>
                </div>
                <div className="student-basic-info">
                  <h2>{studentInfo?.name || studentName}</h2>
                  <span className="student-role">{studentRole.toUpperCase()}</span>
                </div>
              </div>
              <div className="student-details-grid">
                <div className="detail-item">
                  <span className="detail-label">Student ID</span>
                  <span className="detail-value">{studentInfo?.studentId || studentId}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Roll Number</span>
                  <span className="detail-value">{studentInfo?.rollNumber || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Class</span>
                  <span className="detail-value">{studentInfo?.class || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Branch</span>
                  <span className="detail-value">{studentInfo?.branch || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Division</span>
                  <span className="detail-value">{studentInfo?.division || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Batch</span>
                  <span className="detail-value">{studentInfo?.batch || 'N/A'}</span>
                </div>
              </div>
            </div>
            
            <div className="dashboard-cards">
              {/* Timetable Card */}
              <div className="card" onClick={() => setActiveSection("timetable")}>
                <h3>📅 Timetable</h3>
                <p>{timetable.length} classes scheduled</p>
              </div>

              {/* Attendance Card */}
              <div className="card" onClick={() => setActiveSection("attendance")}>
                <h3>✅ Attendance</h3>
                {attendance.length > 0 ? (
                  <p>
                    {(() => {
                      const total = attendance.reduce((acc, r) => acc + (r.present || 0) + (r.absent || 0), 0);
                      const present = attendance.reduce((acc, r) => acc + (r.present || 0), 0);
                      return total > 0 ? `${((present / total) * 100).toFixed(1)}%` : 'N/A';
                    })()} overall
                  </p>
                ) : (
                  <p>No data</p>
                )}
              </div>

              {/* Academic Records Card */}
              <div className="card" onClick={() => setActiveSection("records")}>
                <h3>📚 Academic Records</h3>
                <p>{records.length} subjects</p>
              </div>

              {/* Announcements Card */}
              <div className="card" onClick={() => setActiveSection("announcements")}>
                <h3>📢 Announcements</h3>
                <p>{announcements.length} new</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Student Panel</h2>
        <ul>
          <li 
            className={activeSection === "dashboard" ? "active" : ""} 
            onClick={() => setActiveSection("dashboard")}
          >
            🏠 Dashboard
          </li>
          <li 
            className={activeSection === "timetable" ? "active" : ""} 
            onClick={() => setActiveSection("timetable")}
          >
            📅 Timetable
          </li>

          <li 
            className={activeSection === "records" ? "active" : ""} 
            onClick={() => setActiveSection("records")}
          >
            📚 Academic Records
          </li>
          <li 
            className={activeSection === "announcements" ? "active" : ""} 
            onClick={() => setActiveSection("announcements")}
          >
            📢 Announcements
          </li>
          <li 
            className={activeSection === "attendance" ? "active" : ""} 
            onClick={() => setActiveSection("attendance")}
          >
            📊 My Attendance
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
        userRole="student"
      />
    </div>
  );
}
