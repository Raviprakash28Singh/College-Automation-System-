import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const FaceRecognitionAttendance = () => {
  const teacherId = localStorage.getItem("teacherId");
  
  // Main view state
  const [activeView, setActiveView] = useState("system"); // "system" or "records"
  
  // Selection states
  const [graduationBatch, setGraduationBatch] = useState("");
  const [branch, setBranch] = useState("");
  const [semester, setSemester] = useState("");
  const [division, setDivision] = useState("");
  const [batch, setBatch] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [attendanceType, setAttendanceType] = useState(""); // "Theory" or "Practical"
  
  // Face recognition states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [recognizedStudent, setRecognizedStudent] = useState(null);
  const [faceStudents, setFaceStudents] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [markedStudents, setMarkedStudents] = useState([]);
  
  // Add student states
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showStudentsList, setShowStudentsList] = useState(false);
  const [newStudent, setNewStudent] = useState({
    studentId: "",
    studentName: "",
    graduationBatch: "",
    branch: "",
    semester: "",
    division: "",
    batch: "",
    faceData: "",
    photos: []
  });
  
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
  
  // Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  
  // Options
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
  
  // Fetch face students when filters change
  useEffect(() => {
    if (graduationBatch && branch && semester && division && batch) {
      fetchFaceStudents();
    }
  }, [graduationBatch, branch, semester, division, batch]);
  
  // Fetch attendance records when filters change
  useEffect(() => {
    if (activeView === "records") {
      fetchAttendanceRecords();
    }
  }, [activeView, recordsFilters]);
  
  const fetchFaceStudents = async () => {
    try {
      const params = new URLSearchParams({
        graduationBatch,
        branch,
        semester,
        division,
        batch
      });
      const res = await fetch(`http://localhost:5000/api/face-recognition/students?${params}`);
      const data = await res.json();
      setFaceStudents(data);
    } catch (err) {
      console.error("Error fetching face students:", err);
    }
  };
  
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
  
  // Start camera for face recognition
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: "user"
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Error accessing camera. Please ensure camera permissions are granted.");
    }
  };
  
  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setRecognizedStudent(null);
  };
  
  // Simulate face recognition (in real implementation, this would use face-api.js or similar)
  const recognizeFace = () => {
    if (!isCameraActive || faceStudents.length === 0) {
      alert("Please start camera and ensure students are loaded in the system.");
      return;
    }
    
    // Simulate recognition - in real implementation, this would use face-api.js
    // For demo purposes, randomly select a student
    const randomIndex = Math.floor(Math.random() * faceStudents.length);
    const student = faceStudents[randomIndex];
    
    setRecognizedStudent({
      studentId: student.studentId,
      studentName: student.studentName,
      confidence: (Math.random() * 20 + 80).toFixed(2) // 80-100% confidence
    });
  };
  
  // Mark attendance for recognized student
  const markAttendance = async () => {
    if (!recognizedStudent) {
      alert("No student recognized. Please recognize a student first.");
      return;
    }
    
    if (markedStudents.includes(recognizedStudent.studentId)) {
      alert("Attendance already marked for this student.");
      return;
    }
    
    // Check if the recognized student is in the face recognition system
    const studentInSystem = faceStudents.find(
      student => student.studentId === recognizedStudent.studentId
    );
    
    if (!studentInSystem) {
      alert(`Student ${recognizedStudent.studentName} (${recognizedStudent.studentId}) is not registered in the face recognition system. Please add the student first before marking attendance.`);
      return;
    }
    
    try {
      const attendanceData = {
        studentId: recognizedStudent.studentId,
        studentName: recognizedStudent.studentName,
        graduationBatch,
        branch,
        semester,
        division,
        batch,
        date,
        time,
        type: attendanceType,
        status: "Present",
        markedBy: teacherId,
        markedAt: new Date(),
        published: false
      };
      
      await fetch("http://localhost:5000/api/attendance/face-recognition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attendanceData)
      });
      
      setMarkedStudents([...markedStudents, recognizedStudent.studentId]);
      setAttendanceList([...attendanceList, attendanceData]);
      setRecognizedStudent(null);
      
      alert(`Attendance marked for ${recognizedStudent.studentName} (${recognizedStudent.studentId})`);
    } catch (err) {
      console.error("Error marking attendance:", err);
      alert("Error marking attendance. Please try again.");
    }
  };
  
  // Add new student to face recognition system
  const handleAddStudent = async () => {
    if (!newStudent.studentId || !newStudent.studentName) {
      alert("Please enter Student ID and Name.");
      return;
    }
    
    // Check if student already exists in the current batch
    const existingStudent = faceStudents.find(
      student => student.studentId === newStudent.studentId
    );
    
    if (existingStudent) {
      alert(`Student with ID ${newStudent.studentId} is already added to the face recognition system. Please use a different Student ID.`);
      return;
    }
    
    try {
      await fetch("http://localhost:5000/api/face-recognition/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent)
      });
      
      alert("Student added to face recognition system successfully!");
      setShowAddStudent(false);
      setNewStudent({
        studentId: "",
        studentName: "",
        graduationBatch: "",
        branch: "",
        semester: "",
        division: "",
        batch: "",
        faceData: "",
        photos: []
      });
      fetchFaceStudents();
    } catch (err) {
      console.error("Error adding student:", err);
      alert("Error adding student. Please try again.");
    }
  };
  
  // Handle photo upload for new student
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    const readers = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    });
    
    Promise.all(readers).then(photos => {
      setNewStudent({ ...newStudent, photos: [...newStudent.photos, ...photos] });
    });
  };
  
  // Capture photo from webcam for new student
  const capturePhoto = () => {
    if (!isCameraActive || !videoRef.current || !canvasRef.current) {
      alert("Please start camera first.");
      return;
    }
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const photo = canvas.toDataURL('image/jpeg');
    
    setNewStudent({ ...newStudent, photos: [...newStudent.photos, photo] });
    alert("Photo captured successfully!");
  };
  
  // Publish attendance to students
  const publishAttendance = async () => {
    if (attendanceList.length === 0) {
      alert("No attendance records to publish.");
      return;
    }
    
    try {
      await fetch("http://localhost:5000/api/attendance/face-publish", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          graduationBatch,
          branch,
          semester,
          division,
          batch,
          date,
          type: attendanceType
        })
      });
      
      alert("Attendance published to students successfully!");
      setAttendanceList([]);
      setMarkedStudents([]);
    } catch (err) {
      console.error("Error publishing attendance:", err);
      alert("Error publishing attendance. Please try again.");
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
  
  // Publish attendance record
  const publishRecord = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/attendance/face-record/publish/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });
      
      setAttendanceRecords(attendanceRecords.map(r => 
        r._id === id ? { ...r, published: true } : r
      ));
      alert("Attendance record published successfully!");
    } catch (err) {
      console.error("Error publishing record:", err);
      alert("Error publishing record. Please try again.");
    }
  };
  
  // Unpublish attendance record
  const unpublishRecord = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/attendance/face-record/unpublish/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });
      
      setAttendanceRecords(attendanceRecords.map(r => 
        r._id === id ? { ...r, published: false } : r
      ));
      alert("Attendance record unpublished successfully!");
    } catch (err) {
      console.error("Error unpublishing record:", err);
      alert("Error unpublishing record. Please try again.");
    }
  };
  
  // Check if all selections are made
  const isSelectionComplete = graduationBatch && branch && semester && division && batch && date && time && attendanceType;
  
  return (
    <div className="face-recognition-attendance">
      <div className="attendance-header">
        <h2>✅ Face Recognition Attendance System</h2>
        <div className="view-toggle">
          <button 
            className={`toggle-btn ${activeView === "system" ? "active" : ""}`}
            onClick={() => setActiveView("system")}
          >
            📷 Attendance System
          </button>
          <button 
            className={`toggle-btn ${activeView === "records" ? "active" : ""}`}
            onClick={() => setActiveView("records")}
          >
            📊 Attendance Records
          </button>
        </div>
      </div>
      
      {activeView === "system" ? (
        <div className="attendance-system">
          {/* Selection Section */}
          <div className="selection-section">
            <h3>📋 Select Class Details</h3>
            <div className="selection-grid">
              <div className="form-group">
                <label>Graduation Batch:</label>
                <select value={graduationBatch} onChange={(e) => setGraduationBatch(e.target.value)}>
                  <option value="">Select Graduation Batch</option>
                  {graduationBatches.map(gb => (
                    <option key={gb} value={gb}>{gb}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Branch:</label>
                <select value={branch} onChange={(e) => setBranch(e.target.value)}>
                  <option value="">Select Branch</option>
                  {branches.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Semester:</label>
                <select value={semester} onChange={(e) => setSemester(e.target.value)}>
                  <option value="">Select Semester</option>
                  {semesters.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Division:</label>
                <select value={division} onChange={(e) => {
                  setDivision(e.target.value);
                  setBatch("");
                }}>
                  <option value="">Select Division</option>
                  {divisions.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Batch:</label>
                <select value={batch} onChange={(e) => setBatch(e.target.value)} disabled={!division}>
                  <option value="">Select Batch</option>
                  {division && batchesByDivision[division]?.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Date:</label>
                <input 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label>Time:</label>
                <input 
                  type="time" 
                  value={time} 
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label>Attendance Type:</label>
                <select value={attendanceType} onChange={(e) => setAttendanceType(e.target.value)}>
                  <option value="">Select Type</option>
                  <option value="Theory">Theory</option>
                  <option value="Practical">Practical</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* Face Recognition Section */}
          {isSelectionComplete && (
            <div className="face-recognition-section">
              <h3>📷 Face Recognition</h3>
              <div className="camera-container">
                <div className="video-wrapper">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted
                    className="camera-video"
                  />
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                </div>
                
                <div className="camera-controls">
                  {!isCameraActive ? (
                    <button className="btn-start-camera" onClick={startCamera}>
                      📷 Start Camera
                    </button>
                  ) : (
                    <button className="btn-stop-camera" onClick={stopCamera}>
                      ⏹️ Stop Camera
                    </button>
                  )}
                  
                  <button 
                    className="btn-recognize" 
                    onClick={recognizeFace}
                    disabled={!isCameraActive || faceStudents.length === 0}
                  >
                    🔍 Recognize Face
                  </button>
                </div>
                
                {recognizedStudent && (
                  <div className="recognized-student">
                    <h4>✅ Student Recognized</h4>
                    <div className="student-info">
                      <p><strong>Name:</strong> {recognizedStudent.studentName}</p>
                      <p><strong>ID:</strong> {recognizedStudent.studentId}</p>
                      <p><strong>Confidence:</strong> {recognizedStudent.confidence}%</p>
                    </div>
                    <button className="btn-mark-attendance" onClick={markAttendance}>
                      ✅ Confirm & Mark Attendance
                    </button>
                  </div>
                )}
              </div>
              

              
              {/* Add Student Button */}
              <div className="student-actions">
                <button className="btn-add-student" onClick={() => setShowAddStudent(true)}>
                  ➕ Add New Student to Face Recognition
                </button>
                <button className="btn-view-students" onClick={() => setShowStudentsList(true)}>
                  📋 View Students List
                </button>
              </div>
            </div>
          )}
          
          {/* Students List Modal */}
          {showStudentsList && (
            <div className="modal-overlay">
              <div className="modal-content students-list-modal">
                <h3>📋 Students in Face Recognition System</h3>
                <div className="students-list-container">
                  {faceStudents.length === 0 ? (
                    <div className="no-students">
                      <p>No students added to the face recognition system yet.</p>
                      <p>Click "Add New Student" to add students.</p>
                    </div>
                  ) : (
                    <table className="students-table">
                      <thead>
                        <tr>
                          <th>Student ID</th>
                          <th>Name</th>
                          <th>Graduation Batch</th>
                          <th>Branch</th>
                          <th>Semester</th>
                          <th>Division</th>
                          <th>Batch</th>
                          <th>Photos</th>
                        </tr>
                      </thead>
                      <tbody>
                        {faceStudents.map((student, index) => (
                          <tr key={index}>
                            <td>{student.studentId}</td>
                            <td>{student.studentName}</td>
                            <td>{student.graduationBatch}</td>
                            <td>{student.branch}</td>
                            <td>{student.semester}</td>
                            <td>{student.division}</td>
                            <td>{student.batch}</td>
                            <td>{student.photos?.length || 0} photo(s)</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div className="modal-actions">
                  <button className="btn-cancel" onClick={() => setShowStudentsList(false)}>
                    ❌ Close
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Add Student Modal */}
          {showAddStudent && (
            <div className="modal-overlay">
              <div className="modal-content">
                <h3>➕ Add New Student to Face Recognition</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Student ID:</label>
                    <input 
                      type="text" 
                      value={newStudent.studentId}
                      onChange={(e) => setNewStudent({...newStudent, studentId: e.target.value})}
                      placeholder="Enter Student ID"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Student Name:</label>
                    <input 
                      type="text" 
                      value={newStudent.studentName}
                      onChange={(e) => setNewStudent({...newStudent, studentName: e.target.value})}
                      placeholder="Enter Student Name"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Graduation Batch:</label>
                    <select value={newStudent.graduationBatch} onChange={(e) => setNewStudent({...newStudent, graduationBatch: e.target.value})}>
                      <option value="">Select</option>
                      {graduationBatches.map(gb => (
                        <option key={gb} value={gb}>{gb}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Branch:</label>
                    <select value={newStudent.branch} onChange={(e) => setNewStudent({...newStudent, branch: e.target.value})}>
                      <option value="">Select</option>
                      {branches.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Semester:</label>
                    <select value={newStudent.semester} onChange={(e) => setNewStudent({...newStudent, semester: e.target.value})}>
                      <option value="">Select</option>
                      {semesters.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Division:</label>
                    <select value={newStudent.division} onChange={(e) => setNewStudent({...newStudent, division: e.target.value, batch: ""})}>
                      <option value="">Select</option>
                      {divisions.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Batch:</label>
                    <select value={newStudent.batch} onChange={(e) => setNewStudent({...newStudent, batch: e.target.value})} disabled={!newStudent.division}>
                      <option value="">Select</option>
                      {newStudent.division && batchesByDivision[newStudent.division]?.map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="photo-upload-section">
                  <h4>📸 Student Photos</h4>
                  <p>Upload photos or capture from webcam for face recognition</p>
                  
                  <div className="photo-options">
                    <div className="upload-option">
                      <label>Upload Photos:</label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        multiple 
                        onChange={handlePhotoUpload}
                      />
                    </div>
                    
                    <div className="capture-option">
                      <label>Or Capture from Webcam:</label>
                      <button className="btn-capture" onClick={capturePhoto} disabled={!isCameraActive}>
                        📷 Capture Photo
                      </button>
                    </div>
                  </div>
                  
                  {newStudent.photos.length > 0 && (
                    <div className="photos-preview">
                      <p>{newStudent.photos.length} photo(s) added</p>
                      <div className="photos-grid">
                        {newStudent.photos.map((photo, index) => (
                          <div key={index} className="photo-item">
                            <img src={photo} alt={`Student ${index + 1}`} className="photo-thumbnail" />
                            <div className="photo-actions">
                              <button 
                                className="btn-retake"
                                onClick={() => {
                                  // Remove the photo and allow retake
                                  const updatedPhotos = newStudent.photos.filter((_, i) => i !== index);
                                  setNewStudent({ ...newStudent, photos: updatedPhotos });
                                }}
                              >
                                🔄 Retake
                              </button>
                              <button 
                                className="btn-delete-photo"
                                onClick={() => {
                                  // Delete the photo
                                  const updatedPhotos = newStudent.photos.filter((_, i) => i !== index);
                                  setNewStudent({ ...newStudent, photos: updatedPhotos });
                                }}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="modal-actions">
                  <button className="btn-save" onClick={handleAddStudent}>
                    💾 Save Student
                  </button>
                  <button className="btn-cancel" onClick={() => setShowAddStudent(false)}>
                    ❌ Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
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
                        <div className="record-actions">
                          {record.published ? (
                            <button 
                              className="btn-unpublish-record"
                              onClick={() => unpublishRecord(record._id)}
                            >
                              🔒 Unpublish
                            </button>
                          ) : (
                            <button 
                              className="btn-publish-record"
                              onClick={() => publishRecord(record._id)}
                            >
                              🔓 Publish
                            </button>
                          )}
                          <button 
                            className="btn-delete-record"
                            onClick={() => deleteRecord(record._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FaceRecognitionAttendance;
