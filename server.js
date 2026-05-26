import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import libraryRoutes from "./libraryRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Library Routes
app.use("/api/library", libraryRoutes);

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err));

// ==================== TEACHER ROUTES ====================

// Get all teachers
app.get("/api/teachers", async (req, res) => {
  try {
    const teachers = await mongoose.connection.collection("teachers").find({}).toArray();
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch teachers" });
  }
});

// Add new teacher(s)
app.post("/api/teachers/add", async (req, res) => {
  try {
    const teachers = req.body;
    if (!Array.isArray(teachers)) {
      await mongoose.connection.collection("teachers").insertOne(teachers);
    } else {
      await mongoose.connection.collection("teachers").insertMany(teachers);
    }
    res.status(201).json({ message: "Teacher(s) added successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to add teacher" });
  }
});

// Delete teacher
app.delete("/api/teachers/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("teachers").deleteOne({ _id: new mongoose.Types.ObjectId(req.params.id) });
    res.json({ message: "Teacher deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete teacher" });
  }
});

// ==================== TIMETABLE ROUTES ====================

// Get teacher timetable
app.get("/api/teacher-timetable/:teacherId", async (req, res) => {
  try {
    const timetable = await mongoose.connection.collection("timetable").find({ teacherId: req.params.teacherId }).toArray();
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch timetable" });
  }
});

// Add timetable entries
app.post("/api/timetable/add", async (req, res) => {
  try {
    const entries = req.body;
    await mongoose.connection.collection("timetable").insertMany(entries);
    res.status(201).json({ message: "Timetable added successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to add timetable" });
  }
});

// ==================== STUDENT RECORDS ROUTES ====================

// Student Schema
const studentSchema = new mongoose.Schema({
  studentId: String,
  name: String,
  class: String,
  branch: String,
  division: String,
  batch: String,
  rollNumber: Number
});

// Marks Schema
const marksSchema = new mongoose.Schema({
  studentId: String,
  studentName: String,
  class: String,
  branch: String,
  division: String,
  batch: String,
  rollNumber: Number,
  examType: String,
  semester: String,
  subject: String,
  marks: Number,
  totalMarks: Number,
  percentage: String,
  teacherId: String,
  published: { type: Boolean, default: false },
  batchId: String,
  createdAt: { type: Date, default: Date.now },
  publishedAt: Date,
  unpublishedAt: Date,
  date: { type: Date, default: Date.now }
});

// Get student by roll number
app.get("/api/students/roll/:class/:branch/:division/:batch/:rollNumber", async (req, res) => {
  try {
    const { class: classYear, branch, division, batch, rollNumber } = req.params;
    const student = await mongoose.connection.collection("students").findOne({
      class: classYear,
      branch: branch,
      division: division,
      batch: batch,
      rollNumber: parseInt(rollNumber)
    });
    res.json(student || {});
  } catch (error) {
    res.status(500).json({ error: "Error fetching student" });
  }
});

// Get all students
app.get("/api/students", async (req, res) => {
  try {
    const students = await mongoose.connection.collection("students").find({}).toArray();
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: "Error fetching students" });
  }
});

// Get student by studentId
app.get("/api/students/:studentId", async (req, res) => {
  try {
    const student = await mongoose.connection.collection("students").findOne({ 
      studentId: req.params.studentId 
    });
    if (student) {
      res.json(student);
    } else {
      // Check users collection as fallback
      const user = await mongoose.connection.collection("users").findOne({ 
        studentId: req.params.studentId,
        role: "student"
      });
      if (user) {
        res.json(user);
      } else {
        res.status(404).json({ error: "Student not found" });
      }
    }
  } catch (error) {
    res.status(500).json({ error: "Error fetching student" });
  }
});

// Get user by studentId from users collection
app.get("/api/users/:studentId", async (req, res) => {
  try {
    const user = await mongoose.connection.collection("users").findOne({ 
      studentId: req.params.studentId,
      role: "student"
    });
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ error: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ error: "Error fetching user" });
  }
});

// Save marks
app.post("/api/marks", async (req, res) => {
  try {
    await mongoose.connection.collection("marks").insertOne(req.body);
    res.status(201).json({ message: "Marks saved successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error saving marks" });
  }
});

// Get student marks
app.get("/api/marks/:studentId", async (req, res) => {
  try {
    const marks = await mongoose.connection.collection("marks").find({ studentId: req.params.studentId }).toArray();
    res.json(marks);
  } catch (error) {
    res.status(500).json({ error: "Error fetching marks" });
  }
});

// Delete marks
app.delete("/api/marks/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("marks").deleteOne({ _id: new mongoose.Types.ObjectId(req.params.id) });
    res.json({ message: "Marks deleted" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting marks" });
  }
});

// Bulk save marks
app.post("/api/marks/bulk", async (req, res) => {
  try {
    const marksArray = req.body;
    if (!Array.isArray(marksArray) || marksArray.length === 0) {
      return res.status(400).json({ error: "Invalid marks data" });
    }
    await mongoose.connection.collection("marks").insertMany(marksArray);
    res.status(201).json({ message: "Marks saved successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error saving marks" });
  }
});

// Publish marks for specific exam type
app.put("/api/marks/publish/:studentId/:examType", async (req, res) => {
  try {
    const { studentId, examType } = req.params;
    await mongoose.connection.collection("marks").updateMany(
      { studentId: studentId, examType: examType },
      { $set: { published: true, publishedAt: new Date() } }
    );
    
    // Create notification for student
    await mongoose.connection.collection("notifications").insertOne({
      studentId: studentId,
      type: "marks_published",
      message: `Your ${examType} marks have been published`,
      examType: examType,
      read: false,
      createdAt: new Date()
    });
    
    res.json({ message: "Marks published successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error publishing marks" });
  }
});

// Unpublish marks for specific exam type
app.put("/api/marks/unpublish/:studentId/:examType", async (req, res) => {
  try {
    const { studentId, examType } = req.params;
    await mongoose.connection.collection("marks").updateMany(
      { studentId: studentId, examType: examType },
      { $set: { published: false, unpublishedAt: new Date() } }
    );
    res.json({ message: "Marks unpublished successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error unpublishing marks" });
  }
});

// Delete a specific batch of marks
app.delete("/api/marks/batch/:batchId", async (req, res) => {
  try {
    const { batchId } = req.params;
    console.log("Deleting batch with batchId:", batchId);
    
    // Handle both new batches (with batchId) and legacy batches (without batchId)
    let result;
    if (batchId.startsWith("legacy_")) {
      // For legacy batches, delete by examType and studentId
      const examType = batchId.replace("legacy_", "");
      console.log("Deleting legacy batch with examType:", examType);
      result = await mongoose.connection.collection("marks").deleteMany({ 
        examType: examType,
        batchId: { $exists: false }
      });
    } else {
      // For new batches, delete by batchId
      result = await mongoose.connection.collection("marks").deleteMany({ batchId: batchId });
    }
    
    console.log("Delete result:", result);
    
    // Verify deletion by checking if any marks still exist with this batchId
    const remainingMarks = await mongoose.connection.collection("marks").find({ batchId: batchId }).toArray();
    console.log("Remaining marks after deletion:", remainingMarks.length);
    
    res.json({ message: "Batch deleted successfully", deletedCount: result.deletedCount, remainingCount: remainingMarks.length });
  } catch (error) {
    console.error("Error deleting batch:", error);
    res.status(500).json({ error: "Error deleting batch" });
  }
});

// Publish a specific batch of marks
app.put("/api/marks/batch/publish/:batchId", async (req, res) => {
  try {
    const { batchId } = req.params;
    const marks = await mongoose.connection.collection("marks").find({ batchId: batchId }).toArray();
    
    if (marks.length === 0) {
      return res.status(404).json({ error: "Batch not found" });
    }
    
    await mongoose.connection.collection("marks").updateMany(
      { batchId: batchId },
      { $set: { published: true, publishedAt: new Date() } }
    );
    
    // Create notification for student and parent
    const studentId = marks[0].studentId;
    const examType = marks[0].examType;
    
    // Create notification for student
    await mongoose.connection.collection("notifications").insertOne({
      studentId: studentId,
      type: "marks_published",
      message: `Your ${examType} marks have been published`,
      examType: examType,
      read: false,
      recipientType: "student",
      createdAt: new Date()
    });
    
    // Create notification for parent
    await mongoose.connection.collection("notifications").insertOne({
      studentId: studentId,
      type: "marks_published",
      message: `Your child's ${examType} marks have been published`,
      examType: examType,
      read: false,
      recipientType: "parent",
      createdAt: new Date()
    });
    
    res.json({ message: "Batch published successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error publishing batch" });
  }
});

// Unpublish a specific batch of marks
app.put("/api/marks/batch/unpublish/:batchId", async (req, res) => {
  try {
    const { batchId } = req.params;
    await mongoose.connection.collection("marks").updateMany(
      { batchId: batchId },
      { $set: { published: false, unpublishedAt: new Date() } }
    );
    res.json({ message: "Batch unpublished successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error unpublishing batch" });
  }
});

// Export marks to different formats
app.get("/api/marks/export/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const format = req.query.format || "excel";
    
    const marks = await mongoose.connection.collection("marks").find({ studentId: studentId }).toArray();
    const student = await mongoose.connection.collection("students").findOne({ studentId: studentId });
    
    if (!marks || marks.length === 0) {
      return res.status(404).json({ error: "No marks found" });
    }
    
    // Create export data
    const exportData = {
      student: student || {},
      marks: marks,
      exportedAt: new Date()
    };
    
    // For now, return JSON (can be enhanced with actual file generation libraries)
    res.json(exportData);
  } catch (error) {
    res.status(500).json({ error: "Error exporting marks" });
  }
});

// Get notifications for student (with recipientType filter)
app.get("/api/notifications/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const recipientType = req.query.type || "student";
    let query = { studentId: studentId };
    
    if (recipientType === "student") {
      // For students, include both new (with recipientType) and legacy (without) notifications
      query = { 
        studentId: studentId,
        $or: [
          { recipientType: "student" },
          { recipientType: { $exists: false } }
        ]
      };
    } else {
      query.recipientType = recipientType;
    }
    
    const notifications = await mongoose.connection.collection("notifications")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: "Error fetching notifications" });
  }
});

// Get notifications for parent
app.get("/api/notifications/parent/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const notifications = await mongoose.connection.collection("notifications")
      .find({ studentId: studentId, recipientType: "parent" })
      .sort({ createdAt: -1 })
      .toArray();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: "Error fetching parent notifications" });
  }
});

// Mark notification as read
app.put("/api/notifications/read/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("notifications").updateOne(
      { _id: new mongoose.Types.ObjectId(req.params.id) },
      { $set: { read: true } }
    );
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    res.status(500).json({ error: "Error updating notification" });
  }
});

// Delete a single notification
app.delete("/api/notifications/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("notifications").deleteOne(
      { _id: new mongoose.Types.ObjectId(req.params.id) }
    );
    res.json({ message: "Notification deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting notification" });
  }
});

// Delete multiple notifications
app.post("/api/notifications/delete-multiple", async (req, res) => {
  try {
    const { notificationIds } = req.body;
    if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
      return res.status(400).json({ error: "No notification IDs provided" });
    }
    const objectIds = notificationIds.map(id => new mongoose.Types.ObjectId(id));
    const result = await mongoose.connection.collection("notifications").deleteMany(
      { _id: { $in: objectIds } }
    );
    res.json({ message: "Notifications deleted successfully", deletedCount: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: "Error deleting notifications" });
  }
});

// Delete all notifications for a student or parent
app.delete("/api/notifications/all/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const recipientType = req.query.type || "student";
    const result = await mongoose.connection.collection("notifications").deleteMany(
      { studentId: studentId, recipientType: recipientType }
    );
    res.json({ message: "All notifications deleted successfully", deletedCount: result.deletedCount });
  } catch (error) {
    res.status(500).json({ error: "Error deleting all notifications" });
  }
});

// Get subjects (with optional class and branch filters)
app.get("/api/subjects", async (req, res) => {
  try {
    const { class: classYear, branch } = req.query;
    let query = {};
    
    if (classYear) query.class = classYear;
    if (branch) query.branch = branch;
    
    const subjects = await mongoose.connection.collection("subjects").find(query).toArray();
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: "Error fetching subjects" });
  }
});

// ==================== FACE RECOGNITION ATTENDANCE ROUTES ====================

// Face Recognition Attendance Schema
const faceAttendanceSchema = new mongoose.Schema({
  studentId: String,
  studentName: String,
  graduationBatch: String, // e.g., "22-26", "23-27", "24-28"
  branch: String,
  semester: String,
  division: String,
  batch: String, // e.g., "A1", "A2", "B1", "B2"
  date: String,
  time: String,
  type: String, // "Theory" or "Practical"
  status: String, // "Present" or "Absent"
  markedBy: String, // teacherId
  markedAt: { type: Date, default: Date.now },
  published: { type: Boolean, default: false }
});

// Face Recognition Student Schema (for face data)
const faceStudentSchema = new mongoose.Schema({
  studentId: String,
  studentName: String,
  graduationBatch: String,
  branch: String,
  semester: String,
  division: String,
  batch: String,
  faceData: String, // Base64 encoded face data or face descriptor
  photos: [String], // Array of photo URLs or base64
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Mark attendance via face recognition
app.post("/api/attendance/face-recognition", async (req, res) => {
  try {
    const attendanceData = req.body;
    await mongoose.connection.collection("faceAttendance").insertOne(attendanceData);
    res.status(201).json({ message: "Attendance marked successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error marking attendance" });
  }
});

// Get attendance records with filters
app.get("/api/attendance/face-records", async (req, res) => {
  try {
    const { graduationBatch, branch, semester, division, batch, date, type } = req.query;
    let query = {};
    
    if (graduationBatch) query.graduationBatch = graduationBatch;
    if (branch) query.branch = branch;
    if (semester) query.semester = semester;
    if (division) query.division = division;
    if (batch) query.batch = batch;
    if (date) query.date = date;
    if (type) query.type = type;
    
    const records = await mongoose.connection.collection("faceAttendance")
      .find(query)
      .sort({ date: -1, time: -1 })
      .toArray();
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Error fetching attendance records" });
  }
});

// Delete attendance record
app.delete("/api/attendance/face-record/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("faceAttendance").deleteOne(
      { _id: new mongoose.Types.ObjectId(req.params.id) }
    );
    res.json({ message: "Attendance record deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting attendance record" });
  }
});

// Publish individual attendance record
app.put("/api/attendance/face-record/publish/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("faceAttendance").updateOne(
      { _id: new mongoose.Types.ObjectId(req.params.id) },
      { $set: { published: true } }
    );
    res.json({ message: "Attendance record published successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error publishing attendance record" });
  }
});

// Unpublish individual attendance record
app.put("/api/attendance/face-record/unpublish/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("faceAttendance").updateOne(
      { _id: new mongoose.Types.ObjectId(req.params.id) },
      { $set: { published: false } }
    );
    res.json({ message: "Attendance record unpublished successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error unpublishing attendance record" });
  }
});

// Publish attendance to students
app.put("/api/attendance/face-publish", async (req, res) => {
  try {
    const { graduationBatch, branch, semester, division, batch, date, type } = req.body;
    let query = {};
    
    if (graduationBatch) query.graduationBatch = graduationBatch;
    if (branch) query.branch = branch;
    if (semester) query.semester = semester;
    if (division) query.division = division;
    if (batch) query.batch = batch;
    if (date) query.date = date;
    if (type) query.type = type;
    
    await mongoose.connection.collection("faceAttendance").updateMany(
      query,
      { $set: { published: true } }
    );
    
    res.json({ message: "Attendance published successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error publishing attendance" });
  }
});

// Unpublish attendance from students
app.put("/api/attendance/face-unpublish", async (req, res) => {
  try {
    const { graduationBatch, branch, semester, division, batch, date, type } = req.body;
    let query = {};
    
    if (graduationBatch) query.graduationBatch = graduationBatch;
    if (branch) query.branch = branch;
    if (semester) query.semester = semester;
    if (division) query.division = division;
    if (batch) query.batch = batch;
    if (date) query.date = date;
    if (type) query.type = type;
    
    await mongoose.connection.collection("faceAttendance").updateMany(
      query,
      { $set: { published: false } }
    );
    
    res.json({ message: "Attendance unpublished successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error unpublishing attendance" });
  }
});

// Add new student to face recognition system
app.post("/api/face-recognition/student", async (req, res) => {
  try {
    const studentData = req.body;
    studentData.updatedAt = new Date();
    
    // Check if student already exists
    const existing = await mongoose.connection.collection("faceStudents").findOne({
      studentId: studentData.studentId
    });
    
    if (existing) {
      // Update existing student
      await mongoose.connection.collection("faceStudents").updateOne(
        { studentId: studentData.studentId },
        { $set: studentData }
      );
      res.json({ message: "Student face data updated successfully" });
    } else {
      // Add new student
      await mongoose.connection.collection("faceStudents").insertOne(studentData);
      res.status(201).json({ message: "Student added to face recognition system successfully" });
    }
  } catch (error) {
    res.status(500).json({ error: "Error adding student to face recognition system" });
  }
});

// Get all students in face recognition system
app.get("/api/face-recognition/students", async (req, res) => {
  try {
    const { graduationBatch, branch, semester, division, batch } = req.query;
    let query = {};
    
    if (graduationBatch) query.graduationBatch = graduationBatch;
    if (branch) query.branch = branch;
    if (semester) query.semester = semester;
    if (division) query.division = division;
    if (batch) query.batch = batch;
    
    const students = await mongoose.connection.collection("faceStudents").find(query).toArray();
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: "Error fetching face recognition students" });
  }
});

// Delete student from face recognition system
app.delete("/api/face-recognition/student/:id", async (req, res) => {
  try {
    await mongoose.connection.collection("faceStudents").deleteOne(
      { _id: new mongoose.Types.ObjectId(req.params.id) }
    );
    res.json({ message: "Student removed from face recognition system" });
  } catch (error) {
    res.status(500).json({ error: "Error removing student from face recognition system" });
  }
});

// Get student's own attendance (for student portal)
app.get("/api/attendance/student/:studentId", async (req, res) => {
  try {
    const records = await mongoose.connection.collection("faceAttendance")
      .find({ 
        studentId: req.params.studentId,
        published: true
      })
      .sort({ date: -1, time: -1 })
      .toArray();
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Error fetching student attendance" });
  }
});

// Get published attendance for parent portal (aggregated by subject)
app.get("/api/attendance/:studentId", async (req, res) => {
  try {
    const { studentId } = req.params;
    const records = await mongoose.connection.collection("faceAttendance")
      .find({ 
        studentId: studentId,
        published: true
      })
      .toArray();
    
    // Aggregate by subject
    const subjectAttendance = {};
    records.forEach(rec => {
      const subject = rec.subject || "General";
      if (!subjectAttendance[subject]) {
        subjectAttendance[subject] = { subject, present: 0, absent: 0 };
      }
      if (rec.status === "present") {
        subjectAttendance[subject].present++;
      } else if (rec.status === "absent") {
        subjectAttendance[subject].absent++;
      }
    });
    
    const aggregated = Object.values(subjectAttendance);
    res.json(aggregated);
  } catch (error) {
    res.status(500).json({ error: "Error fetching attendance" });
  }
});

// ==================== ATTENDANCE ROUTES ====================

// Get all attendance
app.get("/api/all-attendance", async (req, res) => {
  try {
    const attendance = await mongoose.connection.collection("attendance").find({}).toArray();
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: "Error fetching attendance" });
  }
});

// ==================== RECORDS ROUTES ====================

// Get records for a specific student
app.get("/api/records/:studentId", async (req, res) => {
  try {
    const records = await mongoose.connection.collection("records")
      .find({ studentId: req.params.studentId })
      .toArray();
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Error fetching records" });
  }
});

// Get all records
app.get("/api/all-records", async (req, res) => {
  try {
    const records = await mongoose.connection.collection("records").find({}).toArray();
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Error fetching records" });
  }
});

// ==================== LOGIN ROUTES ====================

app.post("/api/login", async (req, res) => {
  try {
    const { role, loginId, password } = req.body;
    
    console.log("Login attempt:", { role, loginId, password });
    
    // First, check the users collection (contains all user types)
    const userFromUsers = await mongoose.connection.collection("users").findOne({ 
      loginId: loginId,
      password: password,
      role: role
    });
    
    console.log("User from users collection:", userFromUsers);
    
    if (userFromUsers) {
      return res.json({ 
        success: true, 
        studentId: userFromUsers.studentId, 
        teacherId: userFromUsers.teacherId, 
        adminId: userFromUsers.adminId,
        parentId: userFromUsers.parentId,
        libraryId: userFromUsers.libraryId,
        accountId: userFromUsers.accountId,
        role: role, 
        name: userFromUsers.name,
        // Include additional student details from users collection
        class: userFromUsers.class,
        branch: userFromUsers.branch,
        division: userFromUsers.division,
        batch: userFromUsers.batch,
        rollNumber: userFromUsers.rollNumber,
        email: userFromUsers.email,
        phone: userFromUsers.phone
      });
    }
    
    // Map frontend role names to collection names
    let collection;
    if (role === "teacher") collection = "teachers";
    else if (role === "student") collection = "students";
    else if (role === "admin" || role === "administration") collection = "admin";
    else if (role === "parent") collection = "parents";
    else if (role === "librarian" || role === "library") collection = "librarians";
    else if (role === "account" || role === "accounts") collection = "accounts";
    else return res.status(400).json({ success: false, error: "Invalid role" });
    
    const user = await mongoose.connection.collection(collection).findOne({ 
      $or: [{ loginId: loginId }, { id: loginId }],
      password: password 
    });
    
    if (user) {
      res.json({ success: true, studentId: user.studentId, teacherId: user.teacherId, adminId: user.id, role: role, name: user.name });
    } else {
      res.json({ success: false, error: "Invalid credentials" });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// ==================== SEED DATA ====================

const seedSampleData = async () => {
  try {
    // Check if students already exist
    const existingStudents = await mongoose.connection.collection("students").countDocuments({});
    if (existingStudents === 0) {
      console.log("Seeding sample student data...");
      
      const sampleStudents = [];
      const branches = ["AIDS", "COMP", "IT"];
      const divisions = ["A", "B"];
      const batches = { "A": ["A1", "A2"], "B": ["B1", "B2"] };
      const classYears = ["FY", "SY", "TY"];
      
      let studentId = 1001;

      for (const year of classYears) {
        for (const branch of branches) {
          for (const division of divisions) {
            for (const batch of (batches[division] || [""])) {
              for (let roll = 1; roll <= 10; roll++) {
                sampleStudents.push({
                  studentId: studentId.toString(),
                  name: "Student " + studentId,
                  class: year,
                  branch: branch,
                  division: division,
                  batch: batch || "",
                  rollNumber: roll,
                  id: studentId.toString(),
                  password: "student" + studentId
                });
                studentId++;
              }
            }
          }
        }
      }
      
      await mongoose.connection.collection("students").insertMany(sampleStudents);
      console.log("Added " + sampleStudents.length + " sample students");
    }
    
    // Check if admin exists
    const existingAdmin = await mongoose.connection.collection("admin").countDocuments({});
    if (existingAdmin === 0) {
      console.log("Seeding admin user...");
      await mongoose.connection.collection("admin").insertOne({
        id: "admin",
        name: "Administrator",
        password: "admin123"
      });
      console.log("Added admin user (id: admin, password: admin123)");
    }

    // Check if teachers exist
    const existingSubjects = await mongoose.connection.collection("subjects").countDocuments({});
    if (existingSubjects === 0) {
      console.log("Seeding sample subject data...");
      
      const sampleSubjects = [
        { name: "Engineering Mathematics I", code: "MATH101", class: "FY", branch: "AIDS" },
        { name: "Engineering Physics I", code: "PHY101", class: "FY", branch: "AIDS" },
        { name: "Basic Electrical", code: "EE101", class: "FY", branch: "AIDS" },
        { name: "Programming", code: "CS101", class: "FY", branch: "AIDS" },
        { name: "Data Structures", code: "CS201", class: "SY", branch: "AIDS" },
        { name: "Database Systems", code: "CS202", class: "SY", branch: "AIDS" },
        { name: "Operating Systems", code: "CS203", class: "SY", branch: "AIDS" },
        { name: "AI & ML", code: "CS301", class: "TY", branch: "AIDS" },
        { name: "Cloud Computing", code: "CS302", class: "TY", branch: "AIDS" },
        { name: "Cyber Security", code: "CS303", class: "TY", branch: "AIDS" },
      ];
      
      await mongoose.connection.collection("subjects").insertMany(sampleSubjects);
      console.log("Added " + sampleSubjects.length + " sample subjects");
    }
  } catch (error) {
    console.error("Error seeding data:", error);
  }
};

// ==================== GET ALL COLLECTIONS ====================

app.get("/api/collections", async (req, res) => {
  try {
    const collections = await mongoose.connection.db.listCollections().toArray();
    res.json(collections.map(c => c.name));
  } catch (error) {
    res.status(500).json({ error: "Error fetching collections" });
  }
});

// ==================== QUERY ANY COLLECTION ====================

app.get("/api/query/:collection", async (req, res) => {
  try {
    const { collection } = req.params;
    const data = await mongoose.connection.collection(collection).find({}).limit(20).toArray();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Error querying collection" });
  }
});

// ==================== CHATBOT API ====================

// Chat Schema
const chatSchema = new mongoose.Schema({
  role: String,
  text: String,
  userRole: String,
  timestamp: { type: Date, default: Date.now }
});

// Smart response system based on role
const getSmartResponse = (message, userRole) => {
  const msg = message.toLowerCase();
  
  // Student responses
  if (userRole === 'student') {
    if (msg.includes('timetable') || msg.includes('schedule')) {
      return "You can view your timetable by going to the **Timetable** section in your dashboard. It shows your daily class schedule including theory, practical, and tutorial sessions.";
    }
    if (msg.includes('attendance')) {
      return "To check your attendance, visit the **Attendance** section. Your attendance is tracked for each subject. Make sure to maintain above 75% to be eligible for exams.";
    }
    if (msg.includes('marks') || msg.includes('grades') || msg.includes('result')) {
      return "Your academic records and marks are available in the **Student Records** section. You can view your internal assessment marks, semester results, and grade cards there.";
    }
    if (msg.includes('fee') || msg.includes('payment')) {
      return "For fee-related queries, please visit the **Accounts** section or contact the accounts department. You can view your fee structure, payment status, and make online payments.";
    }
    if (msg.includes('exam')) {
      return "Exam schedules are announced in the **Announcements** section. You can also check your exam form status and seating arrangement when available.";
    }
    if (msg.includes('library')) {
      return "The **Library** section allows you to search for books, check your issued books, and view due dates. You can also renew books online.";
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! I'm your Student Assistant. I can help you with timetable, attendance, academic records, exams, fees, and college announcements. What would you like to know?";
    }
    if (msg.includes('thank')) {
      return "You're welcome! Feel free to ask if you need any more help. I'm here to assist you with any student-related queries.";
    }
    return "I understand you're asking about: " + message + "\n\nAs your Student Assistant, I can help you with:\n- 📅 Timetable & Schedule\n- ✅ Attendance Records\n- 📊 Academic Marks & Grades\n- 💰 Fee Payments\n- 📝 Exam Information\n- 📚 Library Services\n\nPlease let me know which area you'd like to know more about!";
  }
  
  // Teacher responses
  if (userRole === 'teacher') {
    if (msg.includes('timetable') || msg.includes('schedule')) {
      return "You can manage your timetable from the **Timetable** section. You can view your weekly schedule, add classes, and manage practical batches.";
    }
    if (msg.includes('attendance')) {
      return "To mark or view student attendance, go to the **Attendance** section. You can mark attendance for both theory and practical sessions.";
    }
    if (msg.includes('marks') || msg.includes('grades') || msg.includes('result')) {
      return "You can manage student academic records in the **Student Records** section. You can add internal marks, practical assessments, and view student performance.";
    }
    if (msg.includes('exam') || msg.includes('duty')) {
      return "Exam-related information is available in the **Exam** section. You can view your supervisor duties, exam timetable, and seating arrangements.";
    }
    if (msg.includes('student')) {
      return "You can view and manage student information from the **Student Records** section. This includes attendance, marks, and academic performance.";
    }
    if (msg.includes('department') || msg.includes('dept')) {
      return "Department-related information can be managed through the main dashboard. Contact the HOD for department-specific queries.";
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! I'm your Teacher Assistant. I can help you with timetable management, student attendance, academic records, and exam duties. How can I assist you?";
    }
    if (msg.includes('thank')) {
      return "You're welcome! Let me know if you need help with any teacher-related tasks.";
    }
    return "I understand you're asking about: " + message + "\n\nAs your Teacher Assistant, I can help you with:\n- 📅 Timetable Management\n- ✅ Student Attendance\n- 📊 Academic Records & Marks\n- 📝 Exam Duties\n- 👥 Student Information\n\nPlease specify which area you'd like to know more about!";
  }
  
  // Parent responses
  if (userRole === 'parent') {
    if (msg.includes('attendance') || msg.includes('absent')) {
      return "You can view your child's attendance records in the **My Child** section. It shows daily attendance for all subjects. Please ensure your child maintains good attendance (above 75%).";
    }
    if (msg.includes('marks') || msg.includes('grades') || msg.includes('result') || msg.includes('performance')) {
      return "You can view your child's academic performance in the **My Child** section. This includes internal marks, semester results, and overall grade card.";
    }
    if (msg.includes('fee') || msg.includes('payment')) {
      return "For fee-related queries, please check the **Accounts** section. You can view the fee structure, payment status, and make online payments for your child.";
    }
    if (msg.includes('timetable') || msg.includes('schedule')) {
      return "Your child's class timetable is available in the **My Child** section. It shows their daily schedule including theory, practical, and tutorial classes.";
    }
    if (msg.includes('contact') || msg.includes('teacher')) {
      return "You can contact the college for academic concerns through the **Help/Feedback** section or directly through the administration office.";
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! I'm your Parent Assistant. I can help you view your child's attendance, academic performance, and fee status. What would you like to know?";
    }
    if (msg.includes('thank')) {
      return "You're welcome! Feel free to ask if you need any more information about your child's progress.";
    }
    return "I understand you're asking about: " + message + "\n\nAs your Parent Assistant, I can help you with:\n- ✅ Your Child's Attendance\n- 📊 Academic Performance\n- 💰 Fee Payment Status\n- 📅 Class Schedule\n- 📞 Contact Information\n\nPlease let me know which area you'd like to know more about!";
  }
  
  // Admin responses
  if (userRole === 'admin' || userRole === 'administration') {
    if (msg.includes('exam') || msg.includes('timetable')) {
      return "You can generate and manage exam timetables from the **Exam** section. Use the Timetable Generator to create comprehensive exam schedules.";
    }
    if (msg.includes('seating') || msg.includes('arrangement')) {
      return "Seating arrangements for exams can be managed in the **Exam** section. You can allocate seats and generate seating plans.";
    }
    if (msg.includes('supervisor') || msg.includes('duty')) {
      return "Supervisor allocation and duty assignments are handled in the **Exam** section. You can assign teachers to exam duties.";
    }
    if (msg.includes('student') || msg.includes('staff')) {
      return "Student and staff management can be done through the **Admin Dashboard**. You can add, edit, and manage all user records.";
    }
    if (msg.includes('fee') || msg.includes('payment')) {
      return "Fee structure and payment processing can be managed in the **Accounts** section. You can set fees and track payments.";
    }
    if (msg.includes('announcement')) {
      return "You can create college-wide announcements from the **Admin Dashboard**. All users will receive the notifications.";
    }
    if (msg.includes('report') || msg.includes('analytics')) {
      return "Report generation and analytics are available in the **Admin Dashboard**. You can generate various reports for students, staff, and academics.";
    }
    if (msg.includes('form') || msg.includes('scholarship')) {
      return "Exam forms and scholarship applications can be managed from the **Admin Dashboard**. You can review and process applications.";
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! I'm your Administrator Assistant. I can help you with exam timetables, seating arrangements, supervisor allotments, forms, payments, and more. How can I assist you?";
    }
    if (msg.includes('thank')) {
      return "You're welcome! Let me know if you need help with any administrative tasks.";
    }
    return "I understand you're asking about: " + message + "\n\nAs your Administrator Assistant, I can help you with:\n- 📝 Exam Timetable Generation\n- 💺 Seating Arrangements\n- 👨‍🏫 Supervisor Allotments\n- 📋 Forms & Applications\n- 💰 Fee Management\n- 👥 User Management\n- 📢 Announcements\n- 📊 Reports & Analytics\n\nPlease specify which area you'd like to know more about!";
  }
  
  // Library responses
  if (userRole === 'library') {
    if (msg.includes('book') || msg.includes('search')) {
      return "You can search for books in the **Library** section. Use the search feature to find books by title, author, or subject.";
    }
    if (msg.includes('issue') || msg.includes('borrow')) {
      return "You can issue books from the library. Students can borrow up to 5 books and teachers up to 10 books at a time.";
    }
    if (msg.includes('return')) {
      return "Books can be returned at the library counter. Please return books on time to avoid late fees.";
    }
    if (msg.includes('due') || msg.includes('overdue')) {
      return "You can check your issued books and due dates in the **Library** section. Please return books before the due date to avoid penalties.";
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! I'm your Library Assistant. I can help you search for books, check your issued books, and manage returns. How can I assist you?";
    }
    return "I can help you with:\n- 📚 Book Search\n- 📖 Issue & Return\n- ⏰ Due Dates\n\nWhat would you like to know?";
  }
  
  // Accounts responses
  if (userRole === 'accounts') {
    if (msg.includes('fee') || msg.includes('payment')) {
      return "Fee management is available in the **Accounts** section. You can view fee structures, track payments, and manage fee collections.";
    }
    if (msg.includes('student') || msg.includes('parent')) {
      return "You can manage student fee accounts from the **Accounts** section. View payment history and outstanding balances.";
    }
    if (msg.includes('receipt')) {
      return "Payment receipts can be generated and viewed in the **Accounts** section. All transactions are recorded for reference.";
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      return "Hello! I'm your Accounts Assistant. I can help you with fee management, payments, and financial records. How can I assist you?";
    }
    return "I can help you with:\n- 💰 Fee Management\n- 📊 Payment Tracking\n- 🧾 Receipt Generation\n\nWhat would you like to know?";
  }
  
  // Default response
  return "I received your message: \"" + message + "\"\n\nI'm here to help with portal-specific queries. Please let me know what you'd like to know more about, and I'll assist you!";
};

// Chat endpoint - Get AI response
app.post("/api/chat", async (req, res) => {
  try {
    const { message, systemPrompt } = req.body;
    const userRole = req.body.userRole || 'student';
    
    // Get smart response based on role
    const reply = getSmartResponse(message, userRole);
    
    res.json({ reply });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ reply: "Sorry, I encountered an error. Please try again." });
  }
});

// Save chat message
app.post("/api/saveChat", async (req, res) => {
  try {
    const { role, text, userRole } = req.body;
    await mongoose.connection.collection("chats").insertOne({
      role,
      text,
      userRole,
      timestamp: new Date()
    });
    res.json({ success: true });
  } catch (error) {
    console.error("Save chat error:", error);
    res.status(500).json({ error: "Failed to save chat" });
  }
});

// Get chat history
app.get("/api/getChats", async (req, res) => {
  try {
    const { role } = req.query;
    const chats = await mongoose.connection.collection("chats")
      .find({ userRole: role })
      .sort({ timestamp: -1 })
      .limit(50)
      .toArray();
    res.json(chats.reverse());
  } catch (error) {
    console.error("Get chats error:", error);
    res.status(500).json({ error: "Failed to get chats" });
  }
});

// Clear chat history
app.delete("/api/clearChats", async (req, res) => {
  try {
    const { role } = req.query;
    await mongoose.connection.collection("chats").deleteMany({ userRole: role });
    res.json({ success: true });
  } catch (error) {
    console.error("Clear chats error:", error);
    res.status(500).json({ error: "Failed to clear chats" });
  }
});

// ==================== PUBLISHED TIMETABLE ROUTES ====================

// Publish timetable to students
app.post("/api/timetable/publish", async (req, res) => {
  try {
    const { timetable, publishedBy, publishedAt } = req.body;
    
    // Delete any existing published timetable
    await mongoose.connection.collection("publishedTimetable").deleteMany({});
    
    // Insert the new published timetable
    await mongoose.connection.collection("publishedTimetable").insertOne({
      timetable,
      publishedBy,
      publishedAt: publishedAt || new Date(),
      isActive: true
    });
    
    // Create notification for all students about timetable publication
    // Get students from both students and users collections
    const studentsFromStudents = await mongoose.connection.collection("students").find({}).toArray();
    const studentsFromUsers = await mongoose.connection.collection("users").find({ role: "student" }).toArray();
    
    // Combine and deduplicate students
    const allStudents = [...studentsFromStudents, ...studentsFromUsers];
    const uniqueStudents = allStudents.filter((student, index, self) => 
      index === self.findIndex(s => s.studentId === student.studentId)
    );
    
    const studentNotifications = uniqueStudents.map(student => ({
      studentId: student.studentId,
      type: "timetable_published",
      message: `New timetable has been published by ${publishedBy || 'Teacher'}`,
      read: false,
      recipientType: "student",
      createdAt: new Date()
    }));
    
    if (studentNotifications.length > 0) {
      await mongoose.connection.collection("notifications").insertMany(studentNotifications);
    }
    
    res.status(201).json({ message: "Timetable published successfully" });
  } catch (error) {
    console.error("Error publishing timetable:", error);
    res.status(500).json({ error: "Failed to publish timetable" });
  }
});

// Get published timetable for students
app.get("/api/timetable/published", async (req, res) => {
  try {
    const publishedTimetable = await mongoose.connection.collection("publishedTimetable")
      .findOne({ isActive: true }, { sort: { publishedAt: -1 } });
    
    if (publishedTimetable) {
      res.json(publishedTimetable);
    } else {
      res.json({ timetable: null, message: "No timetable published" });
    }
  } catch (error) {
    console.error("Error fetching published timetable:", error);
    res.status(500).json({ error: "Failed to fetch published timetable" });
  }
});

// Unpublish timetable
app.delete("/api/timetable/published", async (req, res) => {
  try {
    await mongoose.connection.collection("publishedTimetable").deleteMany({});
    res.json({ message: "Timetable unpublished successfully" });
  } catch (error) {
    console.error("Error unpublishing timetable:", error);
    res.status(500).json({ error: "Failed to unpublish timetable" });
  }
});

// ==================== SERVER START ====================

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log("Server running on port " + PORT);
  await seedSampleData();
});
