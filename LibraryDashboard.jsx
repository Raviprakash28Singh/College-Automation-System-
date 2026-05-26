import React, { useState, useEffect } from "react";
import AIChatbot from "./AIChatbot";
import { getBooks } from "./api/libraryApi";
import "./App.css";

export default function LibraryDashboard() {
  const libraryId = localStorage.getItem("libraryId");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("academic-books");

  // Academic Books browsing state - exact flow user requested
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");

  // Books state from API
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Issued books state
  const [issuedBooks, setIssuedBooks] = useState([
    { id: 1, bookId: 1, bookTitle: "Data Structures", studentId: "STU001", studentName: "John Doe", issueDate: "2026-02-15", dueDate: "2026-03-15", returnedDate: null, fine: 0 },
    { id: 2, bookId: 2, bookTitle: "Database Management", studentId: "STU002", studentName: "Jane Smith", issueDate: "2026-02-20", dueDate: "2026-03-20", returnedDate: null, fine: 0 },
  ]);

  // Book issue form state
  const [issueForm, setIssueForm] = useState({
    bookId: "",
    studentId: "",
    days: 30
  });

  // New book form state
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    quantity: 1,
    rack: ""
  });

  // Notifications
  const [notifications, setNotifications] = useState([]);

  // Fetch books from API based on filters
  const fetchBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (selectedBranch) params.branch = selectedBranch;
      if (selectedYear) params.academicYear = selectedYear;
      if (selectedSemester) params.semester = selectedSemester;

      const data = await getBooks(params);
      setBooks(data);
      console.log("Fetched books:", data.length, data);
    } catch (error) {
      console.error("Failed to fetch books:", error);
      setError("Failed to fetch books. Make sure the server is running on port 5000.");
    }
    setLoading(false);
  };

  // Fetch all books on component mount
  useEffect(() => {
    fetchBooks();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    if (selectedBranch || selectedYear || selectedSemester) {
      fetchBooks();
    }
  }, [selectedBranch, selectedYear, selectedSemester]);

  // Check for overdue books and generate notifications
  useEffect(() => {
    const today = new Date();
    const newNotifications = [];

    issuedBooks.forEach(issue => {
      const dueDate = new Date(issue.dueDate);
      const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));

      if (daysOverdue > 0 && !issue.returnedDate) {
        const fine = daysOverdue * 5;
        newNotifications.push({
          id: `overdue-${issue.id}`,
          type: "warning",
          message: `Overdue: "${issue.bookTitle}" is ${daysOverdue} days overdue. Fine: Rs.${fine}`
        });
      }
    });

    setNotifications(newNotifications);
  }, [issuedBooks]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const handleIssueBook = (e) => {
    e.preventDefault();
    const book = books.find(b => (b._id || b.id) === issueForm.bookId);

    if (!book || (book.availableCopies || book.available || 0) < 1) {
      alert("Book not available!");
      return;
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + parseInt(issueForm.days));

    const newIssue = {
      id: Date.now(),
      bookId: book._id || book.id,
      bookTitle: book.title,
      studentId: issueForm.studentId,
      studentName: "Student Name",
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      returnedDate: null,
      fine: 0
    };

    setIssuedBooks([...issuedBooks, newIssue]);
    setBooks(books.map(b =>
      (b._id || b.id) === (book._id || book.id) ? { ...b, availableCopies: (b.availableCopies || b.available) - 1 } : b
    ));

    setIssueForm({ bookId: "", studentId: "", days: 30 });
    alert("Book issued successfully!");
  };

  const handleReturnBook = (issueId) => {
    const issue = issuedBooks.find(i => i.id === issueId);
    if (!issue) return;

    const today = new Date();
    const dueDate = new Date(issue.dueDate);
    const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
    const fine = daysOverdue > 0 ? daysOverdue * 5 : 0;

    setIssuedBooks(issuedBooks.map(i =>
      i.id === issueId ? { ...i, returnedDate: today.toISOString().split('T')[0], fine } : i
    ));

    const book = books.find(b => (b._id || b.id) === issue.bookId);
    if (book) {
      setBooks(books.map(b =>
        (b._id || b.id) === issue.bookId ? { ...b, availableCopies: (b.availableCopies || b.available) + 1 } : b
      ));
    }

    if (fine > 0) {
      alert(`Book returned! Fine applicable: Rs.${fine}`);
    } else {
      alert("Book returned successfully!");
    }
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    const newBookEntry = {
      id: Date.now(),
      ...newBook,
      available: newBook.quantity
    };
    setBooks([...books, newBookEntry]);
    setNewBook({ title: "", author: "", isbn: "", category: "", quantity: 1, rack: "" });
    alert("Book added to library!");
  };

  const categories = ["Computer Science", "Mathematics", "Physics", "Chemistry", "Electronics", "Mechanical", "Civil", "English", "Other"];

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="section-content">
            <h2>📚 Library Dashboard</h2>

            <button onClick={async () => {
              try {
                const res = await fetch('/api/library/books?branch=AIDS&academicYear=FE&semester=1');
                const data = await res.json();
                alert('API Test: Found ' + data.length + ' books for AIDS FE Sem 1: ' + data.map(b => b.title).join(', '));
              } catch (e) {
                alert('API Test Failed: ' + e.message + '. Make sure server is running on port 5000.');
              }
            }} style={{ marginTop: '20px', marginBottom: '20px', padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
              Test API Connection
            </button>

            {notifications.length > 0 && (
              <div className="notifications-container">
                <h3>🔔 Notifications</h3>
                {notifications.map(notif => (
                  <div key={notif.id} className={`notification notification-${notif.type}`}>
                    {notif.message}
                  </div>
                ))}
              </div>
            )}

            <div className="dashboard-cards">
              <div className="card">
                <h3>Total Books</h3>
                <div className="big-number">{books.reduce((acc, b) => acc + (b.totalCopies || b.quantity || 0), 0)}</div>
              </div>
              <div className="card">
                <h3>Available Books</h3>
                <div className="big-number">{books.reduce((acc, b) => acc + (b.availableCopies || b.available || 0), 0)}</div>
              </div>
              <div className="card">
                <h3>Books Issued</h3>
                <div className="big-number">{issuedBooks.filter(i => !i.returnedDate).length}</div>
              </div>
              <div className="card">
                <h3>Overdue Books</h3>
                <div className="big-number" style={{ color: '#dc3545' }}>
                  {issuedBooks.filter(i => {
                    const today = new Date();
                    const due = new Date(i.dueDate);
                    return !i.returnedDate && today > due;
                  }).length}
                </div>
              </div>
            </div>

            <button className="btn-primary" onClick={() => setActiveSection("academic-books")} style={{ marginTop: '20px' }}>
              Academic Books
            </button>
            <button className="btn-primary" onClick={() => setActiveSection("issue")} style={{ marginTop: '20px', marginLeft: '10px' }}>
              Issue Book
            </button>
            <button className="btn-primary" onClick={() => setActiveSection("returns")} style={{ marginTop: '20px', marginLeft: '10px' }}>
              Return History
            </button>
          </div>
        );

      case "academic-books":
        return (
          <div className="section-content">
            <h2>📖 Academic Books</h2>
            <p style={{ marginBottom: '20px', color: '#666' }}>Select Branch → Year → Semester to view books</p>

            {error && (
              <div style={{ padding: '10px', backgroundColor: '#fee', color: '#c33', borderRadius: '8px', marginBottom: '20px' }}>
                {error}
                <br />
                <small>Make sure to: 1) Run 'node server.js' in server folder, 2) Restart npm start in CAS folder</small>
              </div>
            )}

            <div className="form-card">
              <div className="form-grid">
                <div className="form-group">
                  <label>Select Branch:</label>
                  <select value={selectedBranch} onChange={(e) => { setSelectedBranch(e.target.value); setSelectedYear(""); setSelectedSemester(""); }}>
                    <option value="">-- Select Branch --</option>
                    <option value="AIDS">AIDS</option>
                    <option value="IT">IT</option>
                    <option value="COMP">COMP</option>
                  </select>
                </div>

                {selectedBranch && (
                  <div className="form-group">
                    <label>Select Year:</label>
                    <select value={selectedYear} onChange={(e) => { setSelectedYear(e.target.value); setSelectedSemester(""); }}>
                      <option value="">-- Select Year --</option>
                      <option value="FE">First Year (FE)</option>
                      <option value="SE">Second Year (SE)</option>
                      <option value="TE">Third Year (TE)</option>
                      <option value="BE">Final Year (BE)</option>
                    </select>
                  </div>
                )}

                {selectedBranch && selectedYear && (
                  <div className="form-group">
                    <label>Select Semester:</label>
                    <select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)}>
                      <option value="">-- Select Semester --</option>
                      <option value="1">Semester 1</option>
                      <option value="2">Semester 2</option>
                      <option value="3">Semester 3</option>
                      <option value="4">Semester 4</option>
                      <option value="5">Semester 5</option>
                      <option value="6">Semester 6</option>
                      <option value="7">Semester 7</option>
                      <option value="8">Semester 8</option>
                    </select>
                  </div>
                )}
              </div>
            </div>

            {loading && <p>Loading books...</p>}

            {selectedBranch && selectedYear && selectedSemester && !loading && (
              <div style={{ marginTop: '30px' }}>
                <h3>Books for {selectedBranch} - {selectedYear} - Semester {selectedSemester} ({books.length} books found)</h3>
                {books.length > 0 ? (
                  <div className="books-grid">
                    {books.map((book, idx) => (
                      <div key={idx} className="book-card">
                        <div className="book-icon">📘</div>
                        <div className="book-title">{book.title}</div>
                        <div className="book-details">
                          <div>Author: {book.author}</div>
                          <div>ISBN: {book.isbn}</div>
                          <div>Available: {book.availableCopies || book.available || 0}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ marginTop: '20px', color: '#999' }}>No books found for this selection. Try checking the server is running.</p>
                )}
              </div>
            )}

            {!selectedBranch && (
              <p style={{ marginTop: '20px', color: '#999' }}>Please select a branch to start browsing.</p>
            )}
            {selectedBranch && !selectedYear && (
              <p style={{ marginTop: '20px', color: '#999' }}>Please select a year.</p>
            )}
            {selectedBranch && selectedYear && !selectedSemester && (
              <p style={{ marginTop: '20px', color: '#999' }}>Please select a semester to view books.</p>
            )}
          </div>
        );

      case "issue":
        return (
          <div className="section-content">
            <h2>📤 Issue Book</h2>

            <form onSubmit={handleIssueBook} className="form-card">
              <div className="form-grid">
                <div className="form-group">
                  <label>Select Book:</label>
                  <select value={issueForm.bookId} onChange={(e) => setIssueForm({...issueForm, bookId: e.target.value})} required>
                    <option value="">Select Book</option>
                    {books.filter(b => (b.availableCopies || b.available || 0) > 0).map(book => (
                      <option key={book._id || book.id} value={book._id || book.id}>{book.title} (Available: {book.availableCopies || book.available})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Student ID:</label>
                  <input type="text" value={issueForm.studentId} onChange={(e) => setIssueForm({...issueForm, studentId: e.target.value})} required placeholder="Enter Student ID" />
                </div>
                <div className="form-group">
                  <label>Issue Period (Days):</label>
                  <select value={issueForm.days} onChange={(e) => setIssueForm({...issueForm, days: parseInt(e.target.value)})}>
                    <option value="7">7 Days</option>
                    <option value="14">14 Days</option>
                    <option value="30">30 Days</option>
                    <option value="60">60 Days</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-success">Issue Book</button>
            </form>

            <h3 style={{ marginTop: '30px' }}>Currently Issued Books</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Student ID</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {issuedBooks.filter(i => !i.returnedDate).map(issue => {
                  const isOverdue = new Date() > new Date(issue.dueDate);
                  return (
                    <tr key={issue.id}>
                      <td>{issue.bookTitle}</td>
                      <td>{issue.studentId}</td>
                      <td>{issue.issueDate}</td>
                      <td style={{ color: isOverdue ? '#dc3545' : 'inherit' }}>{issue.dueDate}</td>
                      <td>
                        <span className={`status-badge ${isOverdue ? 'unavailable' : 'available'}`}>
                          {isOverdue ? 'Overdue' : 'Active'}
                        </span>
                      </td>
                      <td>
                        <button className="btn-small" onClick={() => handleReturnBook(issue.id)}>Return</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case "returns":
        return (
          <div className="section-content">
            <h2>↩️ Process Returns</h2>

            <div className="attendance-toggle">
              <button className="toggle-btn active" onClick={() => setActiveSection('dashboard')}>
                Back to Dashboard
              </button>
            </div>

            <h3>All Issued Books (Including Returned)</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Student ID</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Returned Date</th>
                  <th>Fine</th>
                </tr>
              </thead>
              <tbody>
                {issuedBooks.map(issue => (
                  <tr key={issue.id}>
                    <td>{issue.bookTitle}</td>
                    <td>{issue.studentId}</td>
                    <td>{issue.issueDate}</td>
                    <td>{issue.dueDate}</td>
                    <td>{issue.returnedDate || '-'}</td>
                    <td className={issue.fine > 0 ? 'percent low' : 'percent good'}>
                      {issue.fine > 0 ? `Rs.${issue.fine}` : 'No Fine'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return <div>Select an option from the sidebar</div>;
    }
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2>📚 Library</h2>
        <ul>
          <li className={activeSection === "dashboard" ? "active" : ""} onClick={() => setActiveSection("dashboard")}>
            Dashboard
          </li>
          <li className={activeSection === "academic-books" ? "active" : ""} onClick={() => setActiveSection("academic-books")}>
            Academic Books
          </li>
          <li className={activeSection === "issue" ? "active" : ""} onClick={() => setActiveSection("issue")}>
            Issue Book
          </li>
          <li className={activeSection === "returns" ? "active" : ""} onClick={() => setActiveSection("returns")}>
            Return History
          </li>
          <li className="logout" onClick={handleLogout}>Logout</li>
        </ul>
      </aside>

      <main className="dashboard-content">
        {renderContent()}
      </main>

      <AIChatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} userRole="library" />
    </div>
  );
}
