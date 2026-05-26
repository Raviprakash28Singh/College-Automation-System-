import express from "express";
import mongoose from "mongoose";
const router = express.Router();

// Helper to get ID query - handles both ObjectId and string IDs
const idQuery = (id) => {
  if (mongoose.Types.ObjectId.isValid(id) && id.length === 24) {
    return { _id: new mongoose.Types.ObjectId(id) };
  }
  return { _id: id };
};

// ==================== BOOKS COLLECTION ====================

// GET all books with filters
router.get("/books", async (req, res) => {
  try {
    const { category, branch, academicYear, semester, available, search } = req.query;
    const query = {};

    if (category) query.category = category;
    if (branch) query.branch = branch;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = parseInt(semester);
    if (available === "true") query.available = { $gt: 0 };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { isbn: { $regex: search, $options: "i" } }
      ];
    }

    const books = await mongoose.connection.collection("books").find(query).sort({ title: 1 }).toArray();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch books" });
  }
});

// GET single book
router.get("/books/:bookId", async (req, res) => {
  try {
    const book = await mongoose.connection.collection("books").findOne(idQuery(req.params.bookId));
    if (book) res.json(book);
    else res.status(404).json({ error: "Book not found" });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch book" });
  }
});

// ==================== DIGITAL LIBRARY ====================

// GET digital resources
router.get("/digital-resources", async (req, res) => {
  try {
    const { category, branch, academicYear, semester, type, search } = req.query;
    const query = {};

    if (category) query.category = category;
    if (branch) query.branch = branch;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = parseInt(semester);
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ];
    }

    const resources = await mongoose.connection.collection("digital_library").find(query).sort({ title: 1 }).toArray();
    res.json(resources);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch digital resources" });
  }
});

// POST add digital resource (librarian only)
router.post("/digital-resources", async (req, res) => {
  try {
    const resourceData = {
      ...req.body,
      addedBy: req.body.addedBy || "librarian",
      accessCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const result = await mongoose.connection.collection("digital_library").insertOne(resourceData);
    res.status(201).json({ message: "Digital resource added successfully", resourceId: result.insertedId });
  } catch (error) {
    res.status(500).json({ error: "Failed to add digital resource" });
  }
});

// PUT update digital resource (librarian only)
router.put("/digital-resources/:resourceId", async (req, res) => {
  try {
    const updateData = { ...req.body, updatedAt: new Date() };
    const result = await mongoose.connection.collection("digital_library").updateOne(
      { _id: new mongoose.Types.ObjectId(req.params.resourceId) },
      { $set: updateData }
    );
    if (result.matchedCount > 0) res.json({ message: "Digital resource updated successfully" });
    else res.status(404).json({ error: "Resource not found" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update digital resource" });
  }
});

// DELETE digital resource (librarian only)
router.delete("/digital-resources/:resourceId", async (req, res) => {
  try {
    const result = await mongoose.connection.collection("digital_library").deleteOne({
      _id: new mongoose.Types.ObjectId(req.params.resourceId)
    });
    if (result.deletedCount > 0) res.json({ message: "Digital resource deleted successfully" });
    else res.status(404).json({ error: "Resource not found" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete digital resource" });
  }
});

// Increment access count
router.post("/digital-resources/increment", async (req, res) => {
  try {
    const { resourceId } = req.body;
    await mongoose.connection.collection("digital_library").updateOne(
      { _id: new mongoose.Types.ObjectId(resourceId) },
      { $inc: { accessCount: 1 } }
    );
    res.json({ message: "Access count incremented" });
  } catch (error) {
    res.status(500).json({ error: "Failed to increment access count" });
  }
});

// ==================== BOOK ISSUES ====================

// Issue a book
router.post("/issue", async (req, res) => {
  try {
    const { bookId, userId, userName, userType, days = 30 } = req.body;

    // Check book availability
    const book = await mongoose.connection.collection("books").findOne(idQuery(bookId));

    if (!book || book.available < 1) {
      return res.status(400).json({ error: "Book not available" });
    }

    // Calculate dates
    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + parseInt(days));

    // Create issue record
    const issueData = {
      bookId: bookId,
      bookTitle: book.title,
      bookAuthor: book.author,
      bookIsbn: book.isbn,
      userId,
      userName,
      userType,
      issueDate,
      dueDate,
      returnedDate: null,
      fine: 0,
      finePaid: false,
      status: "active",
      createdBy: req.body.addedBy || "librarian"
    };

    const result = await mongoose.connection.collection("book_issues").insertOne(issueData);

    // Decrease book availability
    await mongoose.connection.collection("books").updateOne(
      idQuery(bookId),
      { $inc: { available: -1 } }
    );

    res.status(201).json({ message: "Book issued successfully", issueId: result.insertedId });
  } catch (error) {
    res.status(500).json({ error: "Failed to issue book" });
  }
});

// Return a book
router.post("/return", async (req, res) => {
  try {
    const { issueId } = req.body;

    const issue = await mongoose.connection.collection("book_issues").findOne(idQuery(issueId));

    if (!issue || issue.status === "returned") {
      return res.status(400).json({ error: "Invalid issue record" });
    }

    // Calculate fine if overdue
    const today = new Date();
    const dueDate = new Date(issue.dueDate);
    const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
    const fine = daysOverdue > 0 ? daysOverdue * 10 : 0; // Rs 10 per day

    // Update issue record
    await mongoose.connection.collection("book_issues").updateOne(
      idQuery(issueId),
      {
        $set: {
          returnedDate: today,
          fine,
          finePaid: fine === 0,
          status: "returned"
        }
      }
    );

    // Increase book availability
    await mongoose.connection.collection("books").updateOne(
      idQuery(issue.bookId),
      { $inc: { available: 1 } }
    );

    res.json({ message: "Book returned successfully", fine: fine > 0 ? `Rs.${fine}` : "No fine" });
  } catch (error) {
    res.status(500).json({ error: "Failed to return book" });
  }
});

// Renew book (extend due date)
router.post("/renew", async (req, res) => {
  try {
    const { issueId, additionalDays = 30 } = req.body;

    const issue = await mongoose.connection.collection("book_issues").findOne(idQuery(issueId));

    if (!issue || issue.status !== "active") {
      return res.status(400).json({ error: "Invalid issue record" });
    }

    const newDueDate = new Date(issue.dueDate);
    newDueDate.setDate(newDueDate.getDate() + parseInt(additionalDays));

    await mongoose.connection.collection("book_issues").updateOne(
      idQuery(issueId),
      { $set: { dueDate: newDueDate } }
    );

    res.json({ message: "Book renewed successfully", newDueDate });
  } catch (error) {
    res.status(500).json({ error: "Failed to renew book" });
  }
});

// GET all issued books (librarian view with filters)
router.get("/issued-books", async (req, res) => {
  try {
    const { userId, userType, status } = req.query;
    const query = {};

    if (userId) query.userId = userId;
    if (userType) query.userType = userType;
    if (status) query.status = status;

    const issues = await mongoose.connection.collection("book_issues").find(query).sort({ issueDate: -1 }).toArray();
    res.json(issues);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch issued books" });
  }
});

// GET my books (user specific)
router.get("/my-books/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const issues = await mongoose.connection.collection("book_issues").find({
      userId,
      status: "active"
    }).sort({ issueDate: -1 }).toArray();

    // Calculate fine if overdue
    const today = new Date();
    const issuesWithFine = issues.map(issue => {
      const dueDate = new Date(issue.dueDate);
      const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
      return {
        ...issue,
        isOverdue: daysOverdue > 0,
        daysOverdue: daysOverdue > 0 ? daysOverdue : 0,
        currentFine: daysOverdue > 0 ? daysOverdue * 10 : 0
      };
    });

    res.json(issuesWithFine);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch my books" });
  }
});

// ==================== USER LOOKUP ====================

// GET all library users (students & teachers) for selection
router.get("/users", async (req, res) => {
  try {
    const { role, search } = req.query;
    const query = {};

    if (role === "student") {
      query.role = "student";
    } else if (role === "teacher") {
      query.role = "teacher";
    }

    if (search) {
      query.$or = [
        { studentId: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
        { teacherId: { $regex: search, $options: "i" } }
      ];
    }

    // Search in users collection
    const users = await mongoose.connection.collection("users").find(query)
      .project({ _id: 0, studentId: 1, teacherId: 1, name: 1, role: 1, class: 1, branch: 1, email: 1 })
      .sort({ name: 1 })
      .limit(50)
      .toArray();

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// ==================== NOTIFICATION SYSTEM ====================

// GET notifications for specific user (library context)
router.get("/notifications/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, unreadOnly } = req.query;

    // Query: notifications that are either sent to this user's ID OR to 'all'
    const query = {
      $or: [
        { recipientId: userId },
        { recipientId: "all" },
        { targetUserIds: userId } // for array-based targeting
      ]
    };

    if (type) query.type = type;
    if (unreadOnly === "true") query.read = false;

    const notifications = await mongoose.connection.collection("notifications")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// GET sent notifications (librarian only)
router.get("/notifications", async (req, res) => {
  try {
    const { sentBy } = req.query;
    const query = sentBy ? { sentBy } : {};
    const notifications = await mongoose.connection.collection("notifications")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sent notifications" });
  }
});

// Mark notification as read
router.put("/notifications/:notificationId/read", async (req, res) => {
  try {
    await mongoose.connection.collection("notifications").updateOne(
      idQuery(req.params.notificationId),
      { $set: { read: true, readAt: new Date(), isRead: true } }
    );
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
});

// POST send notification (librarian only)
router.post("/notifications", async (req, res) => {
  try {
    const { targetMode, recipientIds, recipientTypes, type, title, message, priority = "medium", relatedIssueId, sentBy } = req.body;

    const notifications = [];

    // Determine recipients
    let targets = [];
    if (targetMode === "broadcast" || (!recipientIds && !recipientTypes)) {
      // Default to all
      targets = [{ recipientId: "all" }];
    } else if (recipientIds && recipientIds.length > 0) {
      targets = recipientIds.map(id => ({ recipientId: id }));
    } else if (recipientTypes && recipientTypes.length > 0) {
      targets = recipientTypes.map(role => ({ recipientType: role }));
    }

    for (const target of targets) {
      notifications.push({
        ...target,
        type,
        title,
        message,
        priority: priority || "medium",
        relatedIssueId,
        read: false,
        isRead: false,
        readAt: null,
        createdAt: new Date(),
        sentBy: sentBy || "librarian",
        source: "library"
      });
    }

    await mongoose.connection.collection("notifications").insertMany(notifications);
    res.status(201).json({ message: "Notifications sent successfully", count: notifications.length });
  } catch (error) {
    res.status(500).json({ error: "Failed to send notifications" });
  }
});

// DELETE notification
router.delete("/notifications/:notificationId", async (req, res) => {
  try {
    await mongoose.connection.collection("notifications").deleteOne(idQuery(req.params.notificationId));
    res.json({ message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete notification" });
  }
});

// POST send notification (librarian only)
router.post("/notifications", async (req, res) => {
  try {
    const { recipientIds, recipientTypes, type, title, message, priority = "medium", relatedIssueId, sentBy } = req.body;

    const notifications = [];

    // Determine recipients
    let targets = [];
    if (recipientIds && recipientIds.length > 0) {
      targets = recipientIds.map(id => ({ recipientId: id }));
    } else if (recipientTypes && recipientTypes.length > 0) {
      // Broadcast to all users of specified roles (e.g., ["student", "teacher"])
      targets = recipientTypes.map(role => ({ recipientType: role }));
    } else {
      // Default to all
      targets = [{ recipientId: "all" }];
    }

    for (const target of targets) {
      notifications.push({
        ...target,
        type,
        title,
        message,
        priority: priority || "medium",
        relatedIssueId,
        read: false,
        isRead: false,
        readAt: null,
        createdAt: new Date(),
        sentBy: sentBy || "librarian",
        source: "library"
      });
    }

    await mongoose.connection.collection("notifications").insertMany(notifications);
    res.status(201).json({ message: "Notifications sent successfully", count: notifications.length });
  } catch (error) {
    res.status(500).json({ error: "Failed to send notifications" });
  }
});

// DELETE notification
router.delete("/notifications/:notificationId", async (req, res) => {
  try {
    await mongoose.connection.collection("notifications").deleteOne({
      _id: new mongoose.Types.ObjectId(req.params.notificationId)
    });
    res.json({ message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete notification" });
  }
});

// ==================== DASHBOARD STATS ====================

// GET dashboard statistics
router.get("/dashboard-stats", async (req, res) => {
  try {
    const booksCount = await mongoose.connection.collection("books").countDocuments();
    const availableBooks = await mongoose.connection.collection("books").aggregate([
      { $group: { _id: null, total: { $sum: "$available" } } }
    ]).toArray();
    const issuedCount = await mongoose.connection.collection("book_issues").countDocuments({ status: "active" });
    const overdueCount = await mongoose.connection.collection("book_issues").countDocuments({
      status: "active",
      dueDate: { $lt: new Date() }
    });

    res.json({
      totalBooks: booksCount,
      availableBooks: availableBooks[0]?.total || 0,
      issuedBooks: issuedCount,
      overdueBooks: overdueCount
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
});

// GET overdue books
router.get("/overdue-books", async (req, res) => {
  try {
    const today = new Date();
    const overdue = await mongoose.connection.collection("book_issues").find({
      status: "active",
      dueDate: { $lt: today }
    }).toArray();

    // Add fine calculation
    const overdueWithFine = overdue.map(issue => {
      const dueDate = new Date(issue.dueDate);
      const daysOverdue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24));
      return {
        ...issue,
        daysOverdue,
        fine: daysOverdue * 10
      };
    });

    res.json(overdueWithFine);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch overdue books" });
  }
});

// ==================== AUTO NOTIFICATION GENERATION ====================

// GET books due soon (for generating notifications)
router.get("/due-soon", async (req, res) => {
  try {
    const { daysThreshold = 7 } = req.query;
    const today = new Date();
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + parseInt(daysThreshold));

    const dueSoon = await mongoose.connection.collection("book_issues").find({
      status: "active",
      dueDate: { $gte: today, $lte: thresholdDate }
    }).toArray();

    res.json(dueSoon);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch due soon books" });
  }
});

export default router;
