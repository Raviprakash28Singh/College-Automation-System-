import React, { useState, useEffect, useRef, useCallback } from "react";
import "./ChatbotStyles.css";

// Portal-specific knowledge bases
const knowledgeBases = {
  student: {
    name: "Student Portal",
    keywords: ["exam", "attendance", "timetable", "fee", "result", "assignment", "library", "subject", "teacher", "class"],
    intents: {
      exam: ["Your exam schedule is available in the Exams section. You can view dates, venues, and seating arrangements.", "Exam results will be published after the evaluation process. Check regularly for updates.", "For exam-related grievances, please contact your class teacher."],
      attendance: ["You can view your attendance record in the Attendance section. Minimum 75% attendance is required for exam eligibility.", "If you have attendance issues, please contact your class teacher with valid reasons."],
      timetable: ["Your personalized timetable is available in the Timetable section. It shows your daily class schedule.", "You can generate a custom timetable based on your subjects and preferences."],
      fee: ["Fee payment can be done through the Accounts section. Various payment modes are available.", "Your fee structure and payment history are available in your student portal.", "For fee-related queries, contact the accounts department."],
      result: ["Your academic results are available in the Results section after each examination.", "Grade cards can be downloaded from the student portal after official publication."],
      default: ["I can help you with academic information. What specific area would you like to know about?", "As a student assistant, I can guide you through your portal features. What do you need help with?", "Feel free to ask about exams, attendance, timetable, fees, or any academic matter."]
    }
  },
  teacher: {
    name: "Teacher Portal",
    keywords: ["class", "attendance", "timetable", "student", "marks", "assignment", "syllabus", "lesson", "exam", "report"],
    intents: {
      class: ["You can manage your classes from the Teacher Dashboard. View schedules and student lists.", "Class management tools are available for attendance and performance tracking."],
      attendance: ["You can mark and manage student attendance for your assigned classes.", "Attendance reports can be generated for your classes in various formats."],
      timetable: ["Your teaching schedule is available in the Timetable section. You can request changes if needed.", "You can generate and manage class timetables from the Timetable Generator."],
      student: ["Student records are accessible through the Student Records section. You can view performance data.", "You can track student progress and generate performance reports."],
      marks: ["You can enter and manage student marks for assessments and examinations.", "Marks entry deadlines and grade calculation tools are available."],
      assignment: ["Assignment management tools are available for creating and distributing work to students.", "You can track assignment submissions and grades from your dashboard."],
      default: ["I can help you manage your teaching responsibilities. What do you need assistance with?", "As a teacher assistant, I can guide you through class management and student interactions.", "Feel free to ask about classes, attendance, timetables, or student records."]
    }
  },
  admin: {
    name: "Admin Portal",
    keywords: ["user", "student", "teacher", "staff", "report", "analytics", "database", "settings", "permission", "backup"],
    intents: {
      user: ["User management is available in the Admin Dashboard. You can add, modify, or remove users.", "User roles and permissions can be configured from the user management section."],
      student: ["Student management tools are available. You can add new students and manage their records.", "Bulk student operations can be performed from the admin panel."],
      teacher: ["Teacher management is available. You can assign classes and manage faculty records.", "Teacher workload and schedule management tools are available."],
      report: ["You can generate various reports including student lists, attendance summaries, and financial reports.", "Testing reports and analytics are available in the Reports section."],
      analytics: ["Analytics dashboard provides insights into student performance, attendance trends, and more.", "Data visualization tools are available for comprehensive analysis."],
      default: ["I can help you with administrative tasks. What specific area do you need assistance with?", "As an admin assistant, I can guide you through system management and reporting.", "Feel free to ask about user management, reports, analytics, or system settings."]
    }
  },
  accounts: {
    name: "Accounts Portal",
    keywords: ["fee", "payment", "transaction", "invoice", "scholarship", "discount", "receipt", "balance", "due", "refund"],
    intents: {
      fee: ["Fee structures can be viewed and modified in the Fee Management section.", "You can generate fee receipts and manage payment plans."],
      payment: ["Multiple payment modes are available including online, cash, and bank transfer.", "Payment processing and reconciliation tools are available."],
      transaction: ["All transactions are recorded and can be searched from the Transactions section.", "Transaction reports can be generated for any time period."],
      invoice: ["Invoice generation and management tools are available.", "You can create bulk invoices for student fee collection."],
      scholarship: ["Scholarship management is available. You can add and manage scholarship programs.", "Eligible students can be identified and awarded scholarships."],
      default: ["I can help you manage financial operations. What do you need assistance with?", "As an accounts assistant, I can guide you through fee management and transactions.", "Feel free to ask about fees, payments, transactions, or financial reports."]
    }
  },
  library: {
    name: "Library Portal",
    keywords: ["book", "issue", "return", "renew", "reservation", "catalog", "fine", "member", "search", "availability"],
    intents: {
      book: ["Book catalog is searchable from the Library section. You can check availability.", "New books can be added to the library collection."],
      issue: ["Book issuing and returning can be managed from the Issue section.", "You can track all book issues and returns."],
      return: ["Return reminders are sent to students with overdue books.", "Late return fines are calculated automatically."],
      renewal: ["Book renewal is available if no other student has reserved the book.", "You can renew books up to 3 times."],
      catalog: ["The library catalog contains all available books with detailed information.", "You can search by title, author, ISBN, or subject."],
      fine: ["Fine management is automatic. You can view and manage overdue fines.", "Fine payments can be processed through the accounts system."],
      default: ["I can help you manage library resources. What do you need assistance with?", "As a library assistant, I can guide you through book management and member services.", "Feel free to ask about books, issues, returns, or the library catalog."]
    }
  },
  parent: {
    name: "Parent Portal",
    keywords: ["child", "progress", "attendance", "result", "fee", "communication", "teacher", "assignment", "behavior", "performance"],
    intents: {
      child: ["You can monitor your child's academic progress through the Parent Dashboard.", "Link your child's student ID to track their activities."],
      progress: ["Regular progress reports are available. Check the Performance section for updates.", "You can view detailed academic performance analysis."],
      attendance: ["Your child's attendance record is available. Minimum attendance is crucial for academic progress.", "You will be notified if your child's attendance drops below the required threshold."],
      result: ["Your child's exam results are available in the Results section.", "You can compare performance across subjects and terms."],
      fee: ["Fee payment status and history are available. Ensure timely payments for continuity.", "Payment reminders are sent before due dates."],
      communication: ["You can communicate with teachers through the portal's messaging system.", "Parent-teacher meetings are scheduled through the portal."],
      default: ["I can help you monitor your child's academic journey. What would you like to know?", "As a parent assistant, I can help you stay updated on your child's progress.", "Feel free to ask about attendance, results, fees, or communication with teachers."]
    }
  }
};

// Quick suggestion buttons based on role
const quickSuggestions = {
  student: ["View my attendance", "Check exam schedule", "View timetable", "Check fees"],
  teacher: ["My timetable", "Student records", "Mark attendance", "Create timetable"],
  admin: ["User reports", "Analytics", "Manage users", "System settings"],
  accounts: ["Fee status", "Payment history", "Generate invoice", "Transaction report"],
  library: ["Search books", "Issue book", "Return book", "Member details"],
  parent: ["My child's progress", "Attendance", "Fee status", "Contact teacher"]
};

// AI response generator with intent recognition
const generateAIResponse = (userInput, userRole) => {
  const knowledge = knowledgeBases[userRole] || knowledgeBases.student;
  const input = userInput.toLowerCase();
  
  // Check for keyword matches
  for (const [keyword, responses] of Object.entries(knowledge.intents)) {
    if (keyword !== 'default' && input.includes(keyword)) {
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }
  
  // Return default response if no match
  return knowledge.intents.default[Math.floor(Math.random() * knowledge.intents.default.length)];
};

// Typing indicator component
const TypingIndicator = () => (
  <div className="typing-indicator">
    <span></span>
    <span></span>
    <span></span>
  </div>
);

// Chat message component
const ChatMessage = ({ message, theme }) => {
  const isAssistant = message.role === "assistant";
  
  return (
    <div className={`chat-message ${message.role} ${theme}`}>
      <div className="message-avatar">
        {isAssistant ? "🤖" : "👤"}
      </div>
      <div className="message-bubble">
        <div className="message-content">{message.content}</div>
        <div className="message-time">
          {new Date(message.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

// Quick suggestion chip
const SuggestionChip = ({ text, onClick }) => (
  <button className="suggestion-chip" onClick={() => onClick(text)}>
    {text}
  </button>
);

// Floating AI Button Component
export const AIFloatingButton = ({ onClick, isOpen }) => (
  <button 
    className={`ai-floating-button ${isOpen ? 'active' : ''}`} 
    onClick={onClick}
    title="Ask AI Assistant"
  >
    <span className="ai-button-icon">{isOpen ? "✕" : "💬"}</span>
    <span className="ai-button-tooltip">Ask AI</span>
    <span className="ai-pulse"></span>
  </button>
);

// Main AI Chatbot Component
const AIChatbot = ({ isOpen, onClose, userRole = "student", initialMessage = null }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState("dark"); // dark, light, mid
  const [isRecording, setIsRecording] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  // Initialize messages
  useEffect(() => {
    const welcomeMessage = {
      id: 1,
      role: "assistant",
      content: `Hello! I'm your AI Assistant for the ${knowledgeBases[userRole]?.name || 'Student Portal'}. I can help you with academic queries, navigation, and more. How can I assist you today?`,
      timestamp: Date.now()
    };
    setMessages([welcomeMessage]);
    setShowSuggestions(true);
  }, [userRole]);

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Handle sending message
  const handleSend = useCallback(async (messageText = null) => {
    const text = messageText || input.trim();
    if (!text || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: text,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setShowSuggestions(false);
    setIsLoading(true);

    // Simulate AI thinking with realistic delay
    const thinkingTime = 800 + Math.random() * 1200;
    
    setTimeout(() => {
      const response = generateAIResponse(text, userRole);
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: response,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, thinkingTime);
  }, [input, isLoading, userRole]);

  // Handle quick suggestions
  const handleSuggestion = useCallback((suggestion) => {
    handleSend(suggestion);
  }, [handleSend]);

  // Handle keyboard input
  const handleKeyPress = useCallback((e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // Handle file upload
  const handleFileUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (file) {
      const userMessage = {
        id: Date.now(),
        role: "user",
        content: `[Attached: ${file.name}]`,
        timestamp: Date.now(),
        file: true
      };
      setMessages(prev => [...prev, userMessage]);
      setIsLoading(true);

      setTimeout(() => {
        const response = `I've received ${file.name}. Currently, I'm analyzing ${file.type} files. This feature is being enhanced for document analysis and Q&A.`;
        const assistantMessage = {
          id: Date.now() + 1,
          role: "assistant",
          content: response,
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
      }, 1500);
    }
  }, []);

  // Handle voice input
  const toggleVoiceInput = useCallback(async () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Voice input is not supported in your browser. Please use Chrome or Edge.");
      return;
    }

    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join("");
      setInput(transcript);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
    mediaRecorderRef.current = recognition;
  }, [isRecording]);

  // Theme toggle
  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      if (prev === "dark") return "light";
      if (prev === "light") return "mid";
      return "dark";
    });
  }, []);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`chatbot-overlay ${theme}`} onClick={onClose}>
      <div className={`chatbot-popup ${theme}`} onClick={e => e.stopPropagation()}>
        {/* Animated Background */}
        <div className="chatbot-bg-animation">
          <div className="bg-gradient"></div>
          <div className="bg-particles"></div>
        </div>

        {/* Header */}
        <div className={`chatbot-header ${theme}`}>
          <div className="header-left">
            <div className="ai-avatar">
              <span className="avatar-icon">🤖</span>
              <span className="status-dot"></span>
            </div>
            <div className="header-info">
              <h3>AI Assistant</h3>
              <span className="header-role">{knowledgeBases[userRole]?.name}</span>
            </div>
          </div>
          <div className="header-actions">
            <button className="theme-toggle" onClick={toggleTheme} title={`Theme: ${theme}`}>
              {theme === "dark" ? "🌙" : theme === "light" ? "☀️" : "🟡"}
            </button>
            <button className="chatbot-close" onClick={onClose}>×</button>
          </div>
        </div>

        {/* Messages */}
        <div className={`chatbot-messages ${theme}`}>
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} theme={theme} />
          ))}
          
          {isLoading && (
            <div className={`chat-message assistant ${theme}`}>
              <div className="message-avatar">🤖</div>
              <div className="message-bubble">
                <TypingIndicator />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestions */}
        {showSuggestions && (
          <div className="quick-suggestions">
            {quickSuggestions[userRole]?.map((suggestion, index) => (
              <SuggestionChip 
                key={index} 
                text={suggestion} 
                onClick={handleSuggestion} 
              />
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className={`chatbot-input-area ${theme}`}>
          <div className="input-actions">
            <button 
              className={`input-action-btn voice-btn ${isRecording ? 'recording' : ''}`}
              onClick={toggleVoiceInput}
              title={isRecording ? "Stop recording" : "Voice input"}
            >
              {isRecording ? "🎤" : "🎤"}
            </button>
            <button 
              className="input-action-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Upload file"
            >
              📎
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.txt,.doc,.docx"
              style={{ display: "none" }}
            />
          </div>
          
          <div className="input-wrapper">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={isLoading}
              rows={1}
            />
          </div>
          
          <button 
            className={`send-button ${theme}`}
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
          >
            <span className="send-icon">➤</span>
          </button>
        </div>

        {/* Footer */}
        <div className={`chatbot-footer ${theme}`}>
          <span>Powered by AI • Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot;
