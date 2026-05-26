import React, { useState, useEffect } from "react";
import AIChatbot from "./AIChatbot";
import SmartTimetableGenerator from "./SmartTimetableGenerator";
import EnhancedStudentRecords from "./EnhancedStudentRecords";
import FaceRecognitionAttendance from "./FaceRecognitionAttendance";
import "./App.css";

export default function TeacherDashboard() {
  const teacherId = localStorage.getItem("teacherId");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  
  // Data states
  const [timetable, setTimetable] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [allRecords, setAllRecords] = useState([]);
  
  // Filter states
  const [selectedClass, setSelectedClass] = useState("AIDS");
  const [selectedYear, setSelectedYear] = useState("FY");
  const [selectedSubject, setSelectedSubject] = useState("");
  
  // Records view states
  const [recordsFilters, setRecordsFilters] = useState({
    graduationBatch: "",
    branch: "",
    semester: "",
    division: "",
    batch: "",
    date: "",
    type: ""
  });
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  
  // Timetable generator state
  const [generatedTimetable, setGeneratedTimetable] = useState([]);
  const [timetableForm, setTimetableForm] = useState({
    day: "Monday",
    time: "09:00-10:00",
    subject: "",
    room: "",
    class: "AIDS"
  });

  // Classes and years
  const classes = ["AIDS", "CS", "IT", "EXTC", "MECH", "CIVIL"];
  const years = ["FY", "SY", "TY", "LY"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const timeSlots = [
    "09:00-10:00", "10:00-11:00", "11:00-11:15", 
    "11:15-12:15", "12:15-01:15", "01:15-02:00",
    "02:00-03:00", "03:00-04:00", "04:00-05:00"
  ];
  
  // Options for attendance records
  const graduationBatches = ["22-26", "23-27", "24-28", "25-29", "26-30"];
  const branches = ["AIDS", "CSE", "CE", "IT", "EXTC", "MECH", "CIVIL"];
  const semesters = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7", "Sem 8"];
  const divisions = ["A", "B", "C", "D"];
  const batchesByDivision = {
    "A": ["A1", "A2", "A3"],
    "B": ["B1", "B2", "B3"],
    "C": ["C1", "C2", "C3"],
    "D": ["D1", "D2", "D3"]
  };

  useEffect(() => {
    fetchAllStudents();
    fetchAllAttendance();
    fetchAllRecords();
    fetchTeacherTimetable();
  }, [teacherId]);

  const fetchAllStudents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/students");
      const data = await res.json();
      setAllStudents(data);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchAllAttendance = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/all-attendance");
      const data = await res.json();
      setAllAttendance(data);
    } catch (err) {
      console.error("Error fetching attendance:", err);
    }
  };

  const fetchAllRecords = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/all-records");
      const data = await res.json();
      setAllRecords(data);
    } catch (err) {
      console.error("Error fetching records:", err);
    }
  };

  const fetchTeacherTimetable = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/teacher-timetable/${teacherId}`);
      const data = await res.json();
      setTimetable(data);
    } catch (err) {
      console.error("Error fetching timetable:", err);
    }
  };

  const generateTimetable = () => {
    const newEntry = {
      ...timetableForm,
      teacherId: teacherId,
      id: Date.now()
    };
    setGeneratedTimetable([...generatedTimetable, newEntry]);
    alert("Timetable entry added!");
  };

  const saveTimetable = async () => {
    try {
      await fetch("http://localhost:5000/api/timetable/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(generatedTimetable)
      });
      alert("Timetable saved successfully!");
    } catch (err) {
      console.error("Error saving timetable:", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Fetch attendance records when filters change
  useEffect(() => {
    if (activeSection === "attendance-records") {
      fetchAttendanceRecords();
    }
  }, [activeSection, recordsFilters]);

  const fetchAttendanceRecords = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(recordsFilters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const res = await fetch(`http://localhost:5000/api/attendance/face-records?${params}`);
      const data = await res.json();
      setAttendanceRecords(data);
    } catch (err) {
      console.error("Error fetching attendance records:", err);
    }
  };

  // Delete attendance record
  const deleteRecord = async (id) => {
    if (!window.confirm("Are you sure you want to delete this attendance record?")) {
      return;
    }
    
    try {
      await fetch(`http://localhost:5000/api/attendance/face-record/${id}`, {
        method: "DELETE"
      });
      
      setAttendanceRecords(attendanceRecords.filter(r => r._id !== id));
      alert("Attendance record deleted successfully!");
    } catch (err) {
      console.error("Error deleting record:", err);
      alert("Error deleting record. Please try again.");
    }
  };

  // Filter students by class and year
  const filteredStudents = allStudents.filter(s => 
    (!selectedClass || s.class === selectedClass) &&
    (!selectedYear || s.year === selectedYear)
  );

  // Filter attendance by class
  const filteredAttendance = allAttendance.filter(a => 
    (!selectedClass || a.class === selectedClass)
  );

  const renderContent = () => {
    switch (activeSection) {
      case "timetable-generator":
        return (
          <div className="section-content">
            <SmartTimetableGenerator />
          </div>
        );
      
      case "student-records":
        return (
          <div className="section-content">
            <EnhancedStudentRecords />
          </div>
        );
      
      case "attendance":
        return (
          <div className="section-content">
            <h2>✅ Attendance Management</h2>
            <div className="attendance-options">
              <div className="attendance-option-card" onClick={() => setActiveSection("attendance-system")}>
                <div className="option-icon">📷</div>
                <h3>Face Recognition Attendance System</h3>
                <p>Mark attendance using face recognition technology</p>
              </div>
              <div className="attendance-option-card" onClick={() => setActiveSection("attendance-records")}>
                <div className="option-icon">📊</div>
                <h3>Attendance Records</h3>
                <p>View and manage attendance records</p>
              </div>
            </div>
          </div>
        );
      
      case "attendance-system":
        return (
          <div className="section-content">
            <FaceRecognitionAttendance />
          </div>
        );
      
      case "attendance-records":
        return (
          <div className="section-content">
            <div className="face-recognition-attendance">
              <div className="attendance-header">
                <h2>📊 Attendance Records</h2>
              </div>
              
              <div className="attendance-records">
                <h3>📊 Attendance Records</h3>
                
                {/* Filters */}
                <div className="filters-section">
                  <h4>🔍 Filter Records</h4>
                  <div className="filters-grid">
                    <div className="form-group">
                      <label>Graduation Batch:</label>
                      <select value={recordsFilters.graduationBatch} onChange={(e) => setRecordsFilters({...recordsFilters, graduationBatch: e.target.value})}>
                        <option value="">All</option>
                        {graduationBatches.map(gb => (
                          <option key={gb} value={gb}>{gb}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Branch:</label>
                      <select value={recordsFilters.branch} onChange={(e) => setRecordsFilters({...recordsFilters, branch: e.target.value})}>
                        <option value="">All</option>
                        {branches.map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Semester:</label>
                      <select value={recordsFilters.semester} onChange={(e) => setRecordsFilters({...recordsFilters, semester: e.target.value})}>
                        <option value="">All</option>
                        {semesters.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Division:</label>
                      <select value={recordsFilters.division} onChange={(e) => setRecordsFilters({...recordsFilters, division: e.target.value})}>
                        <option value="">All</option>
                        {divisions.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Batch:</label>
                      <select value={recordsFilters.batch} onChange={(e) => setRecordsFilters({...recordsFilters, batch: e.target.value})}>
                        <option value="">All</option>
                        {recordsFilters.division && batchesByDivision[recordsFilters.division]?.map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Date:</label>
                      <input 
                        type="date" 
                        value={recordsFilters.date}
                        onChange={(e) => setRecordsFilters({...recordsFilters, date: e.target.value})}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Type:</label>
                      <select value={recordsFilters.type} onChange={(e) => setRecordsFilters({...recordsFilters, type: e.target.value})}>
                        <option value="">All</option>
                        <option value="Theory">Theory</option>
                        <option value="Practical">Practical</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                {/* Records Table */}
                <div className="records-table-container">
                  {attendanceRecords.length === 0 ? (
                    <div className="no-records">
                      <p>No attendance records found.</p>
                    </div>
                  ) : (
                    <table className="records-table">
                      <thead>
                        <tr>
                          <th>Student ID</th>
                          <th>Name</th>
                          <th>Graduation Batch</th>
                          <th>Branch</th>
                          <th>Semester</th>
                          <th>Division</th>
                          <th>Batch</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Type</th>
                          <th>Status</th>
                          <th>Published</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceRecords.map((record, index) => (
                          <tr key={index}>
                            <td>{record.studentId}</td>
                            <td>{record.studentName}</td>
                            <td>{record.graduationBatch}</td>
                            <td>{record.branch}</td>
                            <td>{record.semester}</td>
                            <td>{record.division}</td>
                            <td>{record.batch}</td>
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
                            <td>
                              <span className={`published-badge ${record.published ? 'yes' : 'no'}`}>
                                {record.published ? '✅ Yes' : '❌ No'}
                              </span>
                            </td>
                            <td>
                              <button 
                                className="btn-delete-record"
                                onClick={() => deleteRecord(record._id)}
                              >
                                🗑️ Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="dashboard-home">
            <h1>Welcome Teacher 👨‍🏫</h1>
            <p className="teacher-id">ID: {teacherId}</p>
            
            <div className="dashboard-cards">
              <div className="card" onClick={() => setActiveSection("timetable-generator")}>
                <h3>📅 Timetable Generator</h3>
                <p>Create and manage class schedules</p>
              </div>
              
              <div className="card" onClick={() => setActiveSection("student-records")}>
                <h3>📚 Student Records</h3>
                <p>Manage marks & view academic records</p>
              </div>
              
              <div className="card" onClick={() => setActiveSection("attendance")}>
                <h3>✅ Attendance</h3>
                <p>Track theory & practical attendance</p>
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
        <h2>Teacher Panel</h2>
        <ul>
          <li 
            className={activeSection === "dashboard" ? "active" : ""} 
            onClick={() => setActiveSection("dashboard")}
          >
            🏠 Dashboard
          </li>
          <li 
            className={activeSection === "timetable-generator" ? "active" : ""} 
            onClick={() => setActiveSection("timetable-generator")}
          >
            📅 Timetable Generator
          </li>
          <li 
            className={activeSection === "student-records" ? "active" : ""} 
            onClick={() => setActiveSection("student-records")}
          >
            📚 Student Records
          </li>
          <li 
            className={activeSection === "attendance" ? "active" : ""} 
            onClick={() => setActiveSection("attendance")}
          >
            ✅ Attendance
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
        userRole="teacher"
      />
    </div>
  );
}
