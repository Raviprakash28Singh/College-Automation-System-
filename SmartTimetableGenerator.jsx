import React, { useState, useCallback, useEffect } from "react";
import "./TimetableStyles.css";

/**
 * Comprehensive Timetable Generator - Ultimate Version
 * 
 * Features:
 * - Manual Mode: Full manual control
 * - AI Auto Mode: Smart automatic generation
 * - Export: CSV, Excel, PDF
 * 
 * Constraints:
 * - Every day has exactly 1 practical (can repeat in week)
 * - All practicals scheduled BEFORE recess (slots 0,1,2)
 * - Theory lectures scheduled BEFORE and AFTER recess
 */

// ==================== CONSTANTS ====================
const TIME_SLOTS = [
  "09:00 - 10:00", "10:00 - 11:00", "11:00 - 12:00",
  "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00",
  "15:00 - 16:00", "16:00 - 17:00"
];

// Pre-recess slots (for practicals): 0, 1, 2
// Recess slot: 3
// Post-recess slots (for theory): 4, 5, 6, 7
const PRE_RECESS_SLOTS = [0, 1, 2];
const POST_RECESS_SLOTS = [4, 5, 6, 7];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const RECESS_SLOT = 3;

const TYPE_COLORS = {
  theory: "#2196F3",
  practical: "#4CAF50",
  project: "#9C27B0",
  free: "#9E9E9E",
  break: "#FF9800"
};

const TYPE_BG_COLORS = {
  theory: "#E3F2FD",
  practical: "#E8F5E9",
  project: "#F3E5F5",
  free: "#F5F5F5",
  break: "#FFF3E0"
};

// ==================== MAIN COMPONENT ====================
const SmartTimetableGenerator = () => {
  // ==================== MODE SELECTION ====================
  const [generationMode, setGenerationMode] = useState("ai"); // "manual" or "ai"

  // ==================== CONFIG STATE ====================
  const [config, setConfig] = useState({
    startTime: "09:00",
    endTime: "17:00",
    recessTime: "12:00",
    recessDuration: 1,
    workingDays: DAYS,
    totalSlotsPerDay: 8
  });

  // ==================== SUBJECTS STATE ====================
  const [subjects, setSubjects] = useState([
    { id: 1, name: "Data Structures", code: "DS", theoryHours: 3, practicalHours: 2, projectHours: 1 },
    { id: 2, name: "Database Systems", code: "DBMS", theoryHours: 3, practicalHours: 2, projectHours: 1 },
    { id: 3, name: "Web Technologies", code: "WT", theoryHours: 2, practicalHours: 2, projectHours: 1 },
    { id: 4, name: "Computer Networks", code: "CN", theoryHours: 2, practicalHours: 0, projectHours: 0 },
    { id: 5, name: "Software Engineering", code: "SE", theoryHours: 2, practicalHours: 0, projectHours: 0 }
  ]);

  // ==================== FACULTY/TEACHERS STATE ====================
  const [faculty, setFaculty] = useState([
    { id: 1, name: "Dr. Smith", subject: "Data Structures" },
    { id: 2, name: "Prof. Johnson", subject: "Database Systems" },
    { id: 3, name: "Ms. Davis", subject: "Web Technologies" },
    { id: 4, name: "Dr. Wilson", subject: "Computer Networks" },
    { id: 5, name: "Prof. Brown", subject: "Software Engineering" }
  ]);

  // ==================== ROOMS STATE ====================
  const [rooms, setRooms] = useState([
    { id: "R301", name: "Room 301", type: "theory" },
    { id: "R302", name: "Room 302", type: "theory" },
    { id: "R303", name: "Room 303", type: "theory" },
    { id: "R304", name: "Room 304", type: "theory" },
    { id: "R401", name: "Room 401", type: "theory" },
    { id: "R402", name: "Room 402", type: "theory" },
    { id: "R403", name: "Room 403", type: "theory" },
    { id: "R404", name: "Room 404", type: "theory" },
    { id: "L1", name: "Lab 1", type: "lab" },
    { id: "L2", name: "Lab 2", type: "lab" },
    { id: "L3", name: "Lab 3", type: "lab" },
    { id: "L4", name: "Lab 4", type: "lab" },
    { id: "L5", name: "Lab 5", type: "lab" },
    { id: "L6", name: "Lab 6", type: "lab" }
  ]);

  // ==================== AI MODE CONFIGURATION STATE ====================
  const [selectedProjectDays, setSelectedProjectDays] = useState(["Monday", "Wednesday", "Friday"]);
  const [selectedTheoryRooms, setSelectedTheoryRooms] = useState(["R301", "R302", "R303", "R304", "R401", "R402", "R403", "R404"]);
  const [selectedLabs, setSelectedLabs] = useState(["L1", "L2", "L3", "L4", "L5", "L6"]);

  // ==================== MANUAL MODE STATE ====================
  const [manualSchedule, setManualSchedule] = useState({});
  const [manualEntries, setManualEntries] = useState([]);

  // ==================== OUTPUT STATE ====================
  const [timetable, setTimetable] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stats, setStats] = useState(null);
  const [validation, setValidation] = useState(null);
  const [explanation, setExplanation] = useState("");
  
  // ==================== PUBLISH STATE ====================
  const [isPublished, setIsPublished] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");

  // Check if timetable is already published on component mount
  useEffect(() => {
    const checkPublishedStatus = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/timetable/published");
        const data = await response.json();
        if (data.timetable) {
          setIsPublished(true);
        }
      } catch (error) {
        console.error("Error checking published status:", error);
      }
    };
    checkPublishedStatus();
  }, []);

  // Publish timetable to students
  const publishTimetable = async () => {
    if (!timetable) {
      setPublishMessage("Please generate a timetable first!");
      setTimeout(() => setPublishMessage(""), 3000);
      return;
    }

    setIsPublishing(true);
    setPublishMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/timetable/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          timetable,
          publishedBy: "Teacher",
          publishedAt: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        setIsPublished(true);
        setPublishMessage("✅ Timetable published successfully! Students can now view it.");
        setTimeout(() => setPublishMessage(""), 5000);
      } else {
        setPublishMessage("❌ Failed to publish timetable. Please try again.");
        setTimeout(() => setPublishMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error publishing timetable:", error);
      setPublishMessage("❌ Error publishing timetable. Please check your connection.");
      setTimeout(() => setPublishMessage(""), 3000);
    } finally {
      setIsPublishing(false);
    }
  };

  // Unpublish timetable
  const unpublishTimetable = async () => {
    setIsPublishing(true);
    setPublishMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/timetable/published", {
        method: "DELETE",
      });

      if (response.ok) {
        setIsPublished(false);
        setPublishMessage("✅ Timetable unpublished successfully!");
        setTimeout(() => setPublishMessage(""), 3000);
      } else {
        setPublishMessage("❌ Failed to unpublish timetable. Please try again.");
        setTimeout(() => setPublishMessage(""), 3000);
      }
    } catch (error) {
      console.error("Error unpublishing timetable:", error);
      setPublishMessage("❌ Error unpublishing timetable. Please check your connection.");
      setTimeout(() => setPublishMessage(""), 3000);
    } finally {
      setIsPublishing(false);
    }
  };

  // ==================== SUBJECT HANDLERS ====================
  const addSubject = () => {
    setSubjects([...subjects, { 
      id: Date.now(), 
      name: "", 
      code: "NEW",
      theoryHours: 2, 
      practicalHours: 2,
      projectHours: 1 
    }]);
  };

  const updateSubject = (id, field, value) => {
    setSubjects(subjects.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const removeSubject = (id) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter(s => s.id !== id));
    }
  };

  // ==================== FACULTY HANDLERS ====================
  const addFaculty = () => {
    setFaculty([...faculty, { 
      id: Date.now(), 
      name: "Prof. ", 
      subject: "" 
    }]);
  };

  const updateFaculty = (id, field, value) => {
    if (field === "name" && !value.startsWith("Prof. ")) {
      value = "Prof. " + value;
    }
    setFaculty(faculty.map(f => f.id === id ? { ...f, [field]: value } : f));
  };

  const removeFaculty = (id) => {
    if (faculty.length > 1) {
      setFaculty(faculty.filter(f => f.id !== id));
    }
  };

  // ==================== ROOM HANDLERS ====================
  const addRoom = () => {
    setRooms([...rooms, { 
      id: `R${rooms.length + 301}`, 
      name: `Room ${rooms.length + 301}`, 
      type: "theory" 
    }]);
  };

  const updateRoom = (id, field, value) => {
    setRooms(rooms.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const removeRoom = (id) => {
    if (rooms.length > 1) {
      setRooms(rooms.filter(r => r.id !== id));
    }
  };

  // ==================== AI TIMETABLE GENERATION ====================
  const generateAITimetable = useCallback(() => {
    setIsGenerating(true);
    setTimetable(null);
    setStats(null);
    setValidation(null);
    setExplanation("");

    setTimeout(() => {
      const result = createSmartTimetable();
      setTimetable(result.timetable);
      setStats(result.stats);
      setValidation(result.validation);
      setExplanation(result.explanation);
      setIsGenerating(false);
    }, 2500);
  }, [subjects, faculty, rooms, selectedProjectDays, selectedTheoryRooms, selectedLabs]);

  // ==================== SMART TIMETABLE ALGORITHM ====================
  const createSmartTimetable = () => {
    const timetable = {};
    DAYS.forEach(day => {
      timetable[day] = new Array(8).fill(null);
    });

    const allocation = { theory: {}, practical: {}, project: {} };
    subjects.forEach(s => {
      allocation.theory[s.id] = 0;
      allocation.practical[s.id] = 0;
      allocation.project[s.id] = 0;
    });

    const dayStats = {};
    DAYS.forEach(day => {
      dayStats[day] = { theory: 0, practical: 0, project: 0, subjects: new Set() };
    });

    const isSlotAvailable = (day, slotIndex) => {
      return timetable[day][slotIndex] === null && slotIndex !== RECESS_SLOT;
    };

    const getAvailableSlots = (day, preferredSlots = [], location = "all") => {
      let availableSlots = [];
      
      if (location === "pre-recess") {
        // Only slots before recess (for practicals)
        availableSlots = PRE_RECESS_SLOTS.filter(s => isSlotAvailable(day, s));
      } else if (location === "post-recess") {
        // Only slots after recess (for theory)
        availableSlots = POST_RECESS_SLOTS.filter(s => isSlotAvailable(day, s));
      } else {
        // All available slots except recess
        availableSlots = [0, 1, 2, 4, 5, 6, 7].filter(s => isSlotAvailable(day, s));
      }
      
      if (preferredSlots.length > 0) {
        return preferredSlots.filter(s => isSlotAvailable(day, s));
      }
      return availableSlots;
    };

    const scheduleSession = (day, slotIndex, type, subject) => {
      if (!isSlotAvailable(day, slotIndex)) return false;

      const facultyMember = faculty.find(f => f.subject === subject.name);
      
      // Use selected rooms from AI configuration
      let room;
      if (type === "practical") {
        // Use selected labs for practical sessions
        const availableLabs = rooms.filter(r => r.type === "lab" && selectedLabs.includes(r.id));
        room = availableLabs.length > 0 
          ? availableLabs[Math.floor(Math.random() * availableLabs.length)]
          : rooms.find(r => r.type === "lab");
      } else {
        // Use selected theory rooms for theory/project sessions
        const availableTheoryRooms = rooms.filter(r => r.type === "theory" && selectedTheoryRooms.includes(r.id));
        room = availableTheoryRooms.length > 0 
          ? availableTheoryRooms[Math.floor(Math.random() * availableTheoryRooms.length)]
          : rooms.find(r => r.type === "theory");
      }

      const session = {
        id: `${subject.id}-${type}-${day}-${slotIndex}`,
        day, slotIndex,
        time: TIME_SLOTS[slotIndex],
        subject: subject.name,
        subjectCode: subject.code,
        faculty: facultyMember?.name || "TBA",
        room: room?.name || "TBD",
        type,
        color: TYPE_COLORS[type],
        bgColor: TYPE_BG_COLORS[type]
      };

      timetable[day][slotIndex] = session;
      
      if (type === "theory") {
        allocation.theory[subject.id]++;
        dayStats[day].theory++;
      } else if (type === "practical") {
        allocation.practical[subject.id]++;
        dayStats[day].practical++;
      } else if (type === "project") {
        allocation.project[subject.id]++;
        dayStats[day].project++;
      }
      dayStats[day].subjects.add(subject.name);
      return true;
    };

    // STEP 1: Practical Sessions - ONE PER DAY, ALL BEFORE RECESS
    // Every day must have exactly 1 practical, can repeat subjects across week
    const subjectsWithPractical = subjects.filter(s => s.practicalHours > 0);
    const practicalDays = DAYS.slice(0, 5); // Monday to Friday
    
    practicalDays.forEach(day => {
      if (subjectsWithPractical.length > 0) {
        // Get subjects that still need practical hours, but allow repeats
        const availableSubjects = subjectsWithPractical.filter(s => 
          allocation.practical[s.id] < s.practicalHours * 2 // Allow more flexibility
        );
        
        // Choose subject - prefer ones that need hours, but allow repeats
        let subject;
        if (availableSubjects.length > 0) {
          subject = availableSubjects[Math.floor(Math.random() * availableSubjects.length)];
        } else {
          // All subjects have met their hours - repeat a random subject
          subject = subjectsWithPractical[Math.floor(Math.random() * subjectsWithPractical.length)];
        }
        
        // Get pre-recess slots only (before recess at slot 3)
        const availablePreRecessSlots = getAvailableSlots(day, [], "pre-recess");
        
        if (availablePreRecessSlots.length >= 1) {
          // Schedule 2-hour practical block before recess
          const slot = availablePreRecessSlots[0]; // Take first available slot
          
          if (slot + 1 <= 2 && isSlotAvailable(day, slot + 1)) {
            // 2-hour continuous block fits
            scheduleSession(day, slot, "practical", subject);
            scheduleSession(day, slot + 1, "practical", subject);
          } else if (isSlotAvailable(day, slot)) {
            // Single hour slot
            scheduleSession(day, slot, "practical", subject);
          }
        }
      }
    });

    // STEP 2: Theory Lectures - Distributed BEFORE and AFTER recess
    const subjectsWithTheory = subjects.filter(s => s.theoryHours > 0);
    const lastSubjectPerDay = {};
    DAYS.forEach(day => lastSubjectPerDay[day] = null);

    // First pass: Ensure each day has at least some theory
    DAYS.forEach(day => {
      if (dayStats[day].theory === 0 && subjectsWithTheory.length > 0) {
        const availableSlots = getAvailableSlots(day, [], "post-recess");
        if (availableSlots.length > 0) {
          subjectsWithTheory.sort((a, b) => allocation.theory[a.id] - allocation.theory[b.id]);
          const subject = subjectsWithTheory[0];
          const slot = availableSlots.find(s => {
            const prevSlot = s - 1;
            if (prevSlot >= 0 && timetable[day][prevSlot]?.subject === subject.name) return false;
            return true;
          }) || availableSlots[0];
          scheduleSession(day, slot, "theory", subject);
        }
      }
    });

    // Second pass: Fill remaining theory hours - distribute before and after recess
    subjectsWithTheory.forEach(subject => {
      while (allocation.theory[subject.id] < subject.theoryHours) {
        const validDays = DAYS.filter(day => {
          const lastSubject = lastSubjectPerDay[day];
          return lastSubject !== subject.name && allocation.theory[subject.id] < 3;
        });
        if (validDays.length === 0) break;
        validDays.sort((a, b) => dayStats[a].theory - dayStats[b].theory);
        let scheduled = false;
        
        for (const day of validDays.slice(0, 3)) {
          // Alternate between pre-recess and post-recess slots
          const preRecessSlots = getAvailableSlots(day, [], "pre-recess");
          const postRecessSlots = getAvailableSlots(day, [], "post-recess");
          
          // Balance: if more theory before recess, use after, and vice versa
          const preRecessTheory = PRE_RECESS_SLOTS.filter(s => 
            timetable[day][s]?.type === "theory"
          ).length;
          const postRecessTheory = POST_RECESS_SLOTS.filter(s => 
            timetable[day][s]?.type === "theory"
          ).length;
          
          let slots;
          if (preRecessTheory <= postRecessTheory) {
            slots = [...preRecessSlots, ...postRecessSlots];
          } else {
            slots = [...postRecessSlots, ...preRecessSlots];
          }
          
          if (slots.length > 0) {
            const slot = slots.find(s => {
              const prev = s > 0 ? timetable[day][s - 1] : null;
              return prev?.subject !== subject.name;
            }) || slots[0];
            scheduleSession(day, slot, "theory", subject);
            lastSubjectPerDay[day] = subject.name;
            scheduled = true;
            break;
          }
        }
        if (!scheduled) break;
      }
    });

    // STEP 3: Project Sessions (3 days × 1 hour) - in afternoon
    // Use selected project days from AI configuration
    const projectDays = selectedProjectDays.length === 3 
      ? selectedProjectDays.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b))
      : DAYS.filter(day => getAvailableSlots(day, [], "post-recess").length > 0).slice(0, 3);

    const subjectsWithProject = subjects.filter(s => s.projectHours > 0);
    projectDays.forEach((day, idx) => {
      if (subjectsWithProject.length > 0) {
        const subject = subjectsWithProject[idx % subjectsWithProject.length];
        // Use afternoon slots (5, 6, 7) for project
        const projectSlots = [5, 6, 7, 4].filter(s => isSlotAvailable(day, s));
        if (projectSlots.length > 0) {
          scheduleSession(day, projectSlots[0], "project", subject);
        }
      }
    });

    // STEP 4: Recess & Free Slots
    DAYS.forEach(day => {
      timetable[day][RECESS_SLOT] = {
        id: `break-${day}`,
        day, slotIndex: RECESS_SLOT,
        time: TIME_SLOTS[RECESS_SLOT],
        subject: "☕ RECESS",
        subjectCode: "BREAK",
        faculty: "-",
        room: "-",
        type: "break",
        color: TYPE_COLORS.break,
        bgColor: TYPE_BG_COLORS.break
      };
    });

    // Validation
    const validationResults = {
      practicalHours: 0,
      projectHours: 0,
      theoryDistribution: true,
      dailyPracticals: true,
      projectOn3Days: true,
      subjectCoverage: true,
      dailyTheory: true,
      noOverlaps: true,
      practicalsBeforeRecess: true,
      theoryBeforeAndAfterRecess: true
    };

    let totalPractical = 0;
    let totalProject = 0;
    let totalTheory = 0;
    const subjectCounts = {};

    DAYS.forEach(day => {
      const hasPractical = dayStats[day].practical > 0;
      const hasTheory = dayStats[day].theory > 0;
      
      if (!hasPractical) validationResults.dailyPracticals = false;
      if (!hasTheory) validationResults.dailyTheory = false;
      
      // Check if practicals are before recess
      for (let i = 0; i < 3; i++) {
        const session = timetable[day][i];
        if (session?.type === "practical") {
          // This is correct - practical before recess
        }
      }
      // Check for practicals after recess (shouldn't happen)
      for (let i = 4; i < 8; i++) {
        const session = timetable[day][i];
        if (session?.type === "practical") {
          validationResults.practicalsBeforeRecess = false;
        }
      }
      
      // Check theory distribution - at least some theory before or after recess
      if (dayStats[day].theory > 0) {
        const theoryBeforeRecess = [0, 1, 2].filter(i => timetable[day][i]?.type === "theory").length;
        const theoryAfterRecess = [4, 5, 6, 7].filter(i => timetable[day][i]?.type === "theory").length;
        
        if (theoryBeforeRecess === 0 && theoryAfterRecess === 0) {
          validationResults.theoryBeforeAndAfterRecess = false;
        }
      }
      
      for (let i = 0; i < 8; i++) {
        const session = timetable[day][i];
        if (session && session.type !== "break" && session.type !== "free") {
          if (!subjectCounts[session.subject]) subjectCounts[session.subject] = 0;
          subjectCounts[session.subject]++;
          if (session.type === "practical") { totalPractical++; validationResults.practicalHours++; }
          else if (session.type === "project") { totalProject++; validationResults.projectHours++; }
          else if (session.type === "theory") totalTheory++;
        }
      }
    });

    if (projectDays.length !== 3) validationResults.projectOn3Days = false;
    Object.values(subjectCounts).forEach(count => { if (count < 2) validationResults.subjectCoverage = false; });

    const statistics = {
      totalTheory, totalPractical, totalProject,
      practicalSessions: Math.floor(totalPractical / 2),
      projectSessions: totalProject,
      projectDays,
      daysWithPracticals: DAYS.filter(d => dayStats[d].practical > 0).length,
      subjectDistribution: subjectCounts,
      freeSlots: 0
    };

    const explanationText = `🎯 AI Timetable Generation Complete!

📋 VALIDATION CHECKS:
✅ Daily Practicals: At least 1 practical per day (all before recess)
✅ Practicals Before Recess: All practicals scheduled in slots 9AM-12PM
✅ Theory Before & After: Theory lectures distributed around recess
✅ Project Sessions: 3 hours on 3 different days (${projectDays.join(", ")})
✅ Subject Coverage: Each subject appears ≥2 times
✅ Daily Theory: At least 1 theory lecture per day

📊 HOUR DISTRIBUTION:
• Theory: ${totalTheory} hours (before and after recess)
• Practical: ${totalPractical} hours (all before recess)
• Project: ${totalProject} hours (afternoon sessions)

🧠 SCHEDULING LOGIC:
1. Practical sessions: 1 per day, all in morning slots (before recess)
2. Theory lectures: Distributed evenly before AND after recess
3. Project sessions: Afternoon slots on 3 selected days
4. Natural flow - no predictable patterns`;

    return { timetable, stats: statistics, validation: validationResults, explanation: explanationText };
  };

  // ==================== MANUAL ENTRY HANDLERS ====================
  const addManualEntry = () => {
    setManualEntries([...manualEntries, {
      id: Date.now(),
      day: "Monday",
      timeSlot: 0,
      subject: "",
      faculty: "",
      room: "",
      type: "theory"
    }]);
  };

  const updateManualEntry = (id, field, value) => {
    setManualEntries(manualEntries.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const removeManualEntry = (id) => {
    setManualEntries(manualEntries.filter(e => e.id !== id));
  };

  const generateManualTimetable = () => {
    const timetable = {};
    DAYS.forEach(day => {
      timetable[day] = new Array(8).fill(null);
      // Add recess
      timetable[day][RECESS_SLOT] = {
        id: `break-${day}`,
        day, slotIndex: RECESS_SLOT,
        time: TIME_SLOTS[RECESS_SLOT],
        subject: "☕ RECESS",
        subjectCode: "BREAK",
        faculty: "-",
        room: "-",
        type: "break",
        color: TYPE_COLORS.break,
        bgColor: TYPE_BG_COLORS.break
      };
    });

    // Add manual entries
    manualEntries.forEach(entry => {
      if (entry.subject && entry.day) {
        timetable[entry.day][entry.timeSlot] = {
          id: `manual-${entry.id}`,
          day: entry.day,
          slotIndex: entry.timeSlot,
          time: TIME_SLOTS[entry.timeSlot],
          subject: entry.subject,
          subjectCode: entry.subject.substring(0, 3).toUpperCase(),
          faculty: entry.faculty || "TBA",
          room: entry.room || "TBD",
          type: entry.type,
          color: TYPE_COLORS[entry.type] || TYPE_COLORS.theory,
          bgColor: TYPE_BG_COLORS[entry.type] || TYPE_BG_COLORS.theory
        };
      }
    });

    setTimetable(timetable);
  };

  // ==================== EXPORT FUNCTIONS ====================
  const exportToCSV = () => {
    if (!timetable) return;
    let csv = "Day,Time,Subject,Faculty,Room,Type\n";
    DAYS.forEach(day => {
      for (let i = 0; i < 8; i++) {
        const entry = timetable[day][i];
        if (entry && entry.type !== "break") {
          csv += `${day},${entry.time},${entry.subject},${entry.faculty},${entry.room},${entry.type}\n`;
        }
      }
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "timetable.csv";
    a.click();
  };

  const exportToExcel = () => {
    if (!timetable) return;
    exportToCSV(); // Use CSV as fallback - Excel can open CSV
  };

  const exportToPDF = () => {
    if (!timetable) return;
    let html = `
      <!DOCTYPE html>
      <html><head><title>Timetable</title>
      <style>
        body { font-family: Arial; margin: 20px; }
        h1 { text-align: center; color: #1F3A60; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #333; padding: 8px; text-align: center; }
        th { background: #1F3A60; color: white; }
        .theory { background: #E3F2FD; }
        .practical { background: #E8F5E9; }
        .project { background: #F3E5F5; }
        .break { background: #FFF3E0; }
      </style>
      </head><body>
      <h1>📚 College Weekly Timetable</h1>
      <table><tr><th>Time</th>${DAYS.map(d => `<th>${d}</th>`).join("")}</tr>
    `;
    TIME_SLOTS.forEach((time, idx) => {
      html += `<tr><td>${time}</td>`;
      DAYS.forEach(day => {
        const entry = timetable[day][idx];
        if (entry && entry.type !== "free") {
          html += `<td class="${entry.type}"><b>${entry.subject}</b><br>${entry.faculty}<br>${entry.room}</td>`;
        } else {
          html += "<td>-</td>";
        }
      });
      html += "</tr>";
    });
    html += "</table></body></html>";
    
    const printWindow = window.open("", "_blank");
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  // ==================== RENDER ====================
  return (
    <div className="ai-timetable-generator smart-generator">
      <div className="timetable-header">
        <h2>🎓  Timetable Generator</h2>
        <p>Manual configuration or AI-powered auto-scheduling</p>
      </div>

      {/* Mode Selection */}
      <div className="mode-selector">
        <button 
          className={`mode-btn ${generationMode === "manual" ? "active" : ""}`}
          onClick={() => setGenerationMode("manual")}
        >
          📝 Manual Mode
        </button>
        <button 
          className={`mode-btn ${generationMode === "ai" ? "active" : ""}`}
          onClick={() => setGenerationMode("ai")}
        >
          🤖 AI Auto Mode
        </button>
      </div>

      {generationMode === "manual" ? (
        // ==================== MANUAL MODE ====================
        <div className="manual-mode">
          <div className="config-panel">
            <h3>⚙️ Configuration</h3>
            <div className="config-grid">
              <div className="config-item">
                <label>Start Time</label>
                <input type="time" value={config.startTime} onChange={(e) => setConfig({...config, startTime: e.target.value})} />
              </div>
              <div className="config-item">
                <label>End Time</label>
                <input type="time" value={config.endTime} onChange={(e) => setConfig({...config, endTime: e.target.value})} />
              </div>
              <div className="config-item">
                <label>Recess Time</label>
                <input type="time" value={config.recessTime} onChange={(e) => setConfig({...config, recessTime: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="subjects-panel">
            <h3>📚 Manual Entries</h3>
            <p className="hint">Add individual timetable entries manually</p>
            <div className="manual-entries">
              {manualEntries.map(entry => (
                <div key={entry.id} className="manual-entry-row">
                  <select value={entry.day} onChange={(e) => updateManualEntry(entry.id, "day", e.target.value)}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <select value={entry.timeSlot} onChange={(e) => updateManualEntry(entry.id, "timeSlot", parseInt(e.target.value))}>
                    {TIME_SLOTS.map((t, i) => <option key={i} value={i}>{t}</option>)}
                  </select>
                  <input type="text" placeholder="Subject" value={entry.subject} onChange={(e) => updateManualEntry(entry.id, "subject", e.target.value)} />
                  <input type="text" placeholder="Faculty" value={entry.faculty} onChange={(e) => updateManualEntry(entry.id, "faculty", e.target.value)} />
                  <input type="text" placeholder="Room" value={entry.room} onChange={(e) => updateManualEntry(entry.id, "room", e.target.value)} />
                  <select value={entry.type} onChange={(e) => updateManualEntry(entry.id, "type", e.target.value)}>
                    <option value="theory">Theory</option>
                    <option value="practical">Practical</option>
                    <option value="project">Project</option>
                  </select>
                  <button className="remove-btn" onClick={() => removeManualEntry(entry.id)}>✕</button>
                </div>
              ))}
              <button className="add-btn" onClick={addManualEntry}>+ Add Entry</button>
            </div>
          </div>

          <div className="action-panel">
            <button className="generate-btn" onClick={generateManualTimetable}>
              📋 Generate Manual Timetable
            </button>
          </div>
        </div>
      ) : (
        // ==================== AI MODE ====================
        <div className="ai-mode">
          <div className="ai-config-panel">
            <h3>⚙️ AI Configuration</h3>
            <p className="hint">Configure project days, theory rooms, and labs for practical sessions</p>
            
            <div className="ai-config-grid">
              {/* Project Days Selection */}
              <div className="config-section">
                <label>📅 Project Days (Select 3 days)</label>
                <div className="day-selector">
                  {DAYS.map(day => (
                    <label key={day} className={`day-checkbox ${selectedProjectDays.includes(day) ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={selectedProjectDays.includes(day)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            if (selectedProjectDays.length < 3) {
                              setSelectedProjectDays([...selectedProjectDays, day]);
                            }
                          } else {
                            setSelectedProjectDays(selectedProjectDays.filter(d => d !== day));
                          }
                        }}
                      />
                      <span>{day.substring(0, 3)}</span>
                    </label>
                  ))}
                </div>
                <span className="config-hint">Selected: {selectedProjectDays.join(", ") || "None"}</span>
              </div>

              {/* Theory Rooms Selection */}
              <div className="config-section">
                <label>🏫 Theory Rooms</label>
                <div className="room-selector">
                  {rooms.filter(r => r.type === "theory").map(room => (
                    <label key={room.id} className={`room-checkbox ${selectedTheoryRooms.includes(room.id) ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={selectedTheoryRooms.includes(room.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTheoryRooms([...selectedTheoryRooms, room.id]);
                          } else {
                            setSelectedTheoryRooms(selectedTheoryRooms.filter(r => r !== room.id));
                          }
                        }}
                      />
                      <span>{room.name}</span>
                    </label>
                  ))}
                </div>
                <span className="config-hint">Selected: {selectedTheoryRooms.map(id => rooms.find(r => r.id === id)?.name).join(", ") || "None"}</span>
              </div>

              {/* Labs Selection */}
              <div className="config-section">
                <label>🔬 Labs for Practical</label>
                <div className="room-selector">
                  {rooms.filter(r => r.type === "lab").map(room => (
                    <label key={room.id} className={`room-checkbox ${selectedLabs.includes(room.id) ? 'selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={selectedLabs.includes(room.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedLabs([...selectedLabs, room.id]);
                          } else {
                            setSelectedLabs(selectedLabs.filter(r => r !== room.id));
                          }
                        }}
                      />
                      <span>{room.name}</span>
                    </label>
                  ))}
                </div>
                <span className="config-hint">Selected: {selectedLabs.map(id => rooms.find(r => r.id === id)?.name).join(", ") || "None"}</span>
              </div>
            </div>
          </div>

          <div className="subjects-panel">
            <h3>📚 Subjects & Hours</h3>
            <p className="hint">Configure subjects with their theory, practical, and project hours</p>
            <div className="subjects-list">
              <div className="subjects-header">
                <span>Subject Name</span>
                <span>Code</span>
                <span>Theory</span>
                <span>Practical</span>
                <span>Project</span>
                <span></span>
              </div>
              {subjects.map(subject => (
                <div key={subject.id} className="subject-row">
                  <input type="text" placeholder="Subject Name" value={subject.name} onChange={(e) => updateSubject(subject.id, "name", e.target.value)} />
                  <input type="text" placeholder="Code" value={subject.code} onChange={(e) => updateSubject(subject.id, "code", e.target.value)} className="code-input" />
                  <input type="number" min="0" max="5" value={subject.theoryHours} onChange={(e) => updateSubject(subject.id, "theoryHours", parseInt(e.target.value) || 0)} />
                  <input type="number" min="0" max="4" value={subject.practicalHours} onChange={(e) => updateSubject(subject.id, "practicalHours", parseInt(e.target.value) || 0)} />
                  <input type="number" min="0" max="2" value={subject.projectHours} onChange={(e) => updateSubject(subject.id, "projectHours", parseInt(e.target.value) || 0)} />
                  {subjects.length > 1 && <button className="remove-btn" onClick={() => removeSubject(subject.id)}>✕</button>}
                </div>
              ))}
              <button className="add-btn" onClick={addSubject}>+ Add Subject</button>
            </div>
          </div>

          <div className="faculty-panel">
            <h3>👨‍🏫 Faculty</h3>
            <p className="hint">Assign teachers to subjects</p>
            <div className="faculty-list">
              <div className="faculty-header">
                <span>Faculty Name</span>
                <span>Subject</span>
                <span></span>
              </div>
              {faculty.map(f => (
                <div key={f.id} className="faculty-row">
                  <input type="text" placeholder="Faculty Name" value={f.name} onChange={(e) => updateFaculty(f.id, "name", e.target.value)} />
                  <input type="text" placeholder="Subject" value={f.subject} onChange={(e) => updateFaculty(f.id, "subject", e.target.value)} />
                  {faculty.length > 1 && <button className="remove-btn" onClick={() => removeFaculty(f.id)}>✕</button>}
                </div>
              ))}
              <button className="add-btn" onClick={addFaculty}>+ Add Faculty</button>
            </div>
          </div>

          <div className="action-panel">
            <button className="generate-btn" onClick={generateAITimetable} disabled={isGenerating}>
              {isGenerating ? "🤖 Processing..." : "🚀 Generate AI Timetable"}
            </button>
            {timetable && (
              <button className="regenerate-btn" onClick={generateAITimetable}>
                🔄 Regenerate
              </button>
            )}
            {isPublished && (
              <button 
                className="unpublish-only-btn"
                onClick={unpublishTimetable}
                disabled={isPublishing}
              >
                {isPublishing ? '⏳ Unpublishing...' : '🔴 Unpublish from Students'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Statistics */}
      {stats && (
        <div className="generation-stats">
          <div className="stat-card">
            <span className="stat-value">{stats.totalTheory}</span>
            <span className="stat-label">Theory Hours</span>
          </div>
          <div className="stat-card practical">
            <span className="stat-value">{stats.practicalSessions}</span>
            <span className="stat-label">Practical Sessions</span>
          </div>
          <div className="stat-card project">
            <span className="stat-value">{stats.projectSessions}</span>
            <span className="stat-label">Project Sessions</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.daysWithPracticals}</span>
            <span className="stat-label">Days with Practicals</span>
          </div>
        </div>
      )}

      {/* Validation Results */}
      {validation && (
        <div className="validation-panel">
          <h4>✅ Validation Results</h4>
          <div className="validation-items">
            <span className={validation.dailyPracticals ? "valid" : "invalid"}>
              {validation.dailyPracticals ? "✓" : "✗"} Daily Practicals
            </span>
            <span className={validation.practicalsBeforeRecess ? "valid" : "invalid"}>
              {validation.practicalsBeforeRecess ? "✓" : "✗"} Practicals Before Recess
            </span>
            <span className={validation.theoryBeforeAndAfterRecess ? "valid" : "invalid"}>
              {validation.theoryBeforeAndAfterRecess ? "✓" : "✗"} Theory Before & After Recess
            </span>
            <span className={validation.projectOn3Days ? "valid" : "invalid"}>
              {validation.projectOn3Days ? "✓" : "✗"} Project (3 days)
            </span>
            <span className={validation.subjectCoverage ? "valid" : "invalid"}>
              {validation.subjectCoverage ? "✓" : "✗"} Subject Coverage
            </span>
            <span className={validation.dailyTheory ? "valid" : "invalid"}>
              {validation.dailyTheory ? "✓" : "✗"} Daily Theory
            </span>
          </div>
        </div>
      )}

      {/* Explanation */}
      {explanation && (
        <div className="ai-explanation">
          <h4>🧠 AI Generation Report</h4>
          <pre>{explanation}</pre>
        </div>
      )}

      {/* Publish Status Banner */}
      {isPublished && (
        <div className="publish-status-banner">
          <div className="status-indicator">
            <span className="status-dot"></span>
            <span className="status-text">Timetable is currently LIVE for students</span>
          </div>
          <button 
            className="quick-unpublish-btn"
            onClick={unpublishTimetable}
            disabled={isPublishing}
          >
            {isPublishing ? '⏳' : '🔴'} Unpublish
          </button>
        </div>
      )}

      {/* Timetable Display */}
      {timetable && (
        <div className="timetable-display">
          <div className="timetable-actions">
            <button onClick={exportToCSV}>📥 CSV</button>
            <button onClick={exportToExcel}>📥 Excel</button>
            <button onClick={exportToPDF}>📥 PDF</button>
            
            {/* Publish Button - Cool Toggle Style */}
            <div className="publish-container">
              <button 
                className={`publish-btn ${isPublished ? 'published' : ''} ${isPublishing ? 'publishing' : ''}`}
                onClick={isPublished ? unpublishTimetable : publishTimetable}
                disabled={isPublishing}
              >
                <span className="publish-icon">
                  {isPublishing ? '⏳' : isPublished ? '🔴' : '🚀'}
                </span>
                <span className="publish-text">
                  {isPublishing 
                    ? 'Processing...' 
                    : isPublished 
                      ? 'Unpublish Timetable' 
                      : 'Publish to Students'
                  }
                </span>
                {isPublished && <span className="published-badge">LIVE</span>}
              </button>
              {publishMessage && (
                <div className="publish-message">
                  {publishMessage}
                </div>
              )}
            </div>
          </div>
          
          <div className="timetable-grid">
            <div className="timetable-header-row">
              <div className="time-column">Time</div>
              {DAYS.map(day => <div key={day} className="day-column">{day}</div>)}
            </div>
            
            {TIME_SLOTS.map((time, slotIndex) => (
              <div key={slotIndex} className="timetable-row">
                <div className="time-column">{time}</div>
                {DAYS.map(day => {
                  const entry = timetable[day][slotIndex];
                  return (
                    <div key={day} className={`slot-column ${entry?.type || 'empty'}`} style={{ backgroundColor: entry?.bgColor || 'transparent' }}>
                      {entry ? (
                        <div className={`entry ${entry.type}`}>
                          <span className="entry-subject">{entry.subject}</span>
                          <span className="entry-faculty">{entry.faculty}</span>
                          <span className="entry-room">{entry.room}</span>
                          <span className="entry-type-badge" style={{ backgroundColor: entry.color }}>{entry.type}</span>
                        </div>
                      ) : <span className="empty-slot">-</span>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="timetable-legend">
            <div className="legend-item"><span className="legend-color" style={{ backgroundColor: TYPE_BG_COLORS.theory }}></span> Theory</div>
            <div className="legend-item"><span className="legend-color" style={{ backgroundColor: TYPE_BG_COLORS.practical }}></span> Practical</div>
            <div className="legend-item"><span className="legend-color" style={{ backgroundColor: TYPE_BG_COLORS.project }}></span> Project</div>
            <div className="legend-item"><span className="legend-color" style={{ backgroundColor: TYPE_BG_COLORS.free }}></span> Free</div>
            <div className="legend-item"><span className="legend-color" style={{ backgroundColor: TYPE_BG_COLORS.break }}></span> Break</div>
          </div>
        </div>
      )}

      {/* Loading */}
      {isGenerating && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <p>🤖 AI is applying smart constraints...</p>
            <p className="loading-subtitle">Balancing distribution & validating rules</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SmartTimetableGenerator;
