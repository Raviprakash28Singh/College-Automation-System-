import React, { useState, useEffect } from "react";
import AIChatbot from "./AIChatbot";
import "./App.css";

export default function AccountsDashboard() {
  const accountId = localStorage.getItem("accountId");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  
  // Student Fees Data
  const [studentFees, setStudentFees] = useState([
    { id: 1, studentId: "STU001", studentName: "John Doe", class: "TY-AIDS", totalFees: 85000, paid: 85000, pending: 0, dueDate: "2025-12-31" },
    { id: 2, studentId: "STU002", studentName: "Jane Smith", class: "SY-CS", totalFees: 75000, paid: 50000, pending: 25000, dueDate: "2026-03-15" },
    { id: 3, studentId: "STU003", studentName: "Mike Johnson", class: "FY-IT", totalFees: 70000, paid: 35000, pending: 35000, dueDate: "2026-02-28" },
    { id: 4, studentId: "STU004", studentName: "Sarah Williams", class: "TY-EXTC", totalFees: 80000, paid: 80000, pending: 0, dueDate: "2025-11-30" },
    { id: 5, studentId: "STU005", studentName: "David Brown", class: "LY-MECH", totalFees: 90000, paid: 45000, pending: 45000, dueDate: "2026-01-31" },
  ]);
  
  // Staff Salary Data
  const [staffSalaries, setStaffSalaries] = useState([
    { id: 1, staffId: "TCH001", name: "Dr. Robert Williams", department: "Computer Science", designation: "Professor", basicSalary: 85000, allowances: 15000, deductions: 8000, netSalary: 92000, status: "paid", month: "February 2026" },
    { id: 2, staffId: "TCH002", name: "Prof. Emily Davis", department: "Mathematics", designation: "Associate Professor", basicSalary: 70000, allowances: 12000, deductions: 6000, netSalary: 76000, status: "paid", month: "February 2026" },
    { id: 3, staffId: "TCH003", name: "Dr. Michael Chen", department: "Physics", designation: "Assistant Professor", basicSalary: 60000, allowances: 10000, deductions: 5000, netSalary: 65000, status: "pending", month: "February 2026" },
    { id: 4, staffId: "NTS001", name: "Ramesh Kumar", department: "Office", designation: "Clerk", basicSalary: 25000, allowances: 5000, deductions: 2000, netSalary: 28000, status: "paid", month: "February 2026" },
    { id: 5, staffId: "NTS002", name: "Suresh Patil", department: "Maintenance", designation: "Electrician", basicSalary: 20000, allowances: 4000, deductions: 1500, netSalary: 22500, status: "pending", month: "February 2026" },
  ]);
  
  // Payment Form State
  const [paymentForm, setPaymentForm] = useState({
    studentId: "",
    amount: "",
    paymentType: "tuition",
    mode: "online",
    transactionId: ""
  });
  
  // Salary Form State
  const [salaryForm, setSalaryForm] = useState({
    staffId: "",
    basicSalary: "",
    allowances: "",
    deductions: "",
    month: ""
  });
  
  // Notifications
  const [notifications, setNotifications] = useState([]);
  
  // Generate notifications
  useEffect(() => {
    const newNotifications = [];
    
    // Check pending student fees
    studentFees.forEach(fee => {
      if (fee.pending > 0) {
        const dueDate = new Date(fee.dueDate);
        const today = new Date();
        const daysUntilDue = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDue < 0) {
          newNotifications.push({
            id: `overdue-fee-${fee.id}`,
            type: "warning",
            message: `Fee Overdue: ${fee.studentName} (${fee.studentId}) has overdue fee of Rs.${fee.pending}`
          });
        } else if (daysUntilDue <= 7) {
          newNotifications.push({
            id: `due-soon-fee-${fee.id}`,
            type: "info",
            message: `Fee Due Soon: ${fee.studentName} fee due in ${daysUntilDue} days`
          });
        }
      }
    });
    
    // Check pending staff salaries
    staffSalaries.forEach(staff => {
      if (staff.status === "pending") {
        newNotifications.push({
          id: `pending-salary-${staff.id}`,
          type: "warning",
          message: `Pending Salary: ${staff.name} - Rs.${staff.netSalary} for ${staff.month}`
        });
      }
    });
    
    setNotifications(newNotifications);
  }, [studentFees, staffSalaries]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    const student = studentFees.find(s => s.studentId === paymentForm.studentId);
    
    if (!student) {
      alert("Student not found!");
      return;
    }
    
    const amount = parseInt(paymentForm.amount);
    if (amount > student.pending) {
      alert("Amount exceeds pending fee!");
      return;
    }
    
    setStudentFees(studentFees.map(s => 
      s.studentId === paymentForm.studentId 
        ? { ...s, paid: s.paid + amount, pending: s.pending - amount }
        : s
    ));
    
    setPaymentForm({ studentId: "", amount: "", paymentType: "tuition", mode: "online", transactionId: "" });
    alert("Payment recorded successfully!");
  };

  const handleSalaryPayment = (e) => {
    e.preventDefault();
    const amount = parseInt(salaryForm.basicSalary) + parseInt(salaryForm.allowances) - parseInt(salaryForm.deductions);
    
    const newSalary = {
      id: Date.now(),
      staffId: salaryForm.staffId,
      name: "Staff Name",
      department: "General",
      designation: "Staff",
      basicSalary: parseInt(salaryForm.basicSalary),
      allowances: parseInt(salaryForm.allowances),
      deductions: parseInt(salaryForm.deductions),
      netSalary: amount,
      status: "paid",
      month: salaryForm.month || "February 2026"
    };
    
    setStaffSalaries([...staffSalaries.filter(s => s.staffId !== salaryForm.staffId), newSalary]);
    setSalaryForm({ staffId: "", basicSalary: "", allowances: "", deductions: "", month: "" });
    alert("Salary processed successfully!");
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        const totalPendingFees = studentFees.reduce((acc, f) => acc + f.pending, 0);
        const totalPendingSalaries = staffSalaries.filter(s => s.status === "pending").reduce((acc, s) => acc + s.netSalary, 0);
        
        return (
          <div className="section-content">
            <h2>💰 Accounts Dashboard</h2>
            
            {/* Notifications */}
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
                <h3>Total Students</h3>
                <div className="big-number">{studentFees.length}</div>
              </div>
              <div className="card">
                <h3>Pending Fees</h3>
                <div className="big-number" style={{ color: totalPendingFees > 0 ? '#dc3545' : '#28a745' }}>
                  Rs.{totalPendingFees.toLocaleString()}
                </div>
              </div>
              <div className="card">
                <h3>Total Staff</h3>
                <div className="big-number">{staffSalaries.length}</div>
              </div>
              <div className="card">
                <h3>Pending Salaries</h3>
                <div className="big-number" style={{ color: totalPendingSalaries > 0 ? '#dc3545' : '#28a745' }}>
                  Rs.{totalPendingSalaries.toLocaleString()}
                </div>
              </div>
            </div>
            
            <button className="btn-primary" onClick={() => setActiveSection("fees")} style={{ marginTop: '20px' }}>
              Manage Student Fees
            </button>
            <button className="btn-primary" onClick={() => setActiveSection("salaries")} style={{ marginTop: '20px', marginLeft: '10px' }}>
              Staff Salaries
            </button>
            <button className="btn-primary" onClick={() => setActiveSection("pending")} style={{ marginTop: '20px', marginLeft: '10px' }}>
              Pending Payments
            </button>
          </div>
        );
      
      case "fees":
        return (
          <div className="section-content">
            <h2>🎓 Student Fee Management</h2>
            
            {/* Payment Form */}
            <div className="form-card">
              <h3>Record Payment</h3>
              <form onSubmit={handlePaymentSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Student ID:</label>
                    <input type="text" value={paymentForm.studentId} onChange={(e) => setPaymentForm({...paymentForm, studentId: e.target.value})} required placeholder="Enter Student ID" />
                  </div>
                  <div className="form-group">
                    <label>Amount (Rs.):</label>
                    <input type="number" value={paymentForm.amount} onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})} required placeholder="Enter Amount" />
                  </div>
                  <div className="form-group">
                    <label>Payment Type:</label>
                    <select value={paymentForm.paymentType} onChange={(e) => setPaymentForm({...paymentForm, paymentType: e.target.value})}>
                      <option value="tuition">Tuition Fee</option>
                      <option value="hostel">Hostel Fee</option>
                      <option value="transport">Transport Fee</option>
                      <option value="exam">Exam Fee</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Mode:</label>
                    <select value={paymentForm.mode} onChange={(e) => setPaymentForm({...paymentForm, mode: e.target.value})}>
                      <option value="online">Online Transfer</option>
                      <option value="cash">Cash</option>
                      <option value="cheque">Cheque</option>
                      <option value="dd">Demand Draft</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn-success">Record Payment</button>
              </form>
            </div>
            
            {/* Fee Records Table */}
            <table className="data-table" style={{ marginTop: '20px' }}>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Class</th>
                  <th>Total Fees</th>
                  <th>Paid</th>
                  <th>Pending</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {studentFees.map(fee => (
                  <tr key={fee.id}>
                    <td>{fee.studentId}</td>
                    <td>{fee.studentName}</td>
                    <td>{fee.class}</td>
                    <td>Rs.{fee.totalFees.toLocaleString()}</td>
                    <td className="percent good">Rs.{fee.paid.toLocaleString()}</td>
                    <td className={fee.pending > 0 ? 'percent low' : 'percent good'}>
                      Rs.{fee.pending.toLocaleString()}
                    </td>
                    <td>{fee.dueDate}</td>
                    <td>
                      <span className={`status-badge ${fee.pending === 0 ? 'available' : 'unavailable'}`}>
                        {fee.pending === 0 ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      
      case "salaries":
        return (
          <div className="section-content">
            <h2>👥 Staff Salary Management</h2>
            
            {/* Salary Processing Form */}
            <div className="form-card">
              <h3>Process Salary</h3>
              <form onSubmit={handleSalaryPayment}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Staff ID:</label>
                    <input type="text" value={salaryForm.staffId} onChange={(e) => setSalaryForm({...salaryForm, staffId: e.target.value})} required placeholder="Enter Staff ID" />
                  </div>
                  <div className="form-group">
                    <label>Basic Salary (Rs.):</label>
                    <input type="number" value={salaryForm.basicSalary} onChange={(e) => setSalaryForm({...salaryForm, basicSalary: e.target.value})} required placeholder="Basic Salary" />
                  </div>
                  <div className="form-group">
                    <label>Allowances (Rs.):</label>
                    <input type="number" value={salaryForm.allowances} onChange={(e) => setSalaryForm({...salaryForm, allowances: e.target.value})} required placeholder="Allowances" />
                  </div>
                  <div className="form-group">
                    <label>Deductions (Rs.):</label>
                    <input type="number" value={salaryForm.deductions} onChange={(e) => setSalaryForm({...salaryForm, deductions: e.target.value})} required placeholder="Deductions" />
                  </div>
                </div>
                <button type="submit" className="btn-success">Process Payment</button>
              </form>
            </div>
            
            {/* Salary Records */}
            <table className="data-table" style={{ marginTop: '20px' }}>
              <thead>
                <tr>
                  <th>Staff ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Basic Salary</th>
                  <th>Net Salary</th>
                  <th>Month</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {staffSalaries.map(staff => (
                  <tr key={staff.id}>
                    <td>{staff.staffId}</td>
                    <td>{staff.name}</td>
                    <td>{staff.department}</td>
                    <td>{staff.designation}</td>
                    <td>Rs.{staff.basicSalary.toLocaleString()}</td>
                    <td className="percent good">Rs.{staff.netSalary.toLocaleString()}</td>
                    <td>{staff.month}</td>
                    <td>
                      <span className={`status-badge ${staff.status === 'paid' ? 'available' : 'unavailable'}`}>
                        {staff.status === 'paid' ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Summary */}
            <div className="summary-card" style={{ marginTop: '30px' }}>
              <h3>💵 Monthly Summary</h3>
              <p>Total Salary Paid: Rs.{staffSalaries.filter(s => s.status === 'paid').reduce((acc, s) => acc + s.netSalary, 0).toLocaleString()}</p>
              <p>Total Salary Pending: Rs.{staffSalaries.filter(s => s.status === 'pending').reduce((acc, s) => acc + s.netSalary, 0).toLocaleString()}</p>
            </div>
          </div>
        );
      
      case "pending":
        return (
          <div className="section-content">
            <h2>⏳ Pending Payments</h2>
            
            <h3>Pending Student Fees</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Pending Amount</th>
                  <th>Due Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {studentFees.filter(f => f.pending > 0).map(fee => (
                  <tr key={fee.id}>
                    <td>{fee.studentId}</td>
                    <td>{fee.studentName}</td>
                    <td className="percent low">Rs.{fee.pending.toLocaleString()}</td>
                    <td>{fee.dueDate}</td>
                    <td>
                      <button className="btn-small" onClick={() => { setPaymentForm({...paymentForm, studentId: fee.studentId}); setActiveSection('fees'); }}>
                        Record Payment
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <h3 style={{ marginTop: '30px' }}>Pending Staff Salaries</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Staff ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Amount</th>
                  <th>Month</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {staffSalaries.filter(s => s.status === 'pending').map(staff => (
                  <tr key={staff.id}>
                    <td>{staff.staffId}</td>
                    <td>{staff.name}</td>
                    <td>{staff.department}</td>
                    <td className="percent low">Rs.{staff.netSalary.toLocaleString()}</td>
                    <td>{staff.month}</td>
                    <td>
                      <button className="btn-small" onClick={() => { setSalaryForm({...salaryForm, staffId: staff.staffId, basicSalary: staff.basicSalary, allowances: staff.allowances, deductions: staff.deductions, month: staff.month}); setActiveSection('salaries'); }}>
                        Process Payment
                      </button>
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
        <h2>💰 Accounts</h2>
        <ul>
          <li className={activeSection === "dashboard" ? "active" : ""} onClick={() => setActiveSection("dashboard")}>
            Dashboard
          </li>
          <li className={activeSection === "fees" ? "active" : ""} onClick={() => setActiveSection("fees")}>
            Student Fees
          </li>
          <li className={activeSection === "salaries" ? "active" : ""} onClick={() => setActiveSection("salaries")}>
            Staff Salaries
          </li>
          <li className={activeSection === "pending" ? "active" : ""} onClick={() => setActiveSection("pending")}>
            Pending Payments
          </li>
          <li className="logout" onClick={handleLogout}>Logout</li>
        </ul>
      </aside>
      
      <main className="dashboard-content">
        {renderContent()}
      </main>
      
      <AIChatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} userRole="accounts" />
    </div>
  );
}