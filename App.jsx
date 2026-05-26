import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import LoginPortal from "./LoginPortal";
import HelpFeedback from "./HelpFeedback";
import StudentDashboard from "./StudentDashboard";
import TeacherDashboard from "./TeacherDashboard";
import ParentDashboard from "./ParentDashboard";
import AdminDashboard from "./AdminDashboard";
import AccountsDashboard from "./AccountsDashboard";
import LibraryPortal from "./LibraryPortal";
import LibraryAccess from "./LibraryAccess";

// Theme Switcher Component
const ThemeSwitcher = ({ theme, setTheme }) => {
  const themes = [
    { id: 'light', label: 'Light', icon: '☀️' },
    { id: 'dark', label: 'Dark', icon: '🌙' },
    { id: 'mild', label: 'Mild', icon: '🌤️' }
  ];

  const handleThemeChange = (newTheme) => {
    console.log('Changing theme to:', newTheme);
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('appTheme', newTheme);
    console.log('Theme saved to localStorage:', newTheme);
    console.log('localStorage value:', localStorage.getItem('appTheme'));
  };

  return (
    <div className="theme-switcher">
      {themes.map((t) => (
        <button
          key={t.id}
          className={`theme-btn ${theme === t.id ? 'active' : ''}`}
          onClick={() => handleThemeChange(t.id)}
          title={`${t.label} Mode`}
        >
          <span className="theme-icon">{t.icon}</span>
        </button>
      ))}
    </div>
  );
};

// Wrap entire UI in Router and add Routes
export default function App() {
  // Theme state - load from localStorage if available, otherwise default to dark
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('appTheme');
    console.log('Initial theme from localStorage:', saved);
    return saved || 'dark';
  });
  
  // Apply theme to document whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('appTheme', theme);
    
    // Apply body background based on theme
    const bodyBg = theme === 'dark' ? '#000000' : theme === 'mild' ? '#e8d5c4' : '#3C5A7B';
    document.body.style.backgroundColor = bodyBg;
    
    console.log('Theme applied:', theme);
  }, [theme]);

  // Ensure theme is applied on every render (for page navigation)
  useEffect(() => {
    const savedTheme = localStorage.getItem('appTheme');
    const currentTheme = savedTheme || 'dark';
    if (document.documentElement.getAttribute('data-theme') !== currentTheme) {
      document.documentElement.setAttribute('data-theme', currentTheme);
      const bodyBg = currentTheme === 'dark' ? '#000000' : currentTheme === 'mild' ? '#e8d5c4' : '#3C5A7B';
      document.body.style.backgroundColor = bodyBg;
    }
  });

  return (
    <Router>
      <Routes>
        {/* Default Dashboard Route */}
        <Route
          path="/"
          element={
            <div className={`body-wrapper ${theme}`}>
              <div className="login-page-wrapper">
                {/* Header with Logo and Theme Switcher */}
                <header className="login-header">
                  <div className="logo-section">
                    <div className="logo-icon">🎓</div>
                    <div className="logo-text">
                      <h1>College Automation System</h1>
                      <p>Empowering Education Through Technology</p>
                    </div>
                  </div>
                  <ThemeSwitcher theme={theme} setTheme={setTheme} />
                </header>

                {/* Main Login Section */}
                <main className="login-main-content">
                  <div className="login-intro">
                    <h2>Welcome to College Portal</h2>
                    <p>Select your portal to continue</p>
                    <div className="animated-shapes">
                      <div className="shape shape-1"></div>
                      <div className="shape shape-2"></div>
                      <div className="shape shape-3"></div>
                    </div>
                  </div>
                  
                  <div className="portal-grid">
                    <LoginPortal title="STUDENTS" type="student" usernameType="Login ID" icon="🎓" />
                    <LoginPortal title="TEACHERS" type="teacher" usernameType="Login ID" icon="👨‍🏫" />
                    <LoginPortal title="ADMINISTRATION" type="administration" usernameType="Login ID" icon="🏢" />
                    <LoginPortal title="PARENTS" type="parent" usernameType="Login ID" icon="👪" />
                    <LibraryAccess title="LIBRARY" icon="📚" />
                    <LoginPortal title="ACCOUNTS" type="accounts" usernameType="Account ID" icon="💰" />
                  </div>
                </main>

                {/* Footer */}
                <footer className="login-footer">
                  <button className="help-btn" onClick={() => window.location.href = "/helpfeedback"}>
                    HELP / FEEDBACK
                  </button>
                  <div className="footer-copyright">
                    © 2024 College Automation System. All rights reserved.
                  </div>
                </footer>
              </div>
            </div>
          }
        />

        {/* Help/Feedback Page Route */}
        <Route path="/helpfeedback" element={<HelpFeedback />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/parent" element={<ParentDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/accounts" element={<AccountsDashboard />} />
        <Route path="/library" element={<LibraryPortal />} />
      </Routes>
    </Router>
  );
}
