import React, { useState, useEffect } from "react";
import "./App.css";

const EnhancedStudentRecords = () => {
  // Student lookup state
  const [studentId, setStudentId] = useState("");
  const [studentDetails, setStudentDetails] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  // Marks entry state
  const [examType, setExamType] = useState("");
  const [semester, setSemester] = useState("");
  const [totalMarks, setTotalMarks] = useState(100);
  const [subjects, setSubjects] = useState([]);
  const [marksEntries, setMarksEntries] = useState([]);
  const [marksLoading, setMarksLoading] = useState(false);
  const [marksError, setMarksError] = useState("");
  const [marksSuccess, setMarksSuccess] = useState("");

  // Existing marks state
  const [existingMarks, setExistingMarks] = useState([]);
  const [publishedMarks, setPublishedMarks] = useState([]);
  const [marksBatches, setMarksBatches] = useState([]);

  // Export state
  const [exportFormat, setExportFormat] = useState("excel");

  // Exam type options
  const examTypeOptions = ["UT1", "UT2", "SEM"];
  
  // Semester options based on class
  const getSemesterOptions = (classYear) => {
    if (classYear === "TY") return ["Sem 5", "Sem 6"];
    if (classYear === "SY") return ["Sem 3", "Sem 4"];
    if (classYear === "LY") return ["Sem 7", "Sem 8"];
    return ["Sem 1", "Sem 2"];
  };

  // Add a new subject
  const addSubject = () => {
    setSubjects([...subjects, ""]);
    setMarksEntries([...marksEntries, { subject: "", marks: "", percentage: 0 }]);
  };

  // Remove a subject
  const removeSubject = (index) => {
    if (subjects.length > 1) {
      const newSubjects = subjects.filter((_, i) => i !== index);
      const newMarksEntries = marksEntries.filter((_, i) => i !== index);
      setSubjects(newSubjects);
      setMarksEntries(newMarksEntries);
    }
  };

  // Handle subject name change
  const handleSubjectChange = (index, value) => {
    const newSubjects = [...subjects];
    newSubjects[index] = value;
    setSubjects(newSubjects);
    
    const newMarksEntries = [...marksEntries];
    newMarksEntries[index].subject = value;
    setMarksEntries(newMarksEntries);
  };

  // Fetch student details by ID
  const fetchStudentById = async () => {
    if (!studentId.trim()) {
      setLookupError("Please enter a Student ID");
      return;
    }

    setLookupLoading(true);
    setLookupError("");
    setStudentDetails(null);

    try {
      // First try to fetch from students collection
      let res = await fetch(`http://localhost:5000/api/students/${studentId}`);
      
      if (res.ok) {
        let data = await res.json();
        if (data && data.studentId) {
          setStudentDetails(data);
          // Initialize with empty subjects for user input
          setSubjects([""]);
          setMarksEntries([{ subject: "", marks: "", percentage: 0 }]);
          // Fetch existing marks
          fetchExistingMarks(data.studentId);
          setLookupLoading(false);
          return;
        }
      }

      // If not found in students collection, try users collection
      res = await fetch(`http://localhost:5000/api/users/${studentId}`);
      
      if (res.ok) {
        let data = await res.json();
        if (data && data.studentId) {
          setStudentDetails(data);
          // Initialize with empty subjects for user input
          setSubjects([""]);
          setMarksEntries([{ subject: "", marks: "", percentage: 0 }]);
          // Fetch existing marks
          fetchExistingMarks(data.studentId);
          setLookupLoading(false);
          return;
        }
      }

      // If still not found
      setLookupError("Student not found with this ID. Please check the ID and try again.");
    } catch (err) {
      setLookupError("Error fetching student details: " + err.message + ". Please check if the server is running.");
      console.error("Error fetching student:", err);
    } finally {
      setLookupLoading(false);
    }
  };

  // Fetch existing marks for student and group by batch
  const fetchExistingMarks = async (stuId) => {
    try {
      console.log("Fetching marks for student:", stuId);
      const res = await fetch("http://localhost:5000/api/marks/" + stuId);
      const data = await res.json();
      console.log("Fetched marks data:", data);
      setExistingMarks(data || []);
      
      // Group marks by batchId
      const batches = {};
      (data || []).forEach(mark => {
        const batchId = mark.batchId || "legacy_" + mark.examType;
        if (!batches[batchId]) {
          batches[batchId] = {
            batchId: batchId,
            examType: mark.examType,
            semester: mark.semester,
            createdAt: mark.createdAt,
            published: mark.published,
            marks: []
          };
        }
        batches[batchId].marks.push(mark);
      });
      
      // Convert to array and sort by creation date (newest first)
      const batchesArray = Object.values(batches).sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      console.log("Grouped batches:", batchesArray);
      setMarksBatches(batchesArray);
      
      // Filter published marks
      setPublishedMarks((data || []).filter(m => m.published));
    } catch (err) {
      console.error("Error fetching marks:", err);
    }
  };

  // Handle exam type change
  const handleExamTypeChange = (e) => {
    const type = e.target.value;
    setExamType(type);
    // Set total marks based on exam type
    if (type === "UT1" || type === "UT2") {
      setTotalMarks(20);
    } else if (type === "SEM") {
      setTotalMarks(100);
    }
  };

  // Handle marks entry change
  const handleMarksChange = (index, value) => {
    const newEntries = [...marksEntries];
    newEntries[index].marks = value;
    // Calculate percentage
    const marksNum = parseFloat(value) || 0;
    newEntries[index].percentage = totalMarks > 0 ? ((marksNum / totalMarks) * 100).toFixed(2) : 0;
    setMarksEntries(newEntries);
  };

  // Save marks for all subjects (creates a new batch)
  const saveAllMarks = async () => {
    if (!examType) {
      setMarksError("Please select an exam type");
      return;
    }
    if (examType === "SEM" && !semester) {
      setMarksError("Please select a semester");
      return;
    }
    if (!studentDetails) {
      setMarksError("Please fetch student details first");
      return;
    }

    setMarksLoading(true);
    setMarksError("");
    setMarksSuccess("");

    try {
      const teacherId = localStorage.getItem("teacherId") || "T001";
      const batchId = "batch_" + Date.now(); // Generate unique batch ID
      
      // Prepare marks data for all subjects
      const marksDataArray = marksEntries
        .filter(entry => entry.marks !== "")
        .map(entry => ({
          studentId: studentDetails.studentId,
          studentName: studentDetails.name,
          class: studentDetails.class,
          branch: studentDetails.branch,
          division: studentDetails.division,
          batch: studentDetails.batch,
          rollNumber: studentDetails.rollNumber,
          examType: examType,
          semester: semester,
          subject: entry.subject,
          marks: parseFloat(entry.marks),
          totalMarks: totalMarks,
          percentage: entry.percentage,
          teacherId: teacherId,
          published: false,
          batchId: batchId,
          createdAt: new Date()
        }));

      if (marksDataArray.length === 0) {
        setMarksError("Please enter marks for at least one subject");
        setMarksLoading(false);
        return;
      }

      // Save all marks
      const res = await fetch("http://localhost:5000/api/marks/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(marksDataArray)
      });

      if (res.ok) {
        setMarksSuccess("Marks saved successfully! New batch created.");
        // Refresh existing marks
        fetchExistingMarks(studentDetails.studentId);
        // Clear marks entries
        setMarksEntries(subjects.map(sub => ({ subject: sub, marks: "", percentage: 0 })));
      } else {
        setMarksError("Failed to save marks");
      }
    } catch (err) {
      setMarksError("Error saving marks");
      console.error(err);
    } finally {
      setMarksLoading(false);
    }
  };

  // Publish marks for specific exam type
  const publishMarks = async (examTypeToPublish) => {
    if (!studentDetails) return;

    try {
      const res = await fetch("http://localhost:5000/api/marks/publish/" + studentDetails.studentId + "/" + examTypeToPublish, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });

      if (res.ok) {
        setMarksSuccess("Marks for " + examTypeToPublish + " published successfully!");
        fetchExistingMarks(studentDetails.studentId);
      } else {
        setMarksError("Failed to publish marks");
      }
    } catch (err) {
      setMarksError("Error publishing marks");
      console.error(err);
    }
  };

  // Unpublish marks for specific exam type
  const unpublishMarks = async (examTypeToUnpublish) => {
    if (!studentDetails) return;

    try {
      const res = await fetch("http://localhost:5000/api/marks/unpublish/" + studentDetails.studentId + "/" + examTypeToUnpublish, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });

      if (res.ok) {
        setMarksSuccess("Marks for " + examTypeToUnpublish + " unpublished successfully!");
        fetchExistingMarks(studentDetails.studentId);
      } else {
        setMarksError("Failed to unpublish marks");
      }
    } catch (err) {
      setMarksError("Error unpublishing marks");
      console.error(err);
    }
  };

  // Delete a specific batch of marks
  const deleteBatch = async (batchId) => {
    if (!studentDetails) return;
    
    if (!window.confirm("Are you sure you want to delete this batch of marks? This action cannot be undone.")) {
      return;
    }

    try {
      console.log("Deleting batch:", batchId);
      const res = await fetch("http://localhost:5000/api/marks/batch/" + batchId, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });

      if (res.ok) {
        const data = await res.json();
        console.log("Delete response:", data);
        setMarksSuccess("Batch deleted successfully!");
        // Clear existing marks state first to ensure UI updates
        setExistingMarks([]);
        setMarksBatches([]);
        setPublishedMarks([]);
        // Then refresh from server
        await fetchExistingMarks(studentDetails.studentId);
        // Clear success message after 3 seconds
        setTimeout(() => setMarksSuccess(""), 3000);
      } else {
        const errorData = await res.json();
        setMarksError("Failed to delete batch: " + (errorData.error || "Unknown error"));
      }
    } catch (err) {
      setMarksError("Error deleting batch: " + err.message);
      console.error(err);
    }
  };

  // Publish a specific batch of marks
  const publishBatch = async (batchId) => {
    if (!studentDetails) return;

    try {
      const res = await fetch("http://localhost:5000/api/marks/batch/publish/" + batchId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });

      if (res.ok) {
        setMarksSuccess("Batch published successfully!");
        fetchExistingMarks(studentDetails.studentId);
      } else {
        setMarksError("Failed to publish batch");
      }
    } catch (err) {
      setMarksError("Error publishing batch");
      console.error(err);
    }
  };

  // Unpublish a specific batch of marks
  const unpublishBatch = async (batchId) => {
    if (!studentDetails) return;

    try {
      const res = await fetch("http://localhost:5000/api/marks/batch/unpublish/" + batchId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });

      if (res.ok) {
        setMarksSuccess("Batch unpublished successfully!");
        fetchExistingMarks(studentDetails.studentId);
      } else {
        setMarksError("Failed to unpublish batch");
      }
    } catch (err) {
      setMarksError("Error unpublishing batch");
      console.error(err);
    }
  };

  // Export marks
  const exportMarks = async () => {
    if (!studentDetails) {
      setMarksError("Please fetch student details first");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/marks/export/" + studentDetails.studentId + "?format=" + exportFormat);
      
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "marks_" + studentDetails.studentId + "_" + (exportFormat === "excel" ? "xlsx" : exportFormat);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        setMarksSuccess("Marks exported to " + exportFormat.toUpperCase() + " successfully!");
      } else {
        setMarksError("Failed to export marks");
      }
    } catch (err) {
      setMarksError("Error exporting marks");
      console.error(err);
    }
  };

  // Calculate overall percentage for a batch
  const calculateBatchPercentage = (batch) => {
    if (!batch.marks || batch.marks.length === 0) return 0;
    const totalPercentage = batch.marks.reduce((sum, m) => sum + (parseFloat(m.percentage) || 0), 0);
    return (totalPercentage / batch.marks.length).toFixed(2);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <div className="enhanced-student-records">
      <div className="records-header">
        <h2>📚 Student Records Management</h2>
        <p className="subtitle">Manage student marks and academic records</p>
      </div>

      {/* Section 1: Student Lookup */}
      <div className="records-section student-lookup-section">
        <div className="section-header">
          <span className="section-icon">🔍</span>
          <h3>Student Lookup</h3>
        </div>
        <div className="lookup-container">
          <div className="lookup-input-group">
            <input
              type="text"
              placeholder="Enter Student ID (e.g., S001)"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="student-id-input"
            />
            <button 
              onClick={fetchStudentById} 
              className="lookup-btn"
              disabled={lookupLoading}
            >
              {lookupLoading ? "Searching..." : "Fetch Details"}
            </button>
          </div>
          
          {lookupError && <div className="error-message">{lookupError}</div>}
          
          {studentDetails && (
            <div className="student-details-card">
              <div className="details-header">
                <div className="student-avatar">👨‍🎓</div>
                <div className="student-main-info">
                  <h4>{studentDetails.name}</h4>
                  <span className="student-id-badge">ID: {studentDetails.studentId}</span>
                </div>
              </div>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">Roll Number</span>
                  <span className="detail-value">{studentDetails.rollNumber || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Class</span>
                  <span className="detail-value">{studentDetails.class || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Branch</span>
                  <span className="detail-value">{studentDetails.branch || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Division</span>
                  <span className="detail-value">{studentDetails.division || "N/A"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Batch</span>
                  <span className="detail-value">{studentDetails.batch || "N/A"}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Marks Entry */}
      {studentDetails && (
        <div className="records-section marks-entry-section">
          <div className="section-header">
            <span className="section-icon">📝</span>
            <h3>Marks Entry</h3>
          </div>
          
          <div className="marks-form">
            <div className="form-row">
              <div className="form-group">
                <label>Exam Type:</label>
                <select value={examType} onChange={handleExamTypeChange}>
                  <option value="">Select Exam Type</option>
                  {examTypeOptions.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              {examType === "SEM" && (
                <div className="form-group">
                  <label>Semester:</label>
                  <select value={semester} onChange={(e) => setSemester(e.target.value)}>
                    <option value="">Select Semester</option>
                    {getSemesterOptions(studentDetails.class).map(sem => (
                      <option key={sem} value={sem}>{sem}</option>
                    ))}
                  </select>
                </div>
              )}
              
              <div className="form-group">
                <label>Total Marks:</label>
                <input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(parseInt(e.target.value) || 0)}
                  min="1"
                  className="total-marks-input"
                />
              </div>
            </div>

            {marksError && <div className="error-message">{marksError}</div>}
            {marksSuccess && <div className="success-message">{marksSuccess}</div>}

            <div className="marks-table-container">
              <table className="marks-entry-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Marks (out of {totalMarks})</th>
                    <th>Percentage</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {marksEntries.map((entry, index) => (
                    <tr key={index}>
                      <td className="subject-cell">
                        <input
                          type="text"
                          value={entry.subject}
                          onChange={(e) => handleSubjectChange(index, e.target.value)}
                          placeholder="Enter subject name"
                          className="subject-input"
                        />
                      </td>
                      <td className="marks-cell">
                        <input
                          type="number"
                          value={entry.marks}
                          onChange={(e) => handleMarksChange(index, e.target.value)}
                          placeholder="Enter marks"
                          min="0"
                          max={totalMarks}
                        />
                      </td>
                      <td className="percentage-cell">
                        <span className={"percentage-badge " + (parseFloat(entry.percentage) >= 50 ? 'pass' : 'fail')}>
                          {entry.percentage}%
                        </span>
                      </td>
                      <td className="action-cell">
                        {marksEntries.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSubject(index)}
                            className="btn-remove-subject"
                            title="Remove subject"
                          >
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                type="button"
                onClick={addSubject}
                className="btn-add-subject"
              >
                + Add Subject
              </button>
            </div>

            <div className="form-actions">
              <button 
                onClick={saveAllMarks} 
                className="btn-primary"
                disabled={marksLoading}
              >
                {marksLoading ? "Saving..." : "💾 Save All Marks"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Existing Marks Batches & Publish/Unpublish */}
      {studentDetails && marksBatches.length > 0 && (
        <div className="records-section existing-marks-section">
          <div className="section-header">
            <span className="section-icon">📊</span>
            <h3>Marks History (Batches)</h3>
          </div>

          {marksBatches.map((batch, batchIndex) => (
            <div key={batch.batchId} className="batch-block">
              <div className="batch-header">
                <div className="batch-info">
                  <h4>
                    Batch {batchIndex + 1} - {batch.examType} 
                    {batch.semester && `(${batch.semester})`}
                  </h4>
                  <span className="batch-date">{formatDate(batch.createdAt)}</span>
                </div>
                <div className="batch-actions">
                  <span className="batch-percentage">
                    Overall: {calculateBatchPercentage(batch)}%
                  </span>
                  <div className="batch-buttons">
                    {batch.published ? (
                      <button 
                        onClick={() => unpublishBatch(batch.batchId)}
                        className="btn-unpublish"
                      >
                        🔒 Unpublish
                      </button>
                    ) : (
                      <button 
                        onClick={() => publishBatch(batch.batchId)}
                        className="btn-publish"
                      >
                        🔓 Publish
                      </button>
                    )}
                    <button 
                      onClick={() => deleteBatch(batch.batchId)}
                      className="btn-delete"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>
              
              <table className="existing-marks-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Total</th>
                    <th>Percentage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {batch.marks.map((mark, index) => (
                    <tr key={index}>
                      <td>{mark.subject}</td>
                      <td>{mark.marks}</td>
                      <td>{mark.totalMarks}</td>
                      <td>
                        <span className={"percentage-badge " + (parseFloat(mark.percentage) >= 50 ? 'pass' : 'fail')}>
                          {mark.percentage}%
                        </span>
                      </td>
                      <td>
                        <span className={"status-badge " + (mark.published ? 'published' : 'unpublished')}>
                          {mark.published ? "✅ Published" : "🔒 Unpublished"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Section 4: Export Marks */}
      {studentDetails && existingMarks.length > 0 && (
        <div className="records-section export-section">
          <div className="section-header">
            <span className="section-icon">📤</span>
            <h3>Export Marks</h3>
          </div>
          
          <div className="export-container">
            <div className="export-options">
              <div className="form-group">
                <label>Export Format:</label>
                <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
                  <option value="excel">Excel (.xlsx)</option>
                  <option value="pdf">PDF (.pdf)</option>
                  <option value="word">Word (.docx)</option>
                </select>
              </div>
              <button onClick={exportMarks} className="btn-export">
                📥 Export Marks
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedStudentRecords;
