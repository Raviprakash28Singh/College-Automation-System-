import React, { useState, useEffect } from "react";
import AIChatbot from "./AIChatbot";
import "./App.css";

export default function LibraryPortal() {
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("libraryId") || localStorage.getItem("studentId") || localStorage.getItem("teacherId");
  const userName = localStorage.getItem("name") || localStorage.getItem("studentName") || "User";
  const isLibrarian = role === "library";

  const [activeSection, setActiveSection] = useState("dashboard");
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Data states
  const [books, setBooks] = useState([]);
  const [digitalResources, setDigitalResources] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [allIssuedBooks, setAllIssuedBooks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [sentNotifications, setSentNotifications] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({ totalBooks: 0, availableBooks: 0, issuedBooks: 0, overdueBooks: 0 });

  // Filter states
  const [bookSearch, setBookSearch] = useState("");
  const [academicFilter, setAcademicFilter] = useState({ branch: "", academicYear: "", semester: "" });
  const [nonAcademicFilter, setNonAcademicFilter] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userSuggestions, setUserSuggestions] = useState([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  // Form states
  const [newBook, setNewBook] = useState({ title: "", author: "", isbn: "", publisher: "", category: "Academic", subcategory: "", branch: "", semester: "", totalQuantity: 1, rack: "", description: "" });
  const [newDigitalResource, setNewDigitalResource] = useState({ title: "", author: "", type: "ebook", category: "Academic", subcategory: "", branch: "", semester: "", fileUrl: "", coverImage: "", description: "" });
  const [issueForm, setIssueForm] = useState({ bookId: "", userId: "", userName: "", userType: "student", days: 30 });
  const [notificationForm, setNotificationForm] = useState({ targetMode: "specific", recipientIds: [], title: "", message: "", type: "due_soon", priority: "medium" });

  // Constants
  const branches = ["COMP", "IT", "AIDS"];
  const academicYears = ["FE", "SE", "TE", "BE"];
  const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];
  const semestersByYear = {
    "FE": [1, 2],
    "SE": [3, 4],
    "TE": [5, 6],
    "BE": [7, 8]
  };
  const academicSubcategories = ["Computer Science", "Database", "Operating Systems", "Artificial Intelligence", "Machine Learning", "Web Development", "Mathematics", "Human Anatomy & Physiology"];
  const nonAcademicCategories = ["Psychology", "Mythology", "Space & Astronomy", "Philosophy", "History", "Science (General)", "Self-Help", "Economics", "Political Science", "Literature (Classic Fiction)", "Modern Fiction", "Biography", "Technology", "Health & Fitness", "Business & Entrepreneurship", "Travel", "Religion & Spirituality", "Environmental Studies", "Art & Creativity", "Education & Learning"];
  const bookTypes = ["ebook", "pdf", "video", "course"];

  // Academic Books browser state
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [academicBooks, setAcademicBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(false);

  // Data fetching
  useEffect(() => {
    if (userId) {
      fetchBooks();
      fetchDashboardStats();
      if (isLibrarian) {
        fetchAllIssuedBooks();
        fetchSentNotifications();
      } else {
        fetchMyBooks();
        fetchNotifications();
      }
    }
  }, [isLibrarian, userId]);

  const fetchBooks = async () => {
    try {
      const params = new URLSearchParams();
      if (bookSearch) params.append("search", bookSearch);
      const res = await fetch(`http://localhost:5000/api/library/books?${params}`);
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching books:", error); }
  };

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/library/dashboard-stats");
      const data = await res.json();
      setDashboardStats(data);
    } catch (error) { console.error("Error fetching stats:", error); }
  };

  const fetchMyBooks = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`http://localhost:5000/api/library/my-books/${userId}`);
      const data = await res.json();
      setMyBooks(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching my books:", error); }
  };

  const fetchAllIssuedBooks = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/library/issued-books");
      const data = await res.json();
      setAllIssuedBooks(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching issued books:", error); }
  };

  const fetchNotifications = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`http://localhost:5000/api/library/notifications/${userId}?unreadOnly=true`);
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching notifications:", error); }
  };

  const fetchSentNotifications = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/library/notifications?sentBy=${userId}`);
      const data = await res.json();
      setSentNotifications(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching sent notifications:", error); }
  };

  const fetchDigitalResources = async (type) => {
    try {
      const params = new URLSearchParams();
      if (type === "academics") {
        if (academicFilter.branch) params.append("branch", academicFilter.branch);
        if (academicFilter.academicYear) params.append("academicYear", academicFilter.academicYear);
        if (academicFilter.semester) params.append("semester", academicFilter.semester);
        params.append("category", "Academic");
      } else {
        if (nonAcademicFilter) params.append("subcategory", nonAcademicFilter);
        params.append("category", "Non-Academic");
      }
      const res = await fetch(`http://localhost:5000/api/library/digital-resources?${params}`);
      const data = await res.json();
      setDigitalResources(Array.isArray(data) ? data : []);
    } catch (error) { console.error("Error fetching digital resources:", error); }
  };

  // Fetch academic books based on branch, year, semester
  const fetchAcademicBooks = async () => {
    if (!selectedBranch || !selectedYear || !selectedSemester) return;
    setBooksLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("branch", selectedBranch);
      params.append("academicYear", selectedYear);
      params.append("semester", selectedSemester);
      const res = await fetch(`http://localhost:5000/api/library/books?${params}`);
      const data = await res.json();
      setAcademicBooks(Array.isArray(data) ? data : []);
      console.log("Fetched books:", data);
    } catch (error) {
      console.error("Error fetching academic books:", error);
      setAcademicBooks([]);
    }
    setBooksLoading(false);
  };

  useEffect(() => {
    if (selectedBranch && selectedYear && selectedSemester) {
      fetchAcademicBooks();
    } else {
      setAcademicBooks([]);
    }
  }, [selectedBranch, selectedYear, selectedSemester]);

  const searchUsers = async (query) => {
    if (!query || query.length < 2) { setUserSuggestions([]); setShowUserDropdown(false); return; }
    try {
      const res = await fetch(`http://localhost:5000/api/library/users?search=${query}&role=student`);
      const teacherRes = await fetch(`http://localhost:5000/api/library/users?search=${query}&role=teacher`);
      const students = await res.json();
      const teachers = await teacherRes.json();
      setUserSuggestions([...students, ...teachers]);
      setShowUserDropdown(true);
    } catch (error) { console.error("Error searching users:", error); }
  };

  const fetchUserById = async (userIdValue, userType) => {
    try {
      const res = await fetch(`http://localhost:5000/api/library/users/${userIdValue}/${userType || 'student'}`);
      const data = await res.json();
      if (data.userName) setIssueForm(prev => ({ ...prev, userId: userIdValue, userName: data.userName, userType: data.userType || userType || 'student' }));
    } catch (error) { console.error("Error fetching user:", error); }
  };

  // Handlers
  const handleIssueFormChange = (e) => {
    const { name, value } = e.target;
    setIssueForm({...issueForm, [name]: value});
    if (name === 'userId' && value) fetchUserById(value, issueForm.userType);
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/library/books", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newBook, addedBy: userId }) });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Book added successfully!"); setNewBook({ title: "", author: "", isbn: "", publisher: "", category: "Academic", subcategory: "", branch: "", semester: "", totalQuantity: 1, rack: "", description: "" }); fetchBooks(); fetchDashboardStats(); }
    } catch (error) { alert("Error adding book"); console.error(error); }
  };

  const handleUpdateBook = async (bookId, updateData) => {
    try {
      const response = await fetch(`http://localhost:5000/api/library/books/${bookId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updateData) });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Book updated successfully!"); fetchBooks(); fetchDashboardStats(); }
    } catch (error) { alert("Error updating book"); console.error(error); }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm("Delete this book?")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/library/books/${bookId}`, { method: "DELETE" });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Book deleted!"); fetchBooks(); fetchDashboardStats(); }
    } catch (error) { alert("Error deleting book"); console.error(error); }
  };

  const handleAddDigitalResource = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/library/digital-resources", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newDigitalResource, addedBy: userId }) });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Digital resource added!"); setNewDigitalResource({ title: "", author: "", type: "ebook", category: "Academic", subcategory: "", branch: "", semester: "", fileUrl: "", coverImage: "", description: "" }); fetchDigitalResources("academics"); }
    } catch (error) { alert("Error adding resource"); console.error(error); }
  };

  const handleDeleteDigitalResource = async (resourceId) => {
    if (!window.confirm("Delete this resource?")) return;
    try {
      const response = await fetch(`http://localhost:5000/api/library/digital-resources/${resourceId}`, { method: "DELETE" });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Resource deleted!"); fetchDigitalResources(activeSection === "digital" ? "academics" : "nonacademics"); }
    } catch (error) { alert("Error deleting resource"); console.error(error); }
  };

  const handleIssueBook = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:5000/api/library/issue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...issueForm, addedBy: userId }) });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Book issued!"); setIssueForm({ bookId: "", userId: "", userName: "", userType: "student", days: 30 }); fetchBooks(); if (isLibrarian) fetchAllIssuedBooks(); else fetchMyBooks(); fetchDashboardStats(); }
    } catch (error) { alert("Error issuing book"); console.error(error); }
  };

  const handleReturnBook = async (issueId) => {
    try {
      const response = await fetch("http://localhost:5000/api/library/return", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ issueId }) });
      const data = await response.json();
      alert(data.message || "Book returned!");
      fetchBooks(); if (isLibrarian) fetchAllIssuedBooks(); else fetchMyBooks(); fetchDashboardStats();
    } catch (error) { alert("Error returning book"); console.error(error); }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    try {
      const body = { title: notificationForm.title, message: notificationForm.message, type: notificationForm.type, priority: notificationForm.priority, sentBy: userId };
      if (notificationForm.targetMode !== "broadcast") body.recipientIds = notificationForm.recipientIds;
      const response = await fetch("http://localhost:5000/api/library/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await response.json();
      if (data.error) alert("Error: " + data.error);
      else { alert("Notification sent!"); setNotificationForm({ targetMode: "specific", recipientIds: [], title: "", message: "", type: "due_soon", priority: "medium" }); fetchSentNotifications(); }
    } catch (error) { alert("Error sending notification"); console.error(error); }
  };

  const markAsRead = async (notificationId) => {
    try { await fetch(`http://localhost:5000/api/library/notifications/${notificationId}/read`, { method: "PUT" }); fetchNotifications(); }
    catch (error) { console.error("Error marking read:", error); }
  };

  const handleLogout = () => { localStorage.clear(); window.location.href = "/"; };

  // Render functions
  const renderSidebar = () => (
    <aside className="sidebar">
      <h2>📚 Library {isLibrarian && <span style={{fontSize: '0.7em', opacity: 0.7}}>| Librarian</span>}</h2>
      <ul>
        <li className={activeSection === "dashboard" ? "active" : ""} onClick={() => setActiveSection("dashboard")}>Dashboard</li>
        <li className={activeSection === "academic-books" ? "active" : ""} onClick={() => setActiveSection("academic-books")}>Academic Books</li>
        {!isLibrarian && <li className={activeSection === "mybooks" ? "active" : ""} onClick={() => setActiveSection("mybooks")}>My Books</li>}
        <li className={activeSection === "non-academic" ? "active" : ""} onClick={() => setActiveSection("non-academic")}>Non-Academic</li>
        {isLibrarian && <li className={activeSection === "bookrecords" ? "active" : ""} onClick={() => setActiveSection("bookrecords")}>Book Records</li>}
        {isLibrarian && <li className={activeSection === "sendnotif" ? "active" : ""} onClick={() => setActiveSection("sendnotif")}>Send Notification</li>}
        <li className={activeSection === "notifications" ? "active" : ""} onClick={() => setActiveSection("notifications")}>Notifications</li>
        <li className="logout" onClick={handleLogout}>Logout</li>
      </ul>
    </aside>
  );

  const renderDashboard = () => (
    <div className="section-content">
      <h2>📊 Library Dashboard</h2>
      <div className="dashboard-cards">
        <div className="card"><h3>Total Books</h3><div className="big-number">{dashboardStats.totalBooks}</div></div>
        <div className="card"><h3>Available</h3><div className="big-number">{dashboardStats.availableBooks}</div></div>
        <div className="card"><h3>Issued</h3><div className="big-number">{dashboardStats.issuedBooks}</div></div>
        <div className="card"><h3>Overdue</h3><div className="big-number" style={{ color: '#dc3545' }}>{dashboardStats.overdueBooks}</div></div>
      </div>

      {!isLibrarian && myBooks.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3>📖 My Borrowed Books</h3>
          <table className="data-table">
            <thead><tr><th>Book</th><th>Issue Date</th><th>Due Date</th><th>Status</th><th>Fine</th></tr></thead>
            <tbody>
              {myBooks.map((book, idx) => {
                const isOverdue = new Date() > new Date(book.dueDate);
                return (<tr key={idx}>
                  <td>{book.bookTitle}</td><td>{new Date(book.issueDate).toLocaleDateString()}</td><td style={{ color: isOverdue ? '#dc3545' : 'inherit' }}>{new Date(book.dueDate).toLocaleDateString()}</td>
                  <td><span className={`status-badge ${isOverdue ? 'unavailable' : 'available'}`}>{isOverdue ? 'Overdue' : 'Active'}</span></td>
                  <td>{book.currentFine > 0 ? `Rs.${book.currentFine}` : '-'}</td>
                </tr>);
              })}
            </tbody>
          </table>
        </div>
      )}

      {isLibrarian && allIssuedBooks.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3>📋 Recent Issues</h3>
          <table className="data-table">
            <thead><tr><th>Book</th><th>User</th><th>Type</th><th>Due Date</th><th>Status</th></tr></thead>
            <tbody>
              {allIssuedBooks.slice(0, 5).map((issue) => {
                const isOverdue = new Date() > new Date(issue.dueDate) && issue.status === "active";
                return (<tr key={issue._id}>
                  <td>{issue.bookTitle}</td><td>{issue.userName}<br/><small>{issue.userId}</small></td><td style={{textTransform: 'capitalize'}}>{issue.userType}</td><td style={{ color: isOverdue ? '#dc3545' : 'inherit' }}>{new Date(issue.dueDate).toLocaleDateString()}</td>
                  <td><span className={`status-badge ${isOverdue ? 'unavailable' : 'available'}`}>{isOverdue ? 'Overdue' : 'Active'}</span></td>
                </tr>);
              })}
            </tbody>
          </table>
          <button className="btn-primary" style={{marginTop: '10px'}} onClick={() => setActiveSection("bookrecords")}>View All Records</button>
        </div>
      )}

      <div style={{ marginTop: '30px' }}>
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => setActiveSection(isLibrarian ? "bookrecords" : "mybooks")}>{isLibrarian ? "Manage Issues" : "View My Books"}</button>
          <button className="btn-primary" onClick={() => setActiveSection("digital")}>Browse Digital Library</button>
          {isLibrarian && <button className="btn-primary" onClick={() => setActiveSection("sendnotif")}>Send Notifications</button>}
        </div>
      </div>
    </div>
  );

  const renderMyBooks = () => (
    <div className="section-content">
      <h2>📚 My Books</h2>
      {myBooks.length === 0 ? <p>No books borrowed.</p> : (
        <table className="data-table">
          <thead><tr><th>Book</th><th>Author</th><th>ISBN</th><th>Issue Date</th><th>Due Date</th><th>Status</th><th>Fine</th><th>Action</th></tr></thead>
          <tbody>
            {myBooks.map((book, idx) => {
              const isOverdue = new Date() > new Date(book.dueDate);
              return (<tr key={idx}>
                <td>{book.bookTitle}</td><td>{book.bookAuthor}</td><td>{book.bookIsbn}</td>
                <td>{new Date(book.issueDate).toLocaleDateString()}</td><td style={{ color: isOverdue ? '#dc3545' : 'inherit' }}>{new Date(book.dueDate).toLocaleDateString()}</td>
                <td><span className={`status-badge ${isOverdue ? 'unavailable' : 'available'}`}>{isOverdue ? 'Overdue' : 'Active'}</span></td>
                <td className={book.currentFine > 0 ? 'percent low' : 'percent good'}>{book.currentFine > 0 ? `Rs.${book.currentFine}` : 'No Fine'}</td>
                <td><button className="btn-small" onClick={() => handleReturnBook(book._id)}>Return</button></td>
              </tr>);
            })}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderDigitalLibrary = () => (
    <div className="section-content">
      <h2>💻 Digital Library</h2>
      <p style={{marginBottom: '20px', opacity: 0.8}}>Browse academic and non-academic books, courses, and resources. Click any resource to open it.</p>

      <div className="attendance-toggle" style={{marginBottom: '20px'}}>
        <button className={`toggle-btn ${activeSection === "digital" ? "active" : ""}`} onClick={() => { setActiveSection("digital"); fetchDigitalResources("academics"); }}>📚 Academic</button>
        <button className={`toggle-btn ${activeSection === "nonacademics" ? "active" : ""}`} onClick={() => { setActiveSection("nonacademics"); fetchDigitalResources("nonacademics"); }}>📖 Non-Academic</button>
        {isLibrarian && <button className="toggle-btn" onClick={() => setActiveSection("adddigital")}>+ Add Resource</button>}
      </div>

      {/* Academic Filters */}
      {activeSection === "digital" && (
        <div className="card" style={{marginBottom: '20px', padding: '15px'}}>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group">
              <label>Branch:</label>
              <select value={academicFilter.branch} onChange={(e) => setAcademicFilter({...academicFilter, branch: e.target.value, semester: ""})}>
                <option value="">All Branches</option>
                {branches.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Academic Year:</label>
              <select value={academicFilter.academicYear} onChange={(e) => setAcademicFilter({...academicFilter, academicYear: e.target.value, semester: ""})}>
                <option value="">All Years</option>
                {academicYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Semester:</label>
              <select value={academicFilter.semester} onChange={(e) => setAcademicFilter({...academicFilter, semester: e.target.value})}>
                <option value="">All Semesters</option>
                {academicFilter.academicYear && semestersByYear[academicFilter.academicYear] ? (
                  semestersByYear[academicFilter.academicYear].map(s => <option key={s} value={s}>Semester {s}</option>)
                ) : (
                  // Show all semesters 1-8 if no year selected
                  [1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)
                )}
              </select>
            </div>
            <button className="btn-primary" onClick={() => fetchDigitalResources("academics")}>Filter</button>
          </div>
        </div>
      )}

      {/* Non-Academic Filters */}
      {activeSection === "nonacademics" && (
        <div className="card" style={{marginBottom: '20px', padding: '15px'}}>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
            <div className="form-group"><label>Category:</label><select value={nonAcademicFilter} onChange={(e) => setNonAcademicFilter(e.target.value)}><option value="">All Categories</option>{nonAcademicCategories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <button className="btn-primary" onClick={() => fetchDigitalResources("nonacademics")}>Filter</button>
          </div>
        </div>
      )}

      {/* Add Digital Resource Form for Librarian */}
      {isLibrarian && activeSection === "adddigital" && (
        <div className="card">
          <h3>Add New Digital Resource</h3>
          <form onSubmit={handleAddDigitalResource}>
            <div className="form-grid">
              <div className="form-group"><label>Title:</label><input type="text" value={newDigitalResource.title} onChange={(e) => setNewDigitalResource({...newDigitalResource, title: e.target.value})} required /></div>
              <div className="form-group"><label>Author:</label><input type="text" value={newDigitalResource.author} onChange={(e) => setNewDigitalResource({...newDigitalResource, author: e.target.value})} required /></div>
              <div className="form-group"><label>Type:</label><select value={newDigitalResource.type} onChange={(e) => setNewDigitalResource({...newDigitalResource, type: e.target.value})}>{bookTypes.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div className="form-group"><label>Category:</label><select value={newDigitalResource.category} onChange={(e) => setNewDigitalResource({...newDigitalResource, category: e.target.value})}><option value="Academic">Academic</option><option value="Non-Academic">Non-Academic</option></select></div>
              {newDigitalResource.category === "Academic" && (
                <>
                  <div className="form-group"><label>Branch:</label><select value={newDigitalResource.branch} onChange={(e) => setNewDigitalResource({...newDigitalResource, branch: e.target.value})}><option value="">Select</option>{branches.map(b => <option key={b} value={b}>{b}</option>)}</select></div>
                  <div className="form-group"><label>Semester:</label><select value={newDigitalResource.semester} onChange={(e) => setNewDigitalResource({...newDigitalResource, semester: e.target.value})}><option value="">Select</option>{semesters.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                  <div className="form-group"><label>Subcategory:</label><select value={newDigitalResource.subcategory} onChange={(e) => setNewDigitalResource({...newDigitalResource, subcategory: e.target.value})}><option value="">Select</option>{academicSubcategories.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                </>
              )}
              {newDigitalResource.category === "Non-Academic" && (
                <div className="form-group"><label>Subcategory:</label><select value={newDigitalResource.subcategory} onChange={(e) => setNewDigitalResource({...newDigitalResource, subcategory: e.target.value})}><option value="">Select</option>{nonAcademicCategories.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              )}
              <div className="form-group" style={{ gridColumn: "span 2" }}><label>File URL / Link:</label><input type="url" value={newDigitalResource.fileUrl} onChange={(e) => setNewDigitalResource({...newDigitalResource, fileUrl: e.target.value})} required /></div>
              <div className="form-group" style={{ gridColumn: "span 2" }}><label>Cover Image URL (optional):</label><input type="url" value={newDigitalResource.coverImage} onChange={(e) => setNewDigitalResource({...newDigitalResource, coverImage: e.target.value})} /></div>
              <div className="form-group" style={{ gridColumn: "span 2" }}><label>Description:</label><textarea value={newDigitalResource.description} onChange={(e) => setNewDigitalResource({...newDigitalResource, description: e.target.value})} rows="3" /></div>
            </div>
            <button type="submit" className="btn-success">Add Resource</button>
          </form>
        </div>
      )}

      {/* Digital Resources Grid */}
      <div className="dashboard-cards" style={{gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: '20px'}}>
        {digitalResources.map((resource) => {
          const icon = resource.type === 'video' ? '🎬' : resource.type === 'ebook' ? '📖' : resource.type === 'course' ? '🎓' : '📄';
          return (
            <div key={resource._id} className="card" style={{overflow: 'hidden', transition: 'transform 0.2s', cursor: 'pointer'}} onClick={() => window.open(resource.fileUrl, '_blank')}>
              <div style={{height: '160px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '8px 8px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem', position: 'relative', overflow: 'hidden'}}>
                {resource.coverImage ? (
                  <img src={resource.coverImage} alt={resource.title} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px 8px 0 0'}} onError={(e) => { e.target.style.display = 'none'; }} />
                ) : null}
                {!resource.coverImage && icon}
                <span style={{position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', textTransform: 'uppercase'}}>{resource.type}</span>
              </div>
              <div style={{ padding: '15px' }}>
                <h4 style={{margin: '0 0 5px 0', fontSize: '1.1rem', lineHeight: '1.3', height: '2.6em', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'}} title={resource.title}>{resource.title}</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--theme-text-muted)', margin: '0 0 8px 0' }}>by {resource.author}</p>
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <span className="status-badge available">{resource.category}</span>
                  <span className="status-badge available" style={{background: 'var(--color-gold-star)', color: '#000', fontSize: '0.8rem'}}>{resource.subcategory}</span>
                </div>
                {resource.branch && <p style={{ fontSize: '0.85rem', margin: '5px 0' }}><strong>Branch:</strong> {resource.branch} | <strong>Sem:</strong> {resource.semester}</p>}
                <p style={{ fontSize: '0.85rem', margin: '10px 0', height: '3em', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{resource.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--theme-text-muted)' }}>👁️ {resource.accessCount || 0} views</span>
                  <div>
                    <button className="btn-small" onClick={(e) => { e.stopPropagation(); window.open(resource.fileUrl, '_blank'); }}>Open</button>
                    {isLibrarian && (
                      <button className="btn-small" style={{backgroundColor: '#dc3545', marginLeft: '5px'}} onClick={(e) => { e.stopPropagation(); handleDeleteDigitalResource(resource._id); }}>Delete</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {digitalResources.length === 0 && (
          <div style={{gridColumn: "1 / -1", textAlign: "center", padding: '40px', color: 'var(--theme-text-muted)'}}>
            <p style={{fontSize: '1.2rem', marginBottom: '10px'}}>No resources found</p>
            <p>Try adjusting your filters or add new resources if you're a librarian.</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderAcademicBooks = () => (
    <div className="section-content">
      <h2>📖 Academic Books</h2>
      <p style={{ marginBottom: '20px', color: 'var(--theme-text-muted)' }}>Select Branch → Year → Semester to view books</p>

      {isLibrarian && (
        <div className="card" style={{marginBottom: '20px', padding: '20px'}}>
          <h3>Add New Academic Book</h3>
          <form onSubmit={handleAddBook}>
            <div className="form-grid">
              <div className="form-group"><label>Title:</label><input type="text" value={newBook.title} onChange={(e) => setNewBook({...newBook, title: e.target.value})} required /></div>
              <div className="form-group"><label>Author:</label><input type="text" value={newBook.author} onChange={(e) => setNewBook({...newBook, author: e.target.value})} required /></div>
              <div className="form-group"><label>ISBN:</label><input type="text" value={newBook.isbn} onChange={(e) => setNewBook({...newBook, isbn: e.target.value})} required /></div>
              <div className="form-group"><label>Branch:</label>
                <select value={newBook.branch} onChange={(e) => setNewBook({...newBook, branch: e.target.value})}>
                  <option value="">Select Branch</option>
                  {branches.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Year:</label>
                <select value={newBook.academicYear || ""} onChange={(e) => setNewBook({...newBook, academicYear: e.target.value})}>
                  <option value="">Select Year</option>
                  {academicYears.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Semester:</label>
                <select value={newBook.semester} onChange={(e) => setNewBook({...newBook, semester: e.target.value})}>
                  <option value="">Select Semester</option>
                  {semesters.map(s => <option key={s} value={s}>Sem {s}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Quantity:</label><input type="number" min="1" value={newBook.totalQuantity} onChange={(e) => setNewBook({...newBook, totalQuantity: parseInt(e.target.value)})} required /></div>
              <div className="form-group"><label>Rack:</label><input type="text" value={newBook.rack} onChange={(e) => setNewBook({...newBook, rack: e.target.value})} required /></div>
            </div>
            <button type="submit" className="btn-success">Add Book</button>
          </form>
        </div>
      )}

      <div className="card" style={{ marginBottom: '20px', padding: '20px' }}>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Select Branch:</label>
            <select value={selectedBranch} onChange={(e) => { setSelectedBranch(e.target.value); setSelectedYear(""); setSelectedSemester(""); }}>
              <option value="">-- Select Branch --</option>
              {branches.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {selectedBranch && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Select Year:</label>
              <select value={selectedYear} onChange={(e) => { setSelectedYear(e.target.value); setSelectedSemester(""); }}>
                <option value="">-- Select Year --</option>
                {academicYears.map(y => <option key={y} value={y}>{y} ({y === "FE" ? "1st" : y === "SE" ? "2nd" : y === "TE" ? "3rd" : "4th"} Year)</option>)}
              </select>
            </div>
          )}

          {selectedBranch && selectedYear && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Select Semester:</label>
              <select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)}>
                <option value="">-- Select Semester --</option>
                {semesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
          )}
        </div>
      </div>

      {booksLoading && <p>Loading books...</p>}

      {selectedBranch && selectedYear && selectedSemester && !booksLoading && (
        <div>
          <h3>Books for {selectedBranch} - {selectedYear} - Semester {selectedSemester} ({academicBooks.length} books)</h3>
          {academicBooks.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
              {academicBooks.map((book, idx) => (
                <div key={idx} className="card" style={{ padding: '20px', transition: 'all 0.3s ease' }}>
                  <div style={{ fontSize: '3em', textAlign: 'center', marginBottom: '15px' }}>📘</div>
                  <div style={{ fontSize: '1.2em', fontWeight: 600, textAlign: 'center', marginBottom: '12px' }}>{book.title}</div>
                  <div style={{ fontSize: '0.9em', color: 'var(--theme-text-muted)', lineHeight: 1.8 }}>
                    <div>Author: {book.author}</div>
                    <div>ISBN: {book.isbn}</div>
                    <div>Available: {book.availableCopies || book.available || 0} / {book.totalCopies || book.quantity || 0}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ marginTop: '20px', color: '#999' }}>No books found for this selection. Make sure the server is running.</p>
          )}
        </div>
      )}

      {!selectedBranch && (
        <p style={{ marginTop: '20px', color: 'var(--theme-text-muted)' }}>Please select a branch to start browsing.</p>
      )}
      {selectedBranch && !selectedYear && (
        <p style={{ marginTop: '20px', color: 'var(--theme-text-muted)' }}>Please select a year.</p>
      )}
      {selectedBranch && selectedYear && !selectedSemester && (
        <p style={{ marginTop: '20px', color: 'var(--theme-text-muted)' }}>Please select a semester to view books.</p>
      )}
    </div>
  );

  const renderNonAcademicBooks = () => (
    <div className="section-content">
      <h2>📚 Non-Academic Books</h2>
      {!isLibrarian && <p style={{marginBottom: '20px', color: 'var(--theme-text-muted)'}}>Browse non-academic books, novels, and reference materials.</p>}

      {isLibrarian && (
        <div className="card" style={{marginBottom: '20px', padding: '20px'}}>
          <h3>Add New Non-Academic Book</h3>
          <form onSubmit={handleAddBook}>
            <div className="form-grid">
              <div className="form-group"><label>Title:</label><input type="text" value={newBook.title} onChange={(e) => setNewBook({...newBook, title: e.target.value})} required /></div>
              <div className="form-group"><label>Author:</label><input type="text" value={newBook.author} onChange={(e) => setNewBook({...newBook, author: e.target.value})} required /></div>
              <div className="form-group"><label>ISBN:</label><input type="text" value={newBook.isbn} onChange={(e) => setNewBook({...newBook, isbn: e.target.value})} required /></div>
              <div className="form-group"><label>Category:</label>
                <select value={newBook.subcategory || ""} onChange={(e) => setNewBook({...newBook, subcategory: e.target.value})}>
                  <option value="">Select Category</option>
                  {nonAcademicCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Quantity:</label><input type="number" min="1" value={newBook.totalQuantity} onChange={(e) => setNewBook({...newBook, totalQuantity: parseInt(e.target.value)})} required /></div>
              <div className="form-group"><label>Rack:</label><input type="text" value={newBook.rack} onChange={(e) => setNewBook({...newBook, rack: e.target.value})} required /></div>
            </div>
            <button type="submit" className="btn-success">Add Book</button>
          </form>
        </div>
      )}

      {booksLoading && <p>Loading books...</p>}
      {!booksLoading && books.length === 0 && <p>No books found. Add books if you are a librarian.</p>}
      {books.length > 0 && (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginTop: '20px'}}>
          {books.map((book, idx) => (
            <div key={idx} className="card" style={{padding: '20px'}}>
              <div style={{fontSize: '3em', textAlign: 'center'}}>📘</div>
              <div style={{fontSize: '1.2em', fontWeight: 600, textAlign: 'center'}}>{book.title}</div>
              <div style={{fontSize: '0.9em', color: '#666'}}>Author: {book.author}</div>
              <div style={{fontSize: '0.9em', color: '#666'}}>Available: {book.availableCopies || book.available || 0}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderBookRecords = () => (
    <div className="section-content">
      <h2>📋 Book Records / Issue Management</h2>

      <div className="card">
        <h3>Issue Book</h3>
        <form onSubmit={handleIssueBook}>
          <div className="form-grid">
            <div className="form-group">
              <label>Select Book:</label>
              <select name="bookId" value={issueForm.bookId} onChange={handleIssueFormChange} required>
                <option value="">Select Book</option>
                {books.filter(b => b.available > 0).map(book => (
                  <option key={book._id || book.id} value={book._id || book.id}>{book.title} (Available: {book.available})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>User ID:</label>
              <input type="text" name="userId" value={issueForm.userId} onChange={handleIssueFormChange} required placeholder="e.g., S001, T001" />
              {issueForm.userName && <small style={{color: 'var(--theme-accent)'}}>Found: {issueForm.userName}</small>}
            </div>
            <div className="form-group">
              <label>Issue Period (Days):</label>
              <select value={issueForm.days} onChange={(e) => setIssueForm({...issueForm, days: parseInt(e.target.value)})}>
                <option value={7}>7 Days</option><option value={14}>14 Days</option><option value={30}>30 Days</option><option value={60}>60 Days</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn-success">Issue Book</button>
        </form>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>All Issued Books</h3>
        <table className="data-table">
          <thead><tr><th>Book</th><th>User</th><th>Type</th><th>Issue Date</th><th>Due Date</th><th>Status</th><th>Fine</th><th>Actions</th></tr></thead>
          <tbody>
            {allIssuedBooks.map((issue) => {
              const isOverdue = new Date() > new Date(issue.dueDate) && issue.status === "active";
              return (<tr key={issue._id}>
                <td><strong>{issue.bookTitle}</strong><br/><small>{issue.bookAuthor}</small></td>
                <td>{issue.userName}<br/><small>{issue.userId}</small></td><td style={{textTransform: 'capitalize'}}>{issue.userType}</td>
                <td>{new Date(issue.issueDate).toLocaleDateString()}</td><td style={{ color: isOverdue ? '#dc3545' : 'inherit', fontWeight: isOverdue ? 'bold' : 'normal' }}>{new Date(issue.dueDate).toLocaleDateString()}</td>
                <td><span className={`status-badge ${isOverdue ? 'unavailable' : 'available'}`}>{issue.status === "returned" ? "Returned" : isOverdue ? "Overdue" : "Active"}</span></td>
                <td className={issue.fine > 0 ? 'percent low' : 'percent good'}>{issue.fine > 0 ? `Rs.${issue.fine}` : 'No Fine'}</td>
                <td>{issue.status === "active" && <button className="btn-small" onClick={() => handleReturnBook(issue._id)}>Return</button>}</td>
              </tr>);
            })}
          </tbody>
        </table>
      </div>

      <div className="card" style={{marginTop: '30px'}}>
        <h3>📣 Auto-Generate Notifications</h3>
        <p>Automatically send notifications to users about due dates and overdue books.</p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={async () => {
            const dueSoonRes = await fetch("http://localhost:5000/api/library/due-soon?daysThreshold=7");
            const dueSoonBooks = await dueSoonRes.json();
            for (const book of dueSoonBooks) {
              await fetch("http://localhost:5000/api/library/notifications", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ recipientIds: [book.userId], type: "due_soon", title: "Book Due Soon", message: `"${book.bookTitle}" is due on ${new Date(book.dueDate).toLocaleDateString()}. Return on time to avoid fines.`, priority: "medium", sentBy: userId }) });
            }
            alert(`Sent ${dueSoonBooks.length} due notifications`);
          }}>Notify Due Soon (Next 7 Days)</button>
          <button className="btn-primary" style={{backgroundColor: '#dc3545'}} onClick={async () => {
            const overdueRes = await fetch("http://localhost:5000/api/library/overdue-books");
            const overdueBooks = await overdueRes.json();
            for (const book of overdueBooks) {
              await fetch("http://localhost:5000/api/library/notifications", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ recipientIds: [book.userId], type: "overdue", title: "Overdue Notice", message: `"${book.bookTitle}" is ${book.daysOverdue} days overdue. Fine: Rs.${book.fine}. Return immediately.`, priority: "high", sentBy: userId }) });
            }
            alert(`Sent ${overdueBooks.length} overdue notifications`);
          }}>Notify Overdue Books</button>
        </div>
      </div>
    </div>
  );

  const renderSendNotification = () => (
    <div className="section-content">
      <h2>📤 Send Notifications</h2>
      <div className="card">
        <form onSubmit={handleSendNotification}>
          <div className="form-grid">
            <div className="form-group"><label>Target:</label><select value={notificationForm.targetMode} onChange={(e) => setNotificationForm({...notificationForm, targetMode: e.target.value})}><option value="specific">Specific Users</option><option value="broadcast">Broadcast to All</option></select></div>
            {notificationForm.targetMode !== "broadcast" && (
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label>Recipient IDs (comma separated):</label>
                <input type="text" placeholder="S001, S002, T001" onChange={(e) => setNotificationForm({...notificationForm, recipientIds: e.target.value.split(',').map(id => id.trim()).filter(id => id)})} />
                <small>Enter Student IDs (S***) or Teacher IDs (T***)</small>
              </div>
            )}
            <div className="form-group"><label>Type:</label><select value={notificationForm.type} onChange={(e) => setNotificationForm({...notificationForm, type: e.target.value})}><option value="due_soon">Due Soon</option><option value="overdue">Overdue</option><option value="new_book">New Book</option><option value="fine_notice">Fine Notice</option><option value="general">General</option></select></div>
            <div className="form-group"><label>Priority:</label><select value={notificationForm.priority} onChange={(e) => setNotificationForm({...notificationForm, priority: e.target.value})}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
            <div className="form-group" style={{ gridColumn: "span 2" }}><label>Title:</label><input type="text" value={notificationForm.title} onChange={(e) => setNotificationForm({...notificationForm, title: e.target.value})} required /></div>
            <div className="form-group" style={{ gridColumn: "span 2" }}><label>Message:</label><textarea value={notificationForm.message} onChange={(e) => setNotificationForm({...notificationForm, message: e.target.value})} rows="4" required /></div>
          </div>
          <button type="submit" className="btn-success">Send Notification</button>
        </form>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>Sent Notifications</h3>
        <table className="data-table">
          <thead><tr><th>Date</th><th>Type</th><th>Title</th><th>Message</th><th>Priority</th></tr></thead>
          <tbody>
            {sentNotifications.map((notif) => (
              <tr key={notif._id}>
                <td>{new Date(notif.createdAt).toLocaleDateString()}</td><td><span className="status-badge available">{notif.type}</span></td><td>{notif.title}</td><td>{notif.message}</td><td><span className={`status-badge ${notif.priority === 'high' ? 'unavailable' : 'available'}`}>{notif.priority}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="section-content">
      <h2>🔔 Notifications</h2>
      {notifications.length === 0 ? <p>No notifications.</p> : (
        <div className="notifications-list">
          {notifications.map((notif) => {
            const isRead = notif.read || notif.isRead;
            return (<div key={notif._id} className={`notification-card ${isRead ? 'read' : 'unread'}`} style={{marginBottom: '10px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <div style={{flex: 1}}>
                  <h4>{notif.title || "Notification"}</h4>
                  <p className="notification-details">{notif.message}</p>
                  <small className="notification-date">{new Date(notif.createdAt).toLocaleString()}</small>
                </div>
                {!isRead && <button className="btn-small" onClick={() => markAsRead(notif._id)}>Mark Read</button>}
              </div>
            </div>);
          })}
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard": return renderDashboard();
      case "academic-books": return renderAcademicBooks();
      case "non-academic": return renderNonAcademicBooks();
      case "mybooks": return !isLibrarian ? renderMyBooks() : renderDashboard();
      case "bookrecords": return isLibrarian ? renderBookRecords() : renderMyBooks();
      case "sendnotif": return isLibrarian ? renderSendNotification() : renderNotifications();
      case "notifications": return renderNotifications();
      default: return renderDashboard();
    }
  };

  return (
    <div className="dashboard-layout">
      {renderSidebar()}
      <main className="dashboard-content">
        {renderContent()}
      </main>
      <AIChatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} userRole="library" />
    </div>
  );
}
