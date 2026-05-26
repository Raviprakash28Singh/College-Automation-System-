import React, { useState } from "react";
import AIChatbot from "./AIChatbot";
import "./App.css";

export default function AdminDashboard() {
  const [isChatOpen, setIsChatOpen] = useState(false); // eslint-disable-line no-unused-vars
  const [activeSection, setActiveSection] = useState("dashboard");
  
  // Exam Timetable State
  const [examTimetable, setExamTimetable] = useState([]);
  const [examForm, setExamForm] = useState({
    examName: "",
    date: "",
    time: "",
    subject: "",
    class: "AIDS",
    year: "TY",
    room: ""
  });
  
  // Seating Arrangement State
  const [seatingArrangement, setSeatingArrangement] = useState([]);
  const [seatingForm, setSeatingForm] = useState({
    class: "AIDS",
    year: "TY",
    examDate: "",
    room: "",
    rows: 10,
    columns: 8
  });
  
  // Supervisor Allotment State
  const [supervisorList, setSupervisorList] = useState([]);
  const [supervisorForm, setSupervisorForm] = useState({
    supervisorName: "",
    department: "",
    examDate: "",
    session: "Forenoon",
    rooms: ""
  });
  
  // Forms & Scholarship State
  const [formsList, setFormsList] = useState([]);
  const [formAvailability, setFormAvailability] = useState({
    threePinId: "",
    showForms: false
  });
  const [newForm, setNewForm] = useState({
    formName: "",
    description: "",
    startDate: "",
    endDate: "",
    isActive: true
  });
  


  // Staff Management State (Office & Ground Workers)
  const [staffList, setStaffList] = useState([
    { id: 1, name: "Ramesh Kumar", designation: "Clerk", department: "Office", category: "office", salary: 25000, phone: "9876543210", email: "ramesh@college.edu" },
    { id: 2, name: "Suresh Patil", designation: "Electrician", department: "Maintenance", category: "ground", salary: 20000, phone: "9876543211", email: "suresh@college.edu" },
    { id: 3, name: "Anita Desai", designation: "Data Entry Operator", department: "Office", category: "office", salary: 22000, phone: "9876543212", email: "anita@college.edu" },
    { id: 4, name: "Rajendra Gawade", designation: "Sweeper", department: "Cleaning", category: "ground", salary: 15000, phone: "9876543213", email: "rajendra@college.edu" },
    { id: 5, name: "Mahesh Chavan", designation: "Bus Driver", department: "Transport", category: "ground", salary: 28000, phone: "9876543214", email: "mahesh@college.edu" },
  ]);
  const [staffForm, setStaffForm] = useState({
    name: "",
    designation: "",
    department: "",
    category: "office", // office or ground
    salary: "",
    phone: "",
    email: ""
  });
  const [staffFilter, setStaffFilter] = useState("all"); // all, office, ground

  // Filters
  const classes = ["AIDS", "CS", "IT", "EXTC", "MECH", "CIVIL"];
  const years = ["FY", "SY", "TY", "LY"];
  const departments = ["Computer", "IT", "EXTC", "Mechanical", "Civil", "Mathematics", "Physics", "Chemistry"];

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Add new staff member
  const addStaff = () => {
    if (!staffForm.name || !staffForm.designation || !staffForm.department) {
      alert("Please fill in all required fields!");
      return;
    }
    const newStaff = {
      id: Date.now(),
      ...staffForm,
      salary: parseInt(staffForm.salary) || 0
    };
    setStaffList([...staffList, newStaff]);
    setStaffForm({
      name: "",
      designation: "",
      department: "",
      category: "office",
      salary: "",
      phone: "",
      email: ""
    });
    alert("Staff member added successfully!");
  };

  // Delete staff member
  const deleteStaff = (id) => {
    if (window.confirm("Are you sure you want to remove this staff member?")) {
      setStaffList(staffList.filter(s => s.id !== id));
    }
  };

  // Generate Exam Timetable Entry
  const addExamTimetable = () => {
    const newEntry = { ...examForm, id: Date.now() };
    setExamTimetable([...examTimetable, newEntry]);
    setExamForm({
      examName: "",
      date: "",
      time: "",
      subject: "",
      class: "AIDS",
      year: "TY",
      room: ""
    });
    alert("Exam added to timetable!");
  };

  // Generate Seating Arrangement
  const generateSeating = () => {
    const seats = [];
    for (let row = 1; row <= seatingForm.rows; row++) {
      for (let col = 1; col <= seatingForm.columns; col++) {
        seats.push({
          row,
          column: col,
          seatNumber: `${row}-${col}`,
          class: seatingForm.class,
          year: seatingForm.year,
          examDate: seatingForm.examDate,
          room: seatingForm.room
        });
      }
    }
    setSeatingArrangement(seats);
    alert(`Seating arrangement generated! Total seats: ${seats.length}`);
  };

  // Add Supervisor
  const addSupervisor = () => {
    const newSupervisor = { ...supervisorForm, id: Date.now() };
    setSupervisorList([...supervisorList, newSupervisor]);
    setSupervisorForm({
      supervisorName: "",
      department: "",
      examDate: "",
      session: "Forenoon",
      rooms: ""
    });
    alert("Supervisor added!");
  };

  // Check 3-pin ID for forms
  const checkThreePinId = () => {
    if (formAvailability.threePinId.length === 3) {
      setFormAvailability({ ...formAvailability, showForms: true });
      // Sample forms data
      setFormsList([
        { id: 1, name: "Exam Form - Sem V", status: "Available", lastDate: "2026-04-15" },
        { id: 2, name: "Scholarship Form - Merit Based", status: "Available", lastDate: "2026-04-20" },
        { id: 3, name: "Exam Form - Sem VI", status: "Not Available", lastDate: "2026-05-01" }
      ]);
    }
  };

  // Add New Form
  const addNewForm = () => {
    setFormsList([...formsList, { ...newForm, id: Date.now() }]);
    setNewForm({
      formName: "",
      description: "",
      startDate: "",
      endDate: "",
      isActive: true
    });
    alert("New form added!");
  };



  const renderContent = () => {
    switch (activeSection) {
      case "exam-timetable":
        return (
          <div className="section-content">
            <h2>📅 Exam Timetable Generator</h2>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Exam Name:</label>
                <input 
                  type="text" 
                  placeholder="e.g., Mid Sem Exam"
                  value={examForm.examName}
                  onChange={(e) => setExamForm({...examForm, examName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Date:</label>
                <input 
                  type="date" 
                  value={examForm.date}
                  onChange={(e) => setExamForm({...examForm, date: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Time:</label>
                <input 
                  type="time" 
                  value={examForm.time}
                  onChange={(e) => setExamForm({...examForm, time: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Subject:</label>
                <input 
                  type="text" 
                  placeholder="Subject name"
                  value={examForm.subject}
                  onChange={(e) => setExamForm({...examForm, subject: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Class:</label>
                <select value={examForm.class} onChange={(e) => setExamForm({...examForm, class: e.target.value})}>
                  {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Year:</label>
                <select value={examForm.year} onChange={(e) => setExamForm({...examForm, year: e.target.value})}>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Room:</label>
                <input 
                  type="text" 
                  placeholder="Room number"
                  value={examForm.room}
                  onChange={(e) => setExamForm({...examForm, room: e.target.value})}
                />
              </div>
            </div>
            
            <button className="btn-primary" onClick={addExamTimetable}>
              + Add Exam
            </button>
            
            <h3>Exam Schedule</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Subject</th>
                  <th>Class</th>
                  <th>Year</th>
                  <th>Room</th>
                </tr>
              </thead>
              <tbody>
                {examTimetable.length === 0 ? (
                  <tr><td colSpan="7">No exams scheduled</td></tr>
                ) : (
                  examTimetable.map((exam, index) => (
                    <tr key={index}>
                      <td>{exam.examName}</td>
                      <td>{exam.date}</td>
                      <td>{exam.time}</td>
                      <td>{exam.subject}</td>
                      <td>{exam.class}</td>
                      <td>{exam.year}</td>
                      <td>{exam.room}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        );
      
      case "seating-arrangement":
        return (
          <div className="section-content">
            <h2>🪑 Seating Arrangement</h2>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Class:</label>
                <select value={seatingForm.class} onChange={(e) => setSeatingForm({...seatingForm, class: e.target.value})}>
                  {classes.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Year:</label>
                <select value={seatingForm.year} onChange={(e) => setSeatingForm({...seatingForm, year: e.target.value})}>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Exam Date:</label>
                <input 
                  type="date" 
                  value={seatingForm.examDate}
                  onChange={(e) => setSeatingForm({...seatingForm, examDate: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Room:</label>
                <input 
                  type="text" 
                  placeholder="Room number"
                  value={seatingForm.room}
                  onChange={(e) => setSeatingForm({...seatingForm, room: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Rows:</label>
                <input 
                  type="number" 
                  min="1" max="20"
                  value={seatingForm.rows}
                  onChange={(e) => setSeatingForm({...seatingForm, rows: parseInt(e.target.value)})}
                />
              </div>
              <div className="form-group">
                <label>Columns:</label>
                <input 
                  type="number" 
                  min="1" max="10"
                  value={seatingForm.columns}
                  onChange={(e) => setSeatingForm({...seatingForm, columns: parseInt(e.target.value)})}
                />
              </div>
            </div>
            
            <button className="btn-primary" onClick={generateSeating}>
              Generate Seating
            </button>
            
            {seatingArrangement.length > 0 && (
              <>
                <h3>Seating Layout - Room {seatingForm.room}</h3>
                <div className="seating-grid" style={{ 
                  gridTemplateColumns: `repeat(${seatingForm.columns}, 1fr)` 
                }}>
                  {seatingArrangement.map((seat, index) => (
                    <div key={index} className="seat">
                      {seat.seatNumber}
                    </div>
                  ))}
                </div>
                <p className="info-text">Total Seats: {seatingArrangement.length}</p>
              </>
            )}
          </div>
        );
      
      case "supervisor-allotment":
        return (
          <div className="section-content">
            <h2>👨‍🏫 Supervisor Allotment</h2>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Supervisor Name:</label>
                <input 
                  type="text" 
                  placeholder="Enter name"
                  value={supervisorForm.supervisorName}
                  onChange={(e) => setSupervisorForm({...supervisorForm, supervisorName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Department:</label>
                <select value={supervisorForm.department} onChange={(e) => setSupervisorForm({...supervisorForm, department: e.target.value})}>
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Exam Date:</label>
                <input 
                  type="date" 
                  value={supervisorForm.examDate}
                  onChange={(e) => setSupervisorForm({...supervisorForm, examDate: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Session:</label>
                <select value={supervisorForm.session} onChange={(e) => setSupervisorForm({...supervisorForm, session: e.target.value})}>
                  <option value="Forenoon">Forenoon (9AM-1PM)</option>
                  <option value="Afternoon">Afternoon (2PM-5PM)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Rooms (comma separated):</label>
                <input 
                  type="text" 
                  placeholder="e.g., A101, A102, A103"
                  value={supervisorForm.rooms}
                  onChange={(e) => setSupervisorForm({...supervisorForm, rooms: e.target.value})}
                />
              </div>
            </div>
            
            <button className="btn-primary" onClick={addSupervisor}>
              + Add Supervisor
            </button>
            
            <h3>Supervisor List</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Exam Date</th>
                  <th>Session</th>
                  <th>Rooms</th>
                </tr>
              </thead>
              <tbody>
                {supervisorList.length === 0 ? (
                  <tr><td colSpan="5">No supervisors assigned</td></tr>
                ) : (
                  supervisorList.map((sup, index) => (
                    <tr key={index}>
                      <td>{sup.supervisorName}</td>
                      <td>{sup.department}</td>
                      <td>{sup.examDate}</td>
                      <td>{sup.session}</td>
                      <td>{sup.rooms}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        );
      
      case "forms-scholarship":
        return (
          <div className="section-content">
            <h2>📄 Forms & Scholarship</h2>
            
            <div className="three-pin-verification">
              <h3>🔐 3-PIN ID Verification</h3>
              <p>Enter college-provided 3-PIN ID to check form availability</p>
              <div className="form-group inline">
                <input 
                  type="password" 
                  maxLength={3}
                  placeholder="Enter 3-PIN ID"
                  value={formAvailability.threePinId}
                  onChange={(e) => {
                    setFormAvailability({ ...formAvailability, threePinId: e.target.value });
                    if (e.target.value.length === 3) checkThreePinId();
                  }}
                />
                <button className="btn-primary" onClick={checkThreePinId}>
                  Verify
                </button>
              </div>
            </div>
            
            {formAvailability.showForms && (
              <>
                <h3>Available Forms</h3>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Form Name</th>
                      <th>Status</th>
                      <th>Last Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formsList.map((form, index) => (
                      <tr key={index}>
                        <td>{form.name}</td>
                        <td>
                          <span className={`status-badge ${form.status === "Available" ? "available" : "unavailable"}`}>
                            {form.status}
                          </span>
                        </td>
                        <td>{form.lastDate}</td>
                        <td>
                          <button className="btn-small" disabled={form.status !== "Available"}>
                            Apply
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <h3>Add New Form</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Form Name:</label>
                    <input 
                      type="text" 
                      placeholder="Form name"
                      value={newForm.formName}
                      onChange={(e) => setNewForm({...newForm, formName: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description:</label>
                    <input 
                      type="text" 
                      placeholder="Description"
                      value={newForm.description}
                      onChange={(e) => setNewForm({...newForm, description: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Start Date:</label>
                    <input 
                      type="date" 
                      value={newForm.startDate}
                      onChange={(e) => setNewForm({...newForm, startDate: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date:</label>
                    <input 
                      type="date" 
                      value={newForm.endDate}
                      onChange={(e) => setNewForm({...newForm, endDate: e.target.value})}
                    />
                  </div>
                </div>
                <button className="btn-success" onClick={addNewForm}>
                  Add Form
                </button>
              </>
            )}
          </div>
        );
      

      
      default:
        return (
          <div className="dashboard-home">
            <h1>Welcome Administrator 🏢</h1>
            
            <div className="dashboard-cards admin-cards">
              <div className="card" onClick={() => setActiveSection("exam-timetable")}>
                <h3>📅 Exam Timetable</h3>
                <p>Generate exam schedule</p>
              </div>
              
              <div className="card" onClick={() => setActiveSection("seating-arrangement")}>
                <h3>🪑 Seating Arrangement</h3>
                <p>Manage exam seating</p>
              </div>
              
              <div className="card" onClick={() => setActiveSection("supervisor-allotment")}>
                <h3>👨‍🏫 Supervisor Allotment</h3>
                <p>Assign supervisors</p>
              </div>
              
              <div className="card" onClick={() => setActiveSection("forms-scholarship")}>
                <h3>📄 Forms & Scholarship</h3>
                <p>Manage exam/scholarship forms</p>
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
        <h2>Admin Panel</h2>
        <ul>
          <li 
            className={activeSection === "dashboard" ? "active" : ""} 
            onClick={() => setActiveSection("dashboard")}
          >
            🏠 Dashboard
          </li>
          <li 
            className={activeSection === "exam-timetable" ? "active" : ""} 
            onClick={() => setActiveSection("exam-timetable")}
          >
            📅 Exam Timetable
          </li>
          <li 
            className={activeSection === "seating-arrangement" ? "active" : ""} 
            onClick={() => setActiveSection("seating-arrangement")}
          >
            🪑 Seating Arrangement
          </li>
          <li 
            className={activeSection === "supervisor-allotment" ? "active" : ""} 
            onClick={() => setActiveSection("supervisor-allotment")}
          >
            👨‍🏫 Supervisor Allotment
          </li>
          <li 
            className={activeSection === "forms-scholarship" ? "active" : ""} 
            onClick={() => setActiveSection("forms-scholarship")}
          >
            📄 Forms & Scholarship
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
        userRole="admin"
      />
    </div>
  );
}
