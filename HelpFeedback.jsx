import React, { useState } from "react";

export default function HelpFeedback() {
  const [activeTab, setActiveTab] = useState("help"); // help or feedback
  const [feedbackMethod, setFeedbackMethod] = useState("inApp"); // inApp or emailDirect
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittedFeedback, setSubmittedFeedback] = useState(null);
  const [ratingError, setRatingError] = useState(null); // State for error messages

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    setRatingError(null); // Clear previous errors

    if (rating === 0) {
      setRatingError("Please select a rating before submitting!");
      return;
    }

    // Show feedback confirmation message
    setSubmittedFeedback({ rating, comment });

    // Reset fields
    setComment("");
    setRating(0);

    // Auto-hide message after 5 seconds
    setTimeout(() => {
      setSubmittedFeedback(null);
      setRatingError(null);
    }, 5000);
  };

  const handleEmailFeedback = () => {
    // --- Direct Email Logic ---
    // The recipient email
    const recipient = "sonysingh7938@gmail.com"; 
    
    // Subject with URL encoding
    const subject = encodeURIComponent("Feedback from College Portal");
    
    // Body with a helpful template (also URL encoded)
    const body = encodeURIComponent("Dear Admin/Support Team,\n\n[Write your detailed feedback here, including any issues, suggestions, or positive comments.]\n\nThank you.");
    
    // Open the user's default email client
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    // --- End Direct Email Logic ---

    // Note: We don't change feedbackMethod state, allowing the user to return to the form if they close the mail client.
  };

  return (
    <div className="body-wrapper">
      <div className="help-feedback-container">
        <h1 className="hf-title">Help / Feedback</h1>

        {/* Toggle Buttons */}
        <div className="hf-toggle">
          <button
            onClick={() => setActiveTab("help")}
            className={`hf-btn ${activeTab === "help" ? "active" : ""}`}
          >
            Help
          </button>
          <button
            onClick={() => setActiveTab("feedback")}
            className={`hf-btn ${activeTab === "feedback" ? "active" : ""}`}
          >
            Feedback
          </button>
        </div>

        {/* Help Section */}
        {activeTab === "help" && (
          <div className="hf-content">
            <h2>Portal Guidelines</h2>
            <ul>
              <li>Login using your college email ID only.</li>
              <li>Do not share your credentials with anyone.</li>
              <li>Use the navigation menu to access your respective portal.</li>
              <li>Contact admin for login or password-related issues.</li>
            </ul>

            <h2>Support Contact</h2>
            <p>If you have any queries or need assistance, reach out to us:</p>
            <ul>
              <li>
                <strong>Email:</strong>{" "}
                <a className="hf-link" href="mailto:singh.raviprakash.ds@kgce.edu.in.com">
                  singh.raviprakash.ds@kgce.edu.in.com
                </a>
              </li>
              <li>
                <strong>Phone:</strong>{" "}
                <button
                  className="phone-link"
                  onClick={() =>
                    window.open("tel:+919322010637", "_self")
                  }
                >
                  +91 9322010637
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Feedback Section */}
        {activeTab === "feedback" && (
          <div className="hf-content">
            <h2 style={{ textAlign: "center", color: "var(--color-primary-dark)" }}>
              Choose Feedback Method
            </h2>

            <div className="feedback-choice">
              <button
                className={`hf-btn ${feedbackMethod === "inApp" ? "active" : ""}`}
                onClick={() => setFeedbackMethod("inApp")}
              >
                In-App Feedback
              </button>
              <button
                className={`hf-btn ${feedbackMethod === "emailDirect" ? "active" : ""}`}
                onClick={handleEmailFeedback}
              >
                Send via Email
              </button>
            </div>

            {/* In-App Feedback Form */}
            {feedbackMethod === "inApp" && (
              <form onSubmit={handleFeedbackSubmit} className="feedback-form-content">
                {/* Display Rating Error here */}
                {ratingError && (
                  <div className="hf-error-message">
                    ⚠️ {ratingError}
                  </div>
                )}
                
                <textarea
                  placeholder="Write your feedback here..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="hf-textarea"
                />
                <div className="hf-rating">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <span
                      key={num}
                      className={`star ${num <= rating ? "active-star" : ""}`}
                      onClick={() => setRating(num)}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <div>
                  <button type="submit" className="hf-submit">
                    Submit Feedback
                  </button>
                </div>
              </form>
            )}

            {/* Submitted Feedback Message */}
            {submittedFeedback && (
              <div className="hf-success-message">
                ✅ Feedback submitted! <br />
                Rating: {submittedFeedback.rating} star(s) <br />
                Comment: {submittedFeedback.comment}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
