import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const seedDatabase = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected Successfully\n");

    const db = mongoose.connection.db;
    
    // ==================== CLEAR EXISTING DATA ====================
    console.log("🗑️  Clearing existing collections...");
    const collections = await db.listCollections().toArray();
    for (const collection of collections) {
      await db.collection(collection.name).deleteMany({});
    }
    console.log("✅ All collections cleared\n");

    // ==================== 1. USERS COLLECTION ====================
    console.log("👥 Seeding Users collection...");
    const users = [
      {
        loginId: "admin",
        password: "admin123",
        role: "admin",
        name: "System Administrator",
        adminId: "admin",
        email: "admin@college.edu",
        phone: "9876543210",
        createdAt: new Date()
      },
      {
        loginId: "teacher1",
        password: "teacher123",
        role: "teacher",
        name: "Dr. Rajesh Kumar",
        teacherId: "T001",
        email: "rajesh.kumar@college.edu",
        phone: "9876543211",
        department: "Computer Science",
        designation: "Professor",
        createdAt: new Date()
      },
      {
        loginId: "teacher2",
        password: "teacher123",
        role: "teacher",
        name: "Prof. Priya Sharma",
        teacherId: "T002",
        email: "priya.sharma@college.edu",
        phone: "9876543212",
        department: "Information Technology",
        designation: "Associate Professor",
        createdAt: new Date()
      },
      {
        loginId: "ravi",
        password: "2882",
        role: "student",
        name: "Ravi",
        studentId: "S001",
        email: "ravi@college.edu",
        phone: "9876543213",
        class: "TY",
        branch: "COMP",
        division: "A",
        batch: "A1",
        rollNumber: 1,
        createdAt: new Date()
      },
      {
        loginId: "jojo",
        password: "2882",
        role: "student",
        name: "Jojo",
        studentId: "S002",
        email: "jojo@college.edu",
        phone: "9876543214",
        class: "TY",
        branch: "COMP",
        division: "A",
        batch: "A1",
        rollNumber: 2,
        createdAt: new Date()
      },
      {
        loginId: "parent1",
        password: "parent123",
        role: "parent",
        name: "Mr. Suresh Patel",
        parentId: "P001",
        email: "suresh.patel@email.com",
        phone: "9876543215",
        childStudentId: "S001",
        createdAt: new Date()
      },
      {
        loginId: "library1",
        password: "library123",
        role: "library",
        name: "Mrs. Lakshmi Devi",
        libraryId: "L001",
        email: "library@college.edu",
        phone: "9876543216",
        designation: "Head Librarian",
        createdAt: new Date()
      },
      {
        loginId: "accounts1",
        password: "accounts123",
        role: "accounts",
        name: "Mr. Vikram Singh",
        accountId: "A001",
        email: "accounts@college.edu",
        phone: "9876543217",
        designation: "Accounts Manager",
        createdAt: new Date()
      }
    ];
    await db.collection("users").insertMany(users);
    console.log(`✅ Added ${users.length} users\n`);

    // ==================== 2. STUDENTS COLLECTION ====================
    console.log("👨‍🎓 Seeding Students collection...");
    const students = [];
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
              students.push({
                studentId: studentId.toString(),
                name: `Student ${studentId}`,
                class: year,
                branch: branch,
                division: division,
                batch: batch || "",
                rollNumber: roll,
                id: studentId.toString(),
                password: `student${studentId}`,
                email: `student${studentId}@college.edu`,
                phone: `987654${String(studentId).padStart(4, '0')}`,
                createdAt: new Date()
              });
              studentId++;
            }
          }
        }
      }
    }
    await db.collection("students").insertMany(students);
    console.log(`✅ Added ${students.length} students\n`);

    // ==================== 3. TEACHERS COLLECTION ====================
    console.log("👨‍🏫 Seeding Teachers collection...");
    const teachers = [
      {
        teacherId: "T001",
        name: "Dr. Rajesh Kumar",
        email: "rajesh.kumar@college.edu",
        phone: "9876543211",
        department: "Computer Science",
        designation: "Professor",
        specialization: "Data Structures, Algorithms",
        qualification: "Ph.D. Computer Science",
        experience: "15 years",
        password: "teacher123",
        id: "T001",
        createdAt: new Date()
      },
      {
        teacherId: "T002",
        name: "Prof. Priya Sharma",
        email: "priya.sharma@college.edu",
        phone: "9876543212",
        department: "Information Technology",
        designation: "Associate Professor",
        specialization: "Database Systems, Cloud Computing",
        qualification: "M.Tech IT",
        experience: "10 years",
        password: "teacher123",
        id: "T002",
        createdAt: new Date()
      },
      {
        teacherId: "T003",
        name: "Dr. Amit Verma",
        email: "amit.verma@college.edu",
        phone: "9876543218",
        department: "Computer Science",
        designation: "Assistant Professor",
        specialization: "Machine Learning, AI",
        qualification: "Ph.D. AI & ML",
        experience: "8 years",
        password: "teacher123",
        id: "T003",
        createdAt: new Date()
      },
      {
        teacherId: "T004",
        name: "Prof. Sunita Reddy",
        email: "sunita.reddy@college.edu",
        phone: "9876543219",
        department: "Information Technology",
        designation: "Professor",
        specialization: "Operating Systems, Networks",
        qualification: "Ph.D. Computer Science",
        experience: "12 years",
        password: "teacher123",
        id: "T004",
        createdAt: new Date()
      },
      {
        teacherId: "T005",
        name: "Dr. Manoj Singh",
        email: "manoj.singh@college.edu",
        phone: "9876543220",
        department: "AIDS",
        designation: "Associate Professor",
        specialization: "Data Science, Big Data",
        qualification: "Ph.D. Data Science",
        experience: "9 years",
        password: "teacher123",
        id: "T005",
        createdAt: new Date()
      }
    ];
    await db.collection("teachers").insertMany(teachers);
    console.log(`✅ Added ${teachers.length} teachers\n`);

    // ==================== 4. SUBJECTS COLLECTION ====================
    console.log("📚 Seeding Subjects collection...");
    const subjects = [
      // FY AIDS
      { name: "Engineering Mathematics I", code: "MATH101", class: "FY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Engineering Physics I", code: "PHY101", class: "FY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Basic Electrical Engineering", code: "EE101", class: "FY", branch: "AIDS", credits: 3, type: "Theory" },
      { name: "Programming Fundamentals", code: "CS101", class: "FY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Engineering Graphics", code: "ME101", class: "FY", branch: "AIDS", credits: 2, type: "Practical" },
      
      // SY AIDS
      { name: "Data Structures", code: "CS201", class: "SY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Database Management Systems", code: "CS202", class: "SY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Operating Systems", code: "CS203", class: "SY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Computer Networks", code: "CS204", class: "SY", branch: "AIDS", credits: 3, type: "Theory" },
      { name: "Discrete Mathematics", code: "MATH201", class: "SY", branch: "AIDS", credits: 3, type: "Theory" },
      
      // TY AIDS
      { name: "Artificial Intelligence", code: "CS301", class: "TY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Machine Learning", code: "CS302", class: "TY", branch: "AIDS", credits: 4, type: "Theory" },
      { name: "Cloud Computing", code: "CS303", class: "TY", branch: "AIDS", credits: 3, type: "Theory" },
      { name: "Cyber Security", code: "CS304", class: "TY", branch: "AIDS", credits: 3, type: "Theory" },
      { name: "Big Data Analytics", code: "CS305", class: "TY", branch: "AIDS", credits: 4, type: "Theory" },
      
      // FY COMP
      { name: "Engineering Mathematics I", code: "MATH101", class: "FY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Engineering Physics I", code: "PHY101", class: "FY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Basic Electronics", code: "EC101", class: "FY", branch: "COMP", credits: 3, type: "Theory" },
      { name: "C Programming", code: "CS102", class: "FY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Workshop Practice", code: "ME102", class: "FY", branch: "COMP", credits: 2, type: "Practical" },
      
      // SY COMP
      { name: "Object Oriented Programming", code: "CS205", class: "SY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Computer Architecture", code: "CS206", class: "SY", branch: "COMP", credits: 3, type: "Theory" },
      { name: "Software Engineering", code: "CS207", class: "SY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Theory of Computation", code: "CS208", class: "SY", branch: "COMP", credits: 3, type: "Theory" },
      { name: "Digital Logic Design", code: "EC201", class: "SY", branch: "COMP", credits: 3, type: "Theory" },
      
      // TY COMP
      { name: "Compiler Design", code: "CS306", class: "TY", branch: "COMP", credits: 3, type: "Theory" },
      { name: "Web Technologies", code: "CS307", class: "TY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Mobile Application Development", code: "CS308", class: "TY", branch: "COMP", credits: 4, type: "Theory" },
      { name: "Information Security", code: "CS309", class: "TY", branch: "COMP", credits: 3, type: "Theory" },
      { name: "Distributed Systems", code: "CS310", class: "TY", branch: "COMP", credits: 3, type: "Theory" },
      
      // FY IT
      { name: "Engineering Mathematics I", code: "MATH101", class: "FY", branch: "IT", credits: 4, type: "Theory" },
      { name: "Engineering Chemistry", code: "CHEM101", class: "FY", branch: "IT", credits: 4, type: "Theory" },
      { name: "Basic Mechanical Engineering", code: "ME103", class: "FY", branch: "IT", credits: 3, type: "Theory" },
      { name: "Python Programming", code: "CS103", class: "FY", branch: "IT", credits: 4, type: "Theory" },
      { name: "Environmental Studies", code: "ES101", class: "FY", branch: "IT", credits: 2, type: "Theory" },
      
      // SY IT
      { name: "Java Programming", code: "CS209", class: "SY", branch: "IT", credits: 4, type: "Theory" },
      { name: "Web Development", code: "CS210", class: "SY", branch: "IT", credits: 4, type: "Theory" },
      { name: "Data Communication", code: "CS211", class: "SY", branch: "IT", credits: 3, type: "Theory" },
      { name: "Microprocessors", code: "EC202", class: "SY", branch: "IT", credits: 3, type: "Theory" },
      { name: "Statistics & Probability", code: "MATH202", class: "SY", branch: "IT", credits: 3, type: "Theory" },
      
      // TY IT
      { name: "Internet of Things", code: "CS311", class: "TY", branch: "IT", credits: 4, type: "Theory" },
      { name: "Blockchain Technology", code: "CS312", class: "TY", branch: "IT", credits: 3, type: "Theory" },
      { name: "DevOps", code: "CS313", class: "TY", branch: "IT", credits: 3, type: "Theory" },
      { name: "E-Commerce", code: "CS314", class: "TY", branch: "IT", credits: 3, type: "Theory" },
      { name: "Project Management", code: "CS315", class: "TY", branch: "IT", credits: 3, type: "Theory" }
    ];
    await db.collection("subjects").insertMany(subjects);
    console.log(`✅ Added ${subjects.length} subjects\n`);

    // ==================== 5. TIMETABLE COLLECTION ====================
    console.log("📅 Seeding Timetable collection...");
    const timetable = [];
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const timeSlots = [
      { start: "09:00", end: "10:00" },
      { start: "10:00", end: "11:00" },
      { start: "11:15", end: "12:15" },
      { start: "12:15", end: "13:15" },
      { start: "14:00", end: "15:00" },
      { start: "15:00", end: "16:00" },
      { start: "16:15", end: "17:15" }
    ];

    // Create timetable for each teacher
    teachers.forEach((teacher, teacherIndex) => {
      const teacherSubjects = subjects.filter(s => 
        s.branch === (teacher.department === "Computer Science" ? "COMP" : 
                     teacher.department === "Information Technology" ? "IT" : "AIDS")
      ).slice(0, 3);
      
      days.forEach((day, dayIndex) => {
        if (dayIndex < 5) { // Monday to Friday
          const slotIndex = (teacherIndex + dayIndex) % timeSlots.length;
          const subject = teacherSubjects[dayIndex % teacherSubjects.length];
          
          timetable.push({
            teacherId: teacher.teacherId,
            teacherName: teacher.name,
            subject: subject.name,
            subjectCode: subject.code,
            class: subject.class,
            branch: subject.branch,
            division: dayIndex % 2 === 0 ? "A" : "B",
            batch: dayIndex % 2 === 0 ? "A1" : "B1",
            day: day,
            startTime: timeSlots[slotIndex].start,
            endTime: timeSlots[slotIndex].end,
            room: `Room ${101 + teacherIndex}`,
            type: subject.type,
            createdAt: new Date()
          });
        }
      });
    });
    await db.collection("timetable").insertMany(timetable);
    console.log(`✅ Added ${timetable.length} timetable entries\n`);

    // ==================== 6. ATTENDANCE COLLECTION ====================
    console.log("✅ Seeding Attendance collection...");
    const attendance = [];
    const attendanceMonths = ["January", "February", "March", "April", "May", "June"];
    
    students.slice(0, 50).forEach(student => {
      attendanceMonths.forEach(month => {
        subjects.slice(0, 5).forEach(subject => {
          const totalClasses = 20;
          const attendedClasses = Math.floor(Math.random() * 5) + 16; // 16-20 classes
          
          attendance.push({
            studentId: student.studentId,
            studentName: student.name,
            class: student.class,
            branch: student.branch,
            division: student.division,
            batch: student.batch,
            rollNumber: student.rollNumber,
            subject: subject.name,
            subjectCode: subject.code,
            month: month,
            totalClasses: totalClasses,
            attendedClasses: attendedClasses,
            percentage: ((attendedClasses / totalClasses) * 100).toFixed(2),
            createdAt: new Date()
          });
        });
      });
    });
    await db.collection("attendance").insertMany(attendance);
    console.log(`✅ Added ${attendance.length} attendance records\n`);

    // ==================== 7. MARKS COLLECTION ====================
    console.log("📊 Seeding Marks collection...");
    const marks = [];
    const examTypes = ["Internal 1", "Internal 2", "Practical", "Semester"];
    
    students.slice(0, 50).forEach(student => {
      subjects.slice(0, 5).forEach(subject => {
        examTypes.forEach(examType => {
          const totalMarks = examType === "Practical" ? 50 : 100;
          const obtainedMarks = Math.floor(Math.random() * 30) + 70; // 70-100 marks
          
          marks.push({
            studentId: student.studentId,
            studentName: student.name,
            class: student.class,
            branch: student.branch,
            division: student.division,
            batch: student.batch,
            rollNumber: student.rollNumber,
            subject: subject.name,
            subjectCode: subject.code,
            examType: examType,
            marks: obtainedMarks,
            totalMarks: totalMarks,
            percentage: ((obtainedMarks / totalMarks) * 100).toFixed(2),
            grade: obtainedMarks >= 90 ? "A+" : obtainedMarks >= 80 ? "A" : obtainedMarks >= 70 ? "B+" : "B",
            teacherId: teachers[0].teacherId,
            date: new Date(),
            createdAt: new Date()
          });
        });
      });
    });
    await db.collection("marks").insertMany(marks);
    console.log(`✅ Added ${marks.length} marks records\n`);

    // ==================== 8. ACADEMIC RECORDS COLLECTION ====================
    console.log("🎓 Seeding Academic Records collection...");
    const academicRecords = [];
    
    students.slice(0, 50).forEach(student => {
      const totalMarks = 500;
      const obtainedMarks = Math.floor(Math.random() * 150) + 350; // 350-500 marks
      const percentage = ((obtainedMarks / totalMarks) * 100).toFixed(2);
      
      academicRecords.push({
        studentId: student.studentId,
        studentName: student.name,
        class: student.class,
        branch: student.branch,
        division: student.division,
        batch: student.batch,
        rollNumber: student.rollNumber,
        semester: student.class === "FY" ? "Semester 1" : student.class === "SY" ? "Semester 3" : "Semester 5",
        totalMarks: totalMarks,
        obtainedMarks: obtainedMarks,
        percentage: percentage,
        cgpa: (percentage / 9.5).toFixed(2),
        grade: percentage >= 90 ? "A+" : percentage >= 80 ? "A" : percentage >= 70 ? "B+" : percentage >= 60 ? "B" : "C",
        status: percentage >= 40 ? "Pass" : "Fail",
        rank: Math.floor(Math.random() * 50) + 1,
        createdAt: new Date()
      });
    });
    await db.collection("academic_records").insertMany(academicRecords);
    console.log(`✅ Added ${academicRecords.length} academic records\n`);

    // ==================== 9. EXAMS COLLECTION ====================
    console.log("📝 Seeding Exams collection...");
    const exams = [
      {
        examId: "EX001",
        name: "Internal Examination 1",
        type: "Internal",
        class: "TY",
        branch: "COMP",
        startDate: new Date("2024-03-01"),
        endDate: new Date("2024-03-15"),
        duration: "2 hours",
        totalMarks: 100,
        passingMarks: 40,
        status: "Completed",
        createdAt: new Date()
      },
      {
        examId: "EX002",
        name: "Internal Examination 2",
        type: "Internal",
        class: "TY",
        branch: "COMP",
        startDate: new Date("2024-04-01"),
        endDate: new Date("2024-04-15"),
        duration: "2 hours",
        totalMarks: 100,
        passingMarks: 40,
        status: "Completed",
        createdAt: new Date()
      },
      {
        examId: "EX003",
        name: "Semester Examination",
        type: "Semester",
        class: "TY",
        branch: "COMP",
        startDate: new Date("2024-05-01"),
        endDate: new Date("2024-05-30"),
        duration: "3 hours",
        totalMarks: 100,
        passingMarks: 40,
        status: "Scheduled",
        createdAt: new Date()
      },
      {
        examId: "EX004",
        name: "Practical Examination",
        type: "Practical",
        class: "TY",
        branch: "COMP",
        startDate: new Date("2024-04-20"),
        endDate: new Date("2024-04-25"),
        duration: "4 hours",
        totalMarks: 50,
        passingMarks: 20,
        status: "Completed",
        createdAt: new Date()
      },
      {
        examId: "EX005",
        name: "Internal Examination 1",
        type: "Internal",
        class: "SY",
        branch: "IT",
        startDate: new Date("2024-03-01"),
        endDate: new Date("2024-03-15"),
        duration: "2 hours",
        totalMarks: 100,
        passingMarks: 40,
        status: "Completed",
        createdAt: new Date()
      }
    ];
    await db.collection("exams").insertMany(exams);
    console.log(`✅ Added ${exams.length} exams\n`);

    // ==================== 10. NOTIFICATIONS COLLECTION ====================
    console.log("🔔 Seeding Notifications collection...");
    const notifications = [
      {
        title: "Welcome to College Automation System",
        message: "Welcome to the new academic year! Please update your profile and check your timetable.",
        type: "General",
        targetRole: "all",
        priority: "High",
        isRead: false,
        createdAt: new Date()
      },
      {
        title: "Internal Examination Schedule",
        message: "Internal Examination 1 will be conducted from March 1-15, 2024. Please check the exam timetable.",
        type: "Exam",
        targetRole: "student",
        priority: "High",
        isRead: false,
        createdAt: new Date(Date.now() - 86400000)
      },
      {
        title: "Fee Payment Reminder",
        message: "Last date for semester fee payment is March 31, 2024. Please pay your fees on time.",
        type: "Finance",
        targetRole: "student",
        priority: "Medium",
        isRead: false,
        createdAt: new Date(Date.now() - 172800000)
      },
      {
        title: "Library Book Return Notice",
        message: "Please return all borrowed books by March 15, 2024 to avoid late fees.",
        type: "Library",
        targetRole: "student",
        priority: "Medium",
        isRead: false,
        createdAt: new Date(Date.now() - 259200000)
      },
      {
        title: "Staff Meeting",
        message: "Staff meeting scheduled for March 10, 2024 at 3:00 PM in the conference room.",
        type: "Meeting",
        targetRole: "teacher",
        priority: "High",
        isRead: false,
        createdAt: new Date(Date.now() - 345600000)
      },
      {
        title: "Parent-Teacher Meeting",
        message: "Parent-Teacher meeting scheduled for March 20, 2024. Please confirm your availability.",
        type: "Meeting",
        targetRole: "parent",
        priority: "High",
        isRead: false,
        createdAt: new Date(Date.now() - 432000000)
      },
      {
        title: "System Maintenance",
        message: "System will be under maintenance on March 5, 2024 from 10 PM to 2 AM.",
        type: "System",
        targetRole: "all",
        priority: "Low",
        isRead: false,
        createdAt: new Date(Date.now() - 518400000)
      },
      {
        title: "New Course Registration",
        message: "Course registration for next semester starts on April 1, 2024.",
        type: "Academic",
        targetRole: "student",
        priority: "High",
        isRead: false,
        createdAt: new Date(Date.now() - 604800000)
      }
    ];
    await db.collection("notifications").insertMany(notifications);
    console.log(`✅ Added ${notifications.length} notifications\n`);

    // ==================== 11. CHATS COLLECTION ====================
    console.log("💬 Seeding Chats collection...");
    const chats = [
      {
        role: "user",
        text: "Hello, I need help with my timetable",
        userRole: "student",
        timestamp: new Date(Date.now() - 3600000)
      },
      {
        role: "assistant",
        text: "Hello! I'm your Student Assistant. I can help you with timetable, attendance, academic records, exams, fees, and college announcements. What would you like to know?",
        userRole: "student",
        timestamp: new Date(Date.now() - 3590000)
      },
      {
        role: "user",
        text: "How do I check my attendance?",
        userRole: "student",
        timestamp: new Date(Date.now() - 3580000)
      },
      {
        role: "assistant",
        text: "To check your attendance, visit the **Attendance** section. Your attendance is tracked for each subject. Make sure to maintain above 75% to be eligible for exams.",
        userRole: "student",
        timestamp: new Date(Date.now() - 3570000)
      },
      {
        role: "user",
        text: "What about my marks?",
        userRole: "student",
        timestamp: new Date(Date.now() - 3560000)
      },
      {
        role: "assistant",
        text: "Your academic records and marks are available in the **Student Records** section. You can view your internal assessment marks, semester results, and grade cards there.",
        userRole: "student",
        timestamp: new Date(Date.now() - 3550000)
      },
      {
        role: "user",
        text: "How do I manage student attendance?",
        userRole: "teacher",
        timestamp: new Date(Date.now() - 7200000)
      },
      {
        role: "assistant",
        text: "To mark or view student attendance, go to the **Attendance** section. You can mark attendance for both theory and practical sessions.",
        userRole: "teacher",
        timestamp: new Date(Date.now() - 7190000)
      }
    ];
    await db.collection("chats").insertMany(chats);
    console.log(`✅ Added ${chats.length} chat messages\n`);

    // ==================== 12. PUBLISHED TIMETABLE COLLECTION ====================
    console.log("📤 Seeding Published Timetable collection...");
    const publishedTimetable = {
      timetable: timetable.slice(0, 20), // Publish first 20 entries
      publishedBy: "admin",
      publishedAt: new Date(),
      isActive: true,
      createdAt: new Date()
    };
    await db.collection("publishedTimetable").insertOne(publishedTimetable);
    console.log("✅ Added published timetable\n");

    // ==================== 13. ADMIN COLLECTION ====================
    console.log("👨‍💼 Seeding Admin collection...");
    const admin = {
      id: "admin",
      name: "System Administrator",
      password: "admin123",
      email: "admin@college.edu",
      phone: "9876543210",
      role: "admin",
      permissions: ["all"],
      createdAt: new Date()
    };
    await db.collection("admin").insertOne(admin);
    console.log("✅ Added admin user\n");

    // ==================== 14. PARENTS COLLECTION ====================
    console.log("👨‍👩‍👧 Seeding Parents collection...");
    const parents = [
      {
        parentId: "P001",
        name: "Mr. Suresh Patel",
        email: "suresh.patel@email.com",
        phone: "9876543215",
        childStudentId: "S001",
        childName: "Amit Patel",
        password: "parent123",
        id: "P001",
        createdAt: new Date()
      },
      {
        parentId: "P002",
        name: "Mrs. Anita Gupta",
        email: "anita.gupta@email.com",
        phone: "9876543221",
        childStudentId: "S002",
        childName: "Sneha Gupta",
        password: "parent123",
        id: "P002",
        createdAt: new Date()
      },
      {
        parentId: "P003",
        name: "Mr. Ramesh Kumar",
        email: "ramesh.kumar@email.com",
        phone: "9876543222",
        childStudentId: "S003",
        childName: "Rahul Kumar",
        password: "parent123",
        id: "P003",
        createdAt: new Date()
      }
    ];
    await db.collection("parents").insertMany(parents);
    console.log(`✅ Added ${parents.length} parents\n`);

    // ==================== 15. LIBRARIANS COLLECTION ====================
    console.log("📚 Seeding Librarians collection...");
    const librarians = [
      {
        libraryId: "L001",
        name: "Mrs. Lakshmi Devi",
        email: "library@college.edu",
        phone: "9876543216",
        designation: "Head Librarian",
        password: "library123",
        id: "L001",
        createdAt: new Date()
      },
      {
        libraryId: "L002",
        name: "Mr. Ramesh Kumar",
        email: "ramesh.library@college.edu",
        phone: "9876543223",
        designation: "Assistant Librarian",
        password: "library123",
        id: "L002",
        createdAt: new Date()
      }
    ];
    await db.collection("librarians").insertMany(librarians);
    console.log(`✅ Added ${librarians.length} librarians\n`);

    // ==================== 16. ACCOUNTS COLLECTION ====================
    console.log("💰 Seeding Accounts collection...");
    const accounts = [
      {
        accountId: "A001",
        name: "Mr. Vikram Singh",
        email: "accounts@college.edu",
        phone: "9876543217",
        designation: "Accounts Manager",
        password: "accounts123",
        id: "A001",
        createdAt: new Date()
      },
      {
        accountId: "A002",
        name: "Mrs. Priya Reddy",
        email: "priya.accounts@college.edu",
        phone: "9876543224",
        designation: "Accounts Officer",
        password: "accounts123",
        id: "A002",
        createdAt: new Date()
      }
    ];
    await db.collection("accounts").insertMany(accounts);
    console.log(`✅ Added ${accounts.length} accounts staff\n`);

    // ==================== 17. LIBRARY BOOKS COLLECTION ====================
    console.log("📖 Seeding Library Books collection...");
    const books = [
      // Computer Science Books - FE Year (Semesters 1-4)
      {
        _id: "BK001",
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen, Charles E. Leiserson",
        isbn: "978-0-262-03384-8",
        publisher: "MIT Press",
        category: "Academic",
        subcategory: "Computer Science",
        branch: "COMP",
        academicYear: "FE",
        semester: 2,
        totalQuantity: 5,
        available: 3,
        rack: "CS-01",
        description: "Comprehensive textbook on algorithms",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK002",
        title: "Data Structures and Algorithms",
        author: "Narasimha Karumanchi",
        isbn: "978-81-312-2919-1",
        publisher: "Career Monk",
        category: "Academic",
        subcategory: "Computer Science",
        branch: "COMP",
        academicYear: "FE",
        semester: 3,
        totalQuantity: 4,
        available: 4,
        rack: "CS-02",
        description: "Data structures and algorithms in depth",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK008",
        title: "Discrete Mathematics and Its Applications",
        author: "Kenneth H. Rosen",
        isbn: "978-0-07-338309-5",
        publisher: "McGraw-Hill",
        category: "Academic",
        subcategory: "Mathematics",
        branch: "COMP",
        academicYear: "FE",
        semester: 2,
        totalQuantity: 4,
        available: 4,
        rack: "MATH-01",
        description: "Discrete mathematics fundamentals",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK009",
        title: "Advanced Engineering Mathematics",
        author: "Erwin Kreyszig",
        isbn: "978-81-203-5106-4",
        publisher: "Wiley",
        category: "Academic",
        subcategory: "Mathematics",
        branch: "COMP",
        academicYear: "FE",
        semester: 1,
        totalQuantity: 6,
        available: 6,
        rack: "MATH-02",
        description: "Engineering mathematics comprehensive",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Computer Science Books - SE Year (Semesters 5-6)
      {
        _id: "BK003",
        title: "Database System Concepts",
        author: "Abraham Silberschatz, Henry F. Korth",
        isbn: "978-0-07-295886-7",
        publisher: "McGraw-Hill",
        category: "Academic",
        subcategory: "Database",
        branch: "COMP",
        academicYear: "SE",
        semester: 5,
        totalQuantity: 6,
        available: 5,
        rack: "CS-03",
        description: "Fundamentals of database systems",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK004",
        title: "Operating System Concepts",
        author: "Abraham Silberschatz, Peter Galvin, Greg Gagne",
        isbn: "978-1-119-32091-4",
        publisher: "Wiley",
        category: "Academic",
        subcategory: "Operating Systems",
        branch: "COMP",
        academicYear: "SE",
        semester: 6,
        totalQuantity: 4,
        available: 2,
        rack: "CS-04",
        description: "Core operating system principles",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Computer Science/IT - TE Year (Semesters 7-8)
      {
        _id: "BK007",
        title: "Web Technologies",
        author: "Uttam K. Ray",
        isbn: "978-81-203-5135-4",
        publisher: "PHI Learning",
        category: "Academic",
        subcategory: "Web Development",
        branch: "IT",
        academicYear: "TE",
        semester: 7,
        totalQuantity: 5,
        available: 5,
        rack: "IT-01",
        description: "HTML, CSS, JavaScript and web frameworks",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // AI & DS - TE Year
      {
        _id: "BK005",
        title: "Artificial Intelligence: A Modern Approach",
        author: "Stuart Russell, Peter Norvig",
        isbn: "978-0-13-604259-4",
        publisher: "Pearson",
        category: "Academic",
        subcategory: "Artificial Intelligence",
        branch: "AIDS",
        academicYear: "TE",
        semester: 7,
        totalQuantity: 5,
        available: 4,
        rack: "AIDS-01",
        description: "Comprehensive AI textbook",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK006",
        title: "Machine Learning",
        author: "Tom M. Mitchell",
        isbn: "978-0-07-115467-3",
        publisher: "McGraw-Hill",
        category: "Academic",
        subcategory: "Machine Learning",
        branch: "AIDS",
        academicYear: "TE",
        semester: 8,
        totalQuantity: 3,
        available: 3,
        rack: "AIDS-02",
        description: "Foundations of machine learning",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Human Anatomy & Physiology - TE Year
      {
        _id: "BK016",
        title: "Human Anatomy & Physiology",
        author: "Elaine N. Marieb",
        isbn: "978-0-13-445099-5",
        publisher: "Pearson",
        category: "Academic",
        subcategory: "Human Anatomy & Physiology",
        branch: "AIDS",
        academicYear: "TE",
        semester: 7,
        totalQuantity: 4,
        available: 4,
        rack: "AIDS-03",
        description: "Comprehensive guide to human body systems",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Non-Academic Books (no branch/semester/year)
      {
        _id: "BK010",
        title: "Thinking, Fast and Slow",
        author: "Daniel Kahneman",
        isbn: "978-0-374-53355-7",
        publisher: "Farrar, Straus and Giroux",
        category: "Non-Academic",
        subcategory: "Psychology",
        totalQuantity: 3,
        available: 3,
        rack: "NA-01",
        description: "Nobel Prize winner on cognitive biases and decision making",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK011",
        title: "Mythology: Timeless Tales of Gods and Heroes",
        author: "Edith Hamilton",
        isbn: "978-0-316-73416-3",
        publisher: "Little, Brown and Company",
        category: "Non-Academic",
        subcategory: "Mythology",
        totalQuantity: 3,
        available: 3,
        rack: "NA-02",
        description: "Classic introduction to Greek, Roman, and Norse mythology",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK012",
        title: "Cosmos",
        author: "Carl Sagan",
        isbn: "978-0-375-50832-5",
        publisher: "Random House",
        category: "Non-Academic",
        subcategory: "Space & Astronomy",
        totalQuantity: 3,
        available: 3,
        rack: "NA-03",
        description: "A voyage through space and time exploring the cosmos",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK013",
        title: "Meditations",
        author: "Marcus Aurelius",
        isbn: "978-0-140-44140-0",
        publisher: "Penguin Classics",
        category: "Non-Academic",
        subcategory: "Philosophy",
        totalQuantity: 3,
        available: 3,
        rack: "NA-04",
        description: "Timeless Stoic philosophy by the Roman Emperor",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK014",
        title: "Sapiens: A Brief History of Humankind",
        author: "Yuval Noah Harari",
        isbn: "978-0-06-231609-7",
        publisher: "Harper",
        category: "Non-Academic",
        subcategory: "History",
        totalQuantity: 3,
        available: 3,
        rack: "NA-05",
        description: "History of human evolution and society",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK015",
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        isbn: "978-0-553-38016-3",
        publisher: "Bantam Books",
        category: "Non-Academic",
        subcategory: "Science (General)",
        totalQuantity: 3,
        available: 3,
        rack: "NA-06",
        description: "Fundamentals of cosmology and black holes",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK016",
        title: "Atomic Habits",
        author: "James Clear",
        isbn: "978-0-735-21929-4",
        publisher: "Avery",
        category: "Non-Academic",
        subcategory: "Self-Help",
        totalQuantity: 3,
        available: 3,
        rack: "NA-07",
        description: "An easy and proven way to build good habits and break bad ones",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK017",
        title: "The Intelligent Investor",
        author: "Benjamin Graham",
        isbn: "978-0-061-14420-6",
        publisher: "Harper Business",
        category: "Non-Academic",
        subcategory: "Economics",
        totalQuantity: 2,
        available: 2,
        rack: "NA-08",
        description: "The definitive book on value investing",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK018",
        title: "The Prince",
        author: "Niccolò Machiavelli",
        isbn: "978-0-198-70895-8",
        publisher: "Oxford University Press",
        category: "Non-Academic",
        subcategory: "Political Science",
        totalQuantity: 2,
        available: 2,
        rack: "NA-09",
        description: "Classic political treatise on power and leadership",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK019",
        title: "Pride and Prejudice",
        author: "Jane Austen",
        isbn: "978-0-141-43951-8",
        publisher: "T. Egerton",
        category: "Non-Academic",
        subcategory: "Literature (Classic Fiction)",
        totalQuantity: 3,
        available: 3,
        rack: "NA-10",
        description: "Classic novel of manners and romance",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK020",
        title: "The Alchemist",
        author: "Paulo Coelho",
        isbn: "978-0-06-231500-7",
        publisher: "HarperOne",
        category: "Non-Academic",
        subcategory: "Modern Fiction",
        totalQuantity: 3,
        available: 3,
        rack: "NA-11",
        description: "A fable about following your dreams",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK021",
        title: "The Diary of a Young Girl",
        author: "Anne Frank",
        isbn: "978-0-553-29698-3",
        publisher: "Contact Publishing",
        category: "Non-Academic",
        subcategory: "Biography",
        totalQuantity: 2,
        available: 2,
        rack: "NA-12",
        description: "The powerful diary of a young girl during the Holocaust",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK022",
        title: "The Innovators",
        author: "Walter Isaacson",
        isbn: "978-1-476-70513-0",
        publisher: "Simon & Schuster",
        category: "Non-Academic",
        subcategory: "Technology",
        totalQuantity: 2,
        available: 2,
        rack: "NA-13",
        description: "How a group of inventors created the digital revolution",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK023",
        title: "How Not to Die",
        author: "Michael Greger",
        isbn: "978-1-250-06711-4",
        publisher: "Flatiron Books",
        category: "Non-Academic",
        subcategory: "Health & Fitness",
        totalQuantity: 2,
        available: 2,
        rack: "NA-14",
        description: "Discover the foods scientifically proven to prevent and reverse disease",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK024",
        title: "Zero to One",
        author: "Peter Thiel",
        isbn: "978-0-804-13949-8",
        publisher: "Crown Business",
        category: "Non-Academic",
        subcategory: "Business & Entrepreneurship",
        totalQuantity: 2,
        available: 2,
        rack: "NA-15",
        description: "Notes on startups, or how to build the future",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK025",
        title: "Into the Wild",
        author: "Jon Krakauer",
        isbn: "978-0-385-48680-4",
        publisher: "Villard",
        category: "Non-Academic",
        subcategory: "Travel",
        totalQuantity: 2,
        available: 2,
        rack: "NA-16",
        description: "The true story of a young man's journey into the wild",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK026",
        title: "The Bhagavad Gita",
        author: "Vyasa",
        isbn: "978-0-486-28365-3",
        publisher: "Gita Press",
        category: "Non-Academic",
        subcategory: "Religion & Spirituality",
        totalQuantity: 3,
        available: 3,
        rack: "NA-17",
        description: "Ancient Hindu scripture and philosophical dialogue",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK027",
        title: "Silent Spring",
        author: "Rachel Carson",
        isbn: "978-0-618-24906-4",
        publisher: "Houghton Mifflin",
        category: "Non-Academic",
        subcategory: "Environmental Studies",
        totalQuantity: 2,
        available: 2,
        rack: "NA-18",
        description: "The book that launched the environmental movement",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK028",
        title: "Steal Like an Artist",
        author: "Austin Kleon",
        isbn: "978-0-761-16925-3",
        publisher: "Workman Publishing",
        category: "Non-Academic",
        subcategory: "Art & Creativity",
        totalQuantity: 2,
        available: 2,
        rack: "NA-19",
        description: "10 things nobody told you about being creative",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        _id: "BK029",
        title: "Make It Stick",
        author: "Peter C. Brown",
        isbn: "978-0-674-72901-8",
        publisher: "Harvard University Press",
        category: "Non-Academic",
        subcategory: "Education & Learning",
        totalQuantity: 2,
        available: 2,
        rack: "NA-20",
        description: "The science of successful learning",
        addedBy: "L001",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    await db.collection("books").insertMany(books);
    console.log(`✅ Added ${books.length} books\n`);

    // ==================== 18. DIGITAL LIBRARY COLLECTION ====================
    console.log("💻 Seeding Digital Library collection...");
    // ==================== 18. DIGITAL LIBRARY COLLECTION ====================
console.log("?? Seeding Digital Library collection...");
const digitalLibrary = [
  // ==================== ACADEMIC - COMPUTER SCIENCE ====================
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen, Charles E. Leiserson",
    type: "ebook",
    category: "Academic",
    subcategory: "Computer Science",
    branch: "COMP",
    academicYear: "SE",
    semester: 3,
    isbn: "978-0-262-03384-8",
    publisher: "MIT Press",
    fileUrl: "https://example.com/books/intro-algorithms.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/IIHAlx0yYzI4FYFNqYOLPQwIhVW1VgX_4J6SxU6jA6-p7SJ5gTzAql7cAXh7-1aWvV5qT0yI7yMl0ZQsZ7pKDgWjHp8A2jNTrrZ7jC0z6QcB7bHtVgqtr3ZXcR7Yv6V7Qp6Y4j6E8JQYz9KHs3p8M0fP.png",
    description: "The definitive book on algorithms, suitable for all levels of study. Covers data structures, sorting, dynamic programming, and advanced topics.",
    tags: ["algorithms", "data structures", "CLRS"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Data Structures and Algorithms Made Easy",
    author: "Narasimha Karumanchi",
    type: "ebook",
    category: "Academic",
    subcategory: "Computer Science",
    branch: "COMP",
    academicYear: "SE",
    semester: 3,
    isbn: "978-81-312-2919-1",
    publisher: "Career Monk",
    fileUrl: "https://example.com/books/ds-made-easy.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71Q%2BZYz3xqL.jpg",
    description: "Step-by-step guide to mastering data structures and algorithms for interviews and academics.",
    tags: ["data structures", "algorithms", "interview prep"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Database System Concepts",
    author: "Abraham Silberschatz, Henry F. Korth",
    type: "ebook",
    category: "Academic",
    subcategory: "Database",
    branch: "COMP",
    academicYear: "SE",
    semester: 3,
    isbn: "978-0-07-295886-7",
    publisher: "McGraw-Hill",
    fileUrl: "https://example.com/books/dbms-concepts.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71Q%2BZYz3xqL.jpg",
    description: "Classic textbook covering relational databases, SQL, transaction management, and database design.",
    tags: ["databases", "SQL", "DBMS"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Operating System Concepts",
    author: "Abraham Silberschatz, Peter Galvin, Greg Gagne",
    type: "ebook",
    category: "Academic",
    subcategory: "Operating Systems",
    branch: "COMP",
    academicYear: "TE",
    semester: 7,
    isbn: "978-1-119-32091-4",
    publisher: "Wiley",
    fileUrl: "https://example.com/books/os-concepts.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81F%2BZ4gVhML.jpg",
    description: "The definitive guide to operating systems: processes, memory management, file systems, and distributed systems.",
    tags: ["OS", "processes", "memory management"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Computer Networks",
    author: "Andrew Tanenbaum, David Wetherall",
    type: "ebook",
    category: "Academic",
    subcategory: "Networking",
    branch: "COMP",
    academicYear: "TE",
    semester: 7,
    isbn: "978-0-13-349-286-6",
    publisher: "Pearson",
    fileUrl: "https://example.com/books/computer-networks.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/8112%2BZ1V8ZL.jpg",
    description: "Comprehensive textbook on computer networking principles, protocols, and applications.",
    tags: ["networking", "TCP/IP", "OSI"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ==================== ACADEMIC - AI & ML ====================
  {
    title: "Artificial Intelligence: A Modern Approach",
    author: "Stuart Russell, Peter Norvig",
    type: "ebook",
    category: "Academic",
    subcategory: "Artificial Intelligence",
    branch: "AIDS",
    academicYear: "TE",
    semester: 7,
    isbn: "978-0-13-604259-4",
    publisher: "Pearson",
    fileUrl: "https://example.com/books/aima.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/91m0T9Q6xEL.jpg",
    description: "The leading textbook in AI, covering search, knowledge representation, machine learning, and ethics.",
    tags: ["AI", "machine learning", "robotics"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Machine Learning",
    author: "Tom M. Mitchell",
    type: "ebook",
    category: "Academic",
    subcategory: "Machine Learning",
    branch: "AIDS",
    academicYear: "TE",
    semester: 7,
    isbn: "978-0-07-115467-3",
    publisher: "McGraw-Hill",
    fileUrl: "https://example.com/books/ml-mitchell.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71F%2BZ5m6k3L.jpg",
    description: "Foundational textbook covering decision trees, neural networks, genetic algorithms, and case-based learning.",
    tags: ["ML", "neural networks", "statistical learning"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Pattern Recognition and Machine Learning",
    author: "Christopher M. Bishop",
    type: "ebook",
    category: "Academic",
    subcategory: "Machine Learning",
    branch: "AIDS",
    academicYear: "TE",
    semester: 7,
    isbn: "978-0-387-31073-2",
    publisher: "Springer",
    fileUrl: "https://example.com/books/prml.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81S-Z8gQfSL.jpg",
    description: "Bayesian approach to pattern recognition and machine learning with mathematical foundations.",
    tags: ["Bayesian", "statistical learning", "pattern recognition"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
    type: "ebook",
    category: "Academic",
    subcategory: "Machine Learning",
    branch: "AIDS",
    academicYear: "TE",
    semester: 7,
    isbn: "978-0-262-03561-3",
    publisher: "MIT Press",
    fileUrl: "https://example.com/books/deep-learning.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81V%2BL5r1x9L.jpg",
    description: "Comprehensive textbook on deep learning covering neural networks, CNNs, RNNs, and generative models.",
    tags: ["deep learning", "neural networks", "AI"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ==================== ACADEMIC - WEB DEVELOPMENT ====================
  {
    title: "Web Technologies",
    author: "Uttam K. Ray",
    type: "ebook",
    category: "Academic",
    subcategory: "Web Development",
    branch: "IT",
    academicYear: "TE",
    semester: 7,
    isbn: "978-81-203-5135-4",
    publisher: "PHI Learning",
    fileUrl: "https://example.com/books/web-technologies.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Y4eT9ln-L.jpg",
    description: "Complete guide to HTML5, CSS3, JavaScript, PHP, and modern web development frameworks.",
    tags: ["HTML", "CSS", "JavaScript", "PHP"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    type: "ebook",
    category: "Academic",
    subcategory: "Web Development",
    branch: "IT",
    academicYear: "SE",
    semester: 3,
    isbn: "978-1-59327-950-1",
    publisher: "No Starch Press",
    fileUrl: "https://example.com/books/eloquent-javascript.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/91FsK-d%2B-2L.jpg",
    description: "Modern introduction to JavaScript programming with interactive examples and projects.",
    tags: ["JavaScript", "programming", "web dev"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ==================== ACADEMIC - MATHEMATICS ====================
  {
    title: "Discrete Mathematics and Its Applications",
    author: "Kenneth H. Rosen",
    type: "ebook",
    category: "Academic",
    subcategory: "Mathematics",
    branch: "COMP",
    academicYear: "SE",
    semester: 3,
    isbn: "978-0-07-338309-5",
    publisher: "McGraw-Hill",
    fileUrl: "https://example.com/books/discrete-math.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z7%2BX5gKQL.jpg",
    description: "Essential mathematics for computer science: logic, sets, relations, graphs, combinatorics.",
    tags: ["discrete math", "logic", "graphs", "combinatorics"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Advanced Engineering Mathematics",
    author: "Erwin Kreyszig",
    type: "ebook",
    category: "Academic",
    subcategory: "Mathematics",
    branch: "COMP",
    academicYear: "FE",
    semester: 1,
    isbn: "978-81-203-5106-4",
    publisher: "Wiley",
    fileUrl: "https://example.com/books/advanced-eng-math.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71U0w3J%2B%2BzL.jpg",
    description: "Comprehensive coverage of engineering math including calculus, differential equations, complex analysis.",
    tags: ["calculus", "differential equations", "linear algebra"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Linear Algebra and Its Applications",
    author: "David C. Lay",
    type: "ebook",
    category: "Academic",
    subcategory: "Mathematics",
    branch: "AIDS",
    academicYear: "FE",
    semester: 1,
    isbn: "978-0-321-38514-0",
    publisher: "Pearson",
    fileUrl: "https://example.com/books/linear-algebra.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81OZkTP5IrL.jpg",
    description: "Clear introduction to linear algebra with applications in data science and engineering.",
    tags: ["linear algebra", "matrices", "vector spaces"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ==================== ACADEMIC - BIOLOGY/HEALTH ====================
  {
    title: "Human Anatomy & Physiology",
    author: "Elaine N. Marieb, Katja Hoehn",
    type: "ebook",
    category: "Academic",
    subcategory: "Human Anatomy & Physiology",
    branch: "AIDS",
    academicYear: "TE",
    semester: 7,
    isbn: "978-0-13-445099-5",
    publisher: "Pearson",
    fileUrl: "https://example.com/books/human-anatomy.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5d3X2CJL.jpg",
    description: "The most comprehensive guide to human body systems with detailed illustrations and clinical applications.",
    tags: ["anatomy", "physiology", "biology", "medical"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Molecular Biology of the Cell",
    author: "Bruce Alberts, Alexander Johnson",
    type: "ebook",
    category: "Academic",
    subcategory: "Biology",
    branch: "AIDS",
    academicYear: "SE",
    semester: 3,
    isbn: "978-0-815-34400-7",
    publisher: "Garland Science",
    fileUrl: "https://example.com/books/molecular-biology.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Jklyw8PFL.jpg",
    description: "Authoritative text on cell biology, biochemistry, genetics, and molecular mechanisms.",
    tags: ["cell biology", "molecular biology", "genetics"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ==================== NON-ACADEMIC - 20 BOOKS ====================
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Psychology",
    isbn: "978-0-374-53355-7",
    publisher: "Farrar, Straus and Giroux",
    fileUrl: "https://example.com/books/thinking-fast-slow.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81ZbkgW4wGL.jpg",
    description: "Nobel Prize winner Daniel Kahneman explains the two systems of thinking: intuitive and logical.",
    tags: ["psychology", "cognitive science", "decision making"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Mythology: Timeless Tales of Gods and Heroes",
    author: "Edith Hamilton",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Mythology",
    isbn: "978-0-316-73416-3",
    publisher: "Little, Brown and Company",
    fileUrl: "https://example.com/books/mythology.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81ZKb1ZQhKL.jpg",
    description: "Classic introduction to Greek, Roman, and Norse mythology with timeless stories of gods and heroes.",
    tags: ["mythology", "Greek", "Roman", "Norse"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Cosmos",
    author: "Carl Sagan",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Space & Astronomy",
    isbn: "978-0-375-50832-5",
    publisher: "Random House",
    fileUrl: "https://example.com/books/cosmos.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81m4c7V4zNL.jpg",
    description: "A spectacular voyage through space and time, exploring the cosmos and humanity's place in it.",
    tags: ["astronomy", "cosmos", "space exploration"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Meditations",
    author: "Marcus Aurelius",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Philosophy",
    isbn: "978-0-140-44140-0",
    publisher: "Penguin Classics",
    fileUrl: "https://example.com/books/meditations.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5d3X2CJL.jpg",
    description: "The timeless classic of Stoic philosophy by the Roman Emperor Marcus Aurelius.",
    tags: ["Stoicism", "philosophy", "self-improvement"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "History",
    isbn: "978-0-06-231609-7",
    publisher: "Harper",
    fileUrl: "https://example.com/books/sapiens.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71FZQZcV4FL.jpg",
    description: "Explores the history of Homo sapiens from the Stone Age to the 21st century.",
    tags: ["history", "anthropology", "civilization"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Science (General)",
    isbn: "978-0-553-38016-3",
    publisher: "Bantam Books",
    fileUrl: "https://example.com/books/brief-history-time.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/91vZf3O3rFL.jpg",
    description: "Stephen Hawking's classic book exploring cosmology, black holes, and the nature of the universe.",
    tags: ["cosmology", "physics", "black holes"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Self-Help",
    isbn: "978-0-735-21929-4",
    publisher: "Avery",
    fileUrl: "https://example.com/books/atomic-habits.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5gG6hGgL.jpg",
    description: "An easy and proven way to build good habits and break bad ones.",
    tags: ["self-help", "habits", "productivity"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "The Intelligent Investor",
    author: "Benjamin Graham",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Economics",
    isbn: "978-0-061-14420-6",
    publisher: "Harper Business",
    fileUrl: "https://example.com/books/intelligent-investor.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81X%2BZ7GkKjL.jpg",
    description: "The definitive book on value investing.",
    tags: ["economics", "investing", "finance"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "The Prince",
    author: "Niccolò Machiavelli",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Political Science",
    isbn: "978-0-198-70895-8",
    publisher: "Oxford University Press",
    fileUrl: "https://example.com/books/the-prince.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5d3X2CJL.jpg",
    description: "Classic political treatise on power and leadership.",
    tags: ["political science", "philosophy", "leadership"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Literature (Classic Fiction)",
    isbn: "978-0-141-43951-8",
    publisher: "T. Egerton",
    fileUrl: "https://example.com/books/pride-prejudice.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5d3X2CJL.jpg",
    description: "Classic novel of manners and romance.",
    tags: ["classic fiction", "literature", "romance"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Modern Fiction",
    isbn: "978-0-06-231500-7",
    publisher: "HarperOne",
    fileUrl: "https://example.com/books/alchemist.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81O%2BZ4Sd2jL.jpg",
    description: "A magical fable about following your dreams and listening to your heart's desires.",
    tags: ["fiction", "philosophy", "inspiration"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "The Diary of a Young Girl",
    author: "Anne Frank",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Biography",
    isbn: "978-0-553-29698-3",
    publisher: "Contact Publishing",
    fileUrl: "https://example.com/books/diary-young-girl.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71FZQZcV4FL.jpg",
    description: "The powerful diary of a young girl during the Holocaust.",
    tags: ["biography", "history", "Holocaust"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "The Innovators",
    author: "Walter Isaacson",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Technology",
    isbn: "978-1-476-70513-0",
    publisher: "Simon & Schuster",
    fileUrl: "https://example.com/books/innovators.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81m4c7V4zNL.jpg",
    description: "How a group of inventors created the digital revolution.",
    tags: ["technology", "innovation", "history"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "How Not to Die",
    author: "Michael Greger",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Health & Fitness",
    isbn: "978-1-250-06711-4",
    publisher: "Flatiron Books",
    fileUrl: "https://example.com/books/how-not-to-die.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81zC5kW4nNL.jpg",
    description: "Discover the foods scientifically proven to prevent and reverse disease.",
    tags: ["health", "nutrition", "fitness"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Zero to One",
    author: "Peter Thiel",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Business & Entrepreneurship",
    isbn: "978-0-804-13949-8",
    publisher: "Crown Business",
    fileUrl: "https://example.com/books/zero-to-one.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81X%2BZ7GkKjL.jpg",
    description: "Notes on startups, or how to build the future.",
    tags: ["business", "entrepreneurship", "startups"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Into the Wild",
    author: "Jon Krakauer",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Travel",
    isbn: "978-0-385-48680-4",
    publisher: "Villard",
    fileUrl: "https://example.com/books/into-the-wild.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5gG6hGgL.jpg",
    description: "The true story of a young man's journey into the wild.",
    tags: ["travel", "adventure", "biography"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "The Bhagavad Gita",
    author: "Vyasa",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Religion & Spirituality",
    isbn: "978-0-486-28365-3",
    publisher: "Gita Press",
    fileUrl: "https://example.com/books/bhagavad-gita.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81Z5d3X2CJL.jpg",
    description: "Ancient Hindu scripture and philosophical dialogue.",
    tags: ["religion", "spirituality", "philosophy"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Silent Spring",
    author: "Rachel Carson",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Environmental Studies",
    isbn: "978-0-618-24906-4",
    publisher: "Houghton Mifflin",
    fileUrl: "https://example.com/books/silent-spring.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/71a9dQcc4FL.jpg",
    description: "The book that launched the environmental movement, exposing the dangers of pesticides.",
    tags: ["environment", "ecology", "conservation"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Steal Like an Artist",
    author: "Austin Kleon",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Art & Creativity",
    isbn: "978-0-761-16925-3",
    publisher: "Workman Publishing",
    fileUrl: "https://example.com/books/steal-like-artist.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81zC5kW4nNL.jpg",
    description: "10 things nobody told you about being creative.",
    tags: ["art", "creativity", "inspiration"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Make It Stick",
    author: "Peter C. Brown",
    type: "ebook",
    category: "Non-Academic",
    subcategory: "Education & Learning",
    isbn: "978-0-674-72901-8",
    publisher: "Harvard University Press",
    fileUrl: "https://example.com/books/make-it-stick.pdf",
    coverImage: "https://images-na.ssl-images-amazon.com/images/I/81m4c7V4zNL.jpg",
    description: "The science of successful learning.",
    tags: ["education", "learning", "psychology"],
    addedBy: "L001",
    accessCount: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];    await db.collection("digital_library").insertMany(digitalLibrary);
    console.log(`✅ Added ${digitalLibrary.length} digital library resources\n`);

    // ==================== 19. BOOK ISSUES COLLECTION ====================
    console.log("📤 Seeding Book Issues collection...");
    const bookIssues = [
      {
        bookId: "BK001",  // Introduction to Algorithms
        bookTitle: books[0].title,
        bookAuthor: books[0].author,
        bookIsbn: books[0].isbn,
        userId: "S001",
        userName: "Ravi",
        userType: "student",
        issueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // due in 20 days
        returnedDate: null,
        fine: 0,
        finePaid: false,
        status: "active",
        createdBy: "L001"
      },
      {
        bookId: "BK003",  // Database System Concepts
        bookTitle: books[2].title,
        bookAuthor: books[2].author,
        bookIsbn: books[2].isbn,
        userId: "S002",
        userName: "Jojo",
        userType: "student",
        issueDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // due in 10 days
        returnedDate: null,
        fine: 0,
        finePaid: false,
        status: "active",
        createdBy: "L001"
      },
      {
        bookId: "BK007",  // Web Technologies
        bookTitle: books[6].title,
        bookAuthor: books[6].author,
        bookIsbn: books[6].isbn,
        userId: "T001",
        userName: "Dr. Rajesh Kumar",
        userType: "teacher",
        issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        dueDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // due in 25 days
        returnedDate: null,
        fine: 0,
        finePaid: false,
        status: "active",
        createdBy: "L001"
      }
    ];
    await db.collection("book_issues").insertMany(bookIssues);
    console.log(`✅ Added ${bookIssues.length} book issues\n`);

    // ==================== SUMMARY ====================
    console.log("\n" + "=".repeat(60));
    console.log("🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!");
    console.log("=".repeat(60));
    console.log("\n📊 Collection Summary:");
    console.log(`   👥 Users: ${users.length}`);
    console.log(`   👨‍🎓 Students: ${students.length}`);
    console.log(`   👨‍🏫 Teachers: ${teachers.length}`);
    console.log(`   📚 Subjects: ${subjects.length}`);
    console.log(`   📅 Timetable: ${timetable.length}`);
    console.log(`   ✅ Attendance: ${attendance.length}`);
    console.log(`   📊 Marks: ${marks.length}`);
    console.log(`   🎓 Academic Records: ${academicRecords.length}`);
    console.log(`   📝 Exams: ${exams.length}`);
    console.log(`   🔔 Notifications: ${notifications.length}`);
    console.log(`   💬 Chats: ${chats.length}`);
    console.log(`   📤 Published Timetable: 1`);
    console.log(`   👨‍💼 Admin: 1`);
    console.log(`   👨‍👩‍👧 Parents: ${parents.length}`);
    console.log(`   📚 Librarians: ${librarians.length}`);
    console.log(`   💰 Accounts: ${accounts.length}`);
    console.log(`   📖 Library Books: ${books.length}`);
    console.log(`   💻 Digital Library: ${digitalLibrary.length}`);
    console.log(`   📤 Book Issues: ${bookIssues.length}`);
    
    console.log("\n🔐 Login Credentials:");
    console.log("   Admin: loginId='admin', password='admin123'");
    console.log("   Teacher: loginId='teacher1', password='teacher123'");
    console.log("   Student: loginId='student1', password='student123'");
    console.log("   Parent: loginId='parent1', password='parent123'");
    console.log("   Library: loginId='library1', password='library123'");
    console.log("   Accounts: loginId='accounts1', password='accounts123'");
    
    console.log("\n✅ Database is ready to use!");
    console.log("=".repeat(60));

  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
    process.exit(0);
  }
};

seedDatabase();







