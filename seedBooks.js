import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const books = [
  // AIDS Branch
  // Semester 1 (First Year)
  { title: "Physics-1", author: "AIDS Faculty", isbn: "978-AIDS-S1-B1", category: "AIDS", branch: "AIDS", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "AIDS-S1-01" },
  { title: "Chemistry-1", author: "AIDS Faculty", isbn: "978-AIDS-S1-B2", category: "AIDS", branch: "AIDS", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "AIDS-S1-02" },
  { title: "Maths-1", author: "AIDS Faculty", isbn: "978-AIDS-S1-B3", category: "AIDS", branch: "AIDS", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "AIDS-S1-03" },

  // Semester 2
  { title: "Physics-2", author: "AIDS Faculty", isbn: "978-AIDS-S2-B1", category: "AIDS", branch: "AIDS", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "AIDS-S2-01" },
  { title: "Chemistry-2", author: "AIDS Faculty", isbn: "978-AIDS-S2-B2", category: "AIDS", branch: "AIDS", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "AIDS-S2-02" },
  { title: "Maths-2", author: "AIDS Faculty", isbn: "978-AIDS-S2-B3", category: "AIDS", branch: "AIDS", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "AIDS-S2-03" },

  // Semester 3 (Second Year)
  { title: "Maths-3", author: "AIDS Faculty", isbn: "978-AIDS-S3-B1", category: "AIDS", branch: "AIDS", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "AIDS-S3-01" },
  { title: "DSGT", author: "AIDS Faculty", isbn: "978-AIDS-S3-B2", category: "AIDS", branch: "AIDS", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "AIDS-S3-02" },
  { title: "DS", author: "AIDS Faculty", isbn: "978-AIDS-S3-B3", category: "AIDS", branch: "AIDS", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "AIDS-S3-03" },

  // Semester 4
  { title: "Maths-4", author: "AIDS Faculty", isbn: "978-AIDS-S4-B1", category: "AIDS", branch: "AIDS", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "AIDS-S4-01" },
  { title: "AOA", author: "AIDS Faculty", isbn: "978-AIDS-S4-B2", category: "AIDS", branch: "AIDS", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "AIDS-S4-02" },
  { title: "DBMS", author: "AIDS Faculty", isbn: "978-AIDS-S4-B3", category: "AIDS", branch: "AIDS", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "AIDS-S4-03" },

  // Semester 5 (Third Year)
  { title: "AI", author: "AIDS Faculty", isbn: "978-AIDS-S5-B1", category: "AIDS", branch: "AIDS", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "AIDS-S5-01" },
  { title: "WC", author: "AIDS Faculty", isbn: "978-AIDS-S5-B2", category: "AIDS", branch: "AIDS", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "AIDS-S5-02" },
  { title: "CN", author: "AIDS Faculty", isbn: "978-AIDS-S5-B3", category: "AIDS", branch: "AIDS", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "AIDS-S5-03" },

  // Semester 6
  { title: "ML", author: "AIDS Faculty", isbn: "978-AIDS-S6-B1", category: "AIDS", branch: "AIDS", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "AIDS-S6-01" },
  { title: "DAV", author: "AIDS Faculty", isbn: "978-AIDS-S6-B2", category: "AIDS", branch: "AIDS", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "AIDS-S6-02" },
  { title: "CSS", author: "AIDS Faculty", isbn: "978-AIDS-S6-B3", category: "AIDS", branch: "AIDS", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "AIDS-S6-03" },

  // Semester 7 (Final Year)
  { title: "DL", author: "AIDS Faculty", isbn: "978-AIDS-S7-B1", category: "AIDS", branch: "AIDS", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "AIDS-S7-01" },
  { title: "BDA", author: "AIDS Faculty", isbn: "978-AIDS-S7-B2", category: "AIDS", branch: "AIDS", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "AIDS-S7-02" },
  { title: "NNFS", author: "AIDS Faculty", isbn: "978-AIDS-S7-B3", category: "AIDS", branch: "AIDS", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "AIDS-S7-03" },

  // Semester 8
  { title: "AAI", author: "AIDS Faculty", isbn: "978-AIDS-S8-B1", category: "AIDS", branch: "AIDS", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "AIDS-S8-01" },
  { title: "SMA", author: "AIDS Faculty", isbn: "978-AIDS-S8-B2", category: "AIDS", branch: "AIDS", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "AIDS-S8-02" },
  { title: "AIFB", author: "AIDS Faculty", isbn: "978-AIDS-S8-B3", category: "AIDS", branch: "AIDS", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "AIDS-S8-03" },

  // IT Branch
  // Semester 1
  { title: "Engg Physics 1", author: "IT Faculty", isbn: "978-IT-S1-B1", category: "IT", branch: "IT", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "IT-S1-01" },
  { title: "Engg Chemistry 1", author: "IT Faculty", isbn: "978-IT-S1-B2", category: "IT", branch: "IT", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "IT-S1-02" },
  { title: "Engg Mathematics 1", author: "IT Faculty", isbn: "978-IT-S1-B3", category: "IT", branch: "IT", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "IT-S1-03" },

  // Semester 2
  { title: "Engg Physics 2", author: "IT Faculty", isbn: "978-IT-S2-B1", category: "IT", branch: "IT", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "IT-S2-01" },
  { title: "Engg Chemistry 2", author: "IT Faculty", isbn: "978-IT-S2-B2", category: "IT", branch: "IT", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "IT-S2-02" },
  { title: "Engg Mathematics 2", author: "IT Faculty", isbn: "978-IT-S2-B3", category: "IT", branch: "IT", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "IT-S2-03" },

  // Semester 3
  { title: "Engg Mathematics 3", author: "IT Faculty", isbn: "978-IT-S3-B1", category: "IT", branch: "IT", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "IT-S3-01" },
  { title: "Database Management system", author: "IT Faculty", isbn: "978-IT-S3-B2", category: "IT", branch: "IT", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "IT-S3-02" },
  { title: "Data structures and analysis", author: "IT Faculty", isbn: "978-IT-S3-B3", category: "IT", branch: "IT", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "IT-S3-03" },

  // Semester 4
  { title: "Engg Mathematics 4", author: "IT Faculty", isbn: "978-IT-S4-B1", category: "IT", branch: "IT", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "IT-S4-01" },
  { title: "Operating system", author: "IT Faculty", isbn: "978-IT-S4-B2", category: "IT", branch: "IT", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "IT-S4-02" },
  { title: "Automata theory", author: "IT Faculty", isbn: "978-IT-S4-B3", category: "IT", branch: "IT", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "IT-S4-03" },

  // Semester 5
  { title: "Internet Programming", author: "IT Faculty", isbn: "978-IT-S5-B1", category: "IT", branch: "IT", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "IT-S5-01" },
  { title: "Computer Network Security", author: "IT Faculty", isbn: "978-IT-S5-B2", category: "IT", branch: "IT", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "IT-S5-02" },
  { title: "Software Engineering", author: "IT Faculty", isbn: "978-IT-S5-B3", category: "IT", branch: "IT", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "IT-S5-03" },

  // Semester 6
  { title: "Wireless Technology", author: "IT Faculty", isbn: "978-IT-S6-B1", category: "IT", branch: "IT", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "IT-S6-01" },
  { title: "AI & DS 1", author: "IT Faculty", isbn: "978-IT-S6-B2", category: "IT", branch: "IT", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "IT-S6-02" },
  { title: "Ethical Hacking and forensics", author: "IT Faculty", isbn: "978-IT-S6-B3", category: "IT", branch: "IT", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "IT-S6-03" },

  // Semester 7
  { title: "AI & DS 2", author: "IT Faculty", isbn: "978-IT-S7-B1", category: "IT", branch: "IT", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "IT-S7-01" },
  { title: "Internet of everything", author: "IT Faculty", isbn: "978-IT-S7-B2", category: "IT", branch: "IT", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "IT-S7-02" },
  { title: "Cyber Security and Laws", author: "IT Faculty", isbn: "978-IT-S7-B3", category: "IT", branch: "IT", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "IT-S7-03" },

  // Semester 8
  { title: "BigData analysis", author: "IT Faculty", isbn: "978-IT-S8-B1", category: "IT", branch: "IT", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "IT-S8-01" },
  { title: "Cloud Computing", author: "IT Faculty", isbn: "978-IT-S8-B2", category: "IT", branch: "IT", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "IT-S8-02" },
  { title: "Project management", author: "IT Faculty", isbn: "978-IT-S8-B3", category: "IT", branch: "IT", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "IT-S8-03" },

  // COMP (Computer) Branch
  // Semester 1
  { title: "Engg Physics 1", author: "Comp Faculty", isbn: "978-COMP-S1-B1", category: "COMP", branch: "COMP", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "COMP-S1-01" },
  { title: "Engg Chemistry 1", author: "Comp Faculty", isbn: "978-COMP-S1-B2", category: "COMP", branch: "COMP", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "COMP-S1-02" },
  { title: "Engg Mathematics 1", author: "Comp Faculty", isbn: "978-COMP-S1-B3", category: "COMP", branch: "COMP", semester: 1, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "COMP-S1-03" },

  // Semester 2
  { title: "Engg Physics 2", author: "Comp Faculty", isbn: "978-COMP-S2-B1", category: "COMP", branch: "COMP", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "COMP-S2-01" },
  { title: "Engg Chemistry 2", author: "Comp Faculty", isbn: "978-COMP-S2-B2", category: "COMP", branch: "COMP", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "COMP-S2-02" },
  { title: "Engg Mathematics 2", author: "Comp Faculty", isbn: "978-COMP-S2-B3", category: "COMP", branch: "COMP", semester: 2, academicYear: "FE", totalCopies: 5, availableCopies: 5, location: "COMP-S2-03" },

  // Semester 3
  { title: "Engg Mathematics 3", author: "Comp Faculty", isbn: "978-COMP-S3-B1", category: "COMP", branch: "COMP", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "COMP-S3-01" },
  { title: "Data structures", author: "Comp Faculty", isbn: "978-COMP-S3-B2", category: "COMP", branch: "COMP", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "COMP-S3-02" },
  { title: "Digital Logic and Computer Architecture", author: "Comp Faculty", isbn: "978-COMP-S3-B3", category: "COMP", branch: "COMP", semester: 3, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "COMP-S3-03" },

  // Semester 4
  { title: "Analysis of Algorithms", author: "Comp Faculty", isbn: "978-COMP-S4-B1", category: "COMP", branch: "COMP", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "COMP-S4-01" },
  { title: "Microprocessor", author: "Comp Faculty", isbn: "978-COMP-S4-B2", category: "COMP", branch: "COMP", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "COMP-S4-02" },
  { title: "Operating System", author: "Comp Faculty", isbn: "978-COMP-S4-B3", category: "COMP", branch: "COMP", semester: 4, academicYear: "SE", totalCopies: 5, availableCopies: 5, location: "COMP-S4-03" },

  // Semester 5
  { title: "Theoretical computer science", author: "Comp Faculty", isbn: "978-COMP-S5-B1", category: "COMP", branch: "COMP", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "COMP-S5-01" },
  { title: "Data warehousing and Mining", author: "Comp Faculty", isbn: "978-COMP-S5-B2", category: "COMP", branch: "COMP", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "COMP-S5-02" },
  { title: "Software Engineering", author: "Comp Faculty", isbn: "978-COMP-S5-B3", category: "COMP", branch: "COMP", semester: 5, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "COMP-S5-03" },

  // Semester 6
  { title: "Mobile computing", author: "Comp Faculty", isbn: "978-COMP-S6-B1", category: "COMP", branch: "COMP", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "COMP-S6-01" },
  { title: "Cryptography and System Security", author: "Comp Faculty", isbn: "978-COMP-S6-B2", category: "COMP", branch: "COMP", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "COMP-S6-02" },
  { title: "Artificial Intelligence", author: "Comp Faculty", isbn: "978-COMP-S6-B3", category: "COMP", branch: "COMP", semester: 6, academicYear: "TE", totalCopies: 5, availableCopies: 5, location: "COMP-S6-03" },

  // Semester 7
  { title: "Machine learning", author: "Comp Faculty", isbn: "978-COMP-S7-B1", category: "COMP", branch: "COMP", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "COMP-S7-01" },
  { title: "Natural language processing", author: "Comp Faculty", isbn: "978-COMP-S7-B2", category: "COMP", branch: "COMP", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "COMP-S7-02" },
  { title: "Cyber security and laws", author: "Comp Faculty", isbn: "978-COMP-S7-B3", category: "COMP", branch: "COMP", semester: 7, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "COMP-S7-03" },

  // Semester 8
  { title: "Social media analytics", author: "Comp Faculty", isbn: "978-COMP-S8-B1", category: "COMP", branch: "COMP", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "COMP-S8-01" },
  { title: "Distributed computing", author: "Comp Faculty", isbn: "978-COMP-S8-B2", category: "COMP", branch: "COMP", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "COMP-S8-02" },
  { title: "Digital forensics", author: "Comp Faculty", isbn: "978-COMP-S8-B3", category: "COMP", branch: "COMP", semester: 8, academicYear: "BE", totalCopies: 5, availableCopies: 5, location: "COMP-S8-03" },
];

async function seedBooks() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Drop the problematic bookId index if it exists
    try {
      await mongoose.connection.collection("books").dropIndex("bookId_1");
      console.log("Dropped bookId index");
    } catch (e) {
      // Index might not exist, continue
    }

    // Clear existing books
    await mongoose.connection.collection("books").deleteMany({});
    console.log("Cleared existing books");

    // Insert new books
    const result = await mongoose.connection.collection("books").insertMany(books);
    console.log(`Successfully seeded ${result.insertedCount} books`);

    // Create indexes for better query performance
    await mongoose.connection.collection("books").createIndex({ branch: 1, semester: 1 });
    await mongoose.connection.collection("books").createIndex({ category: 1 });
    await mongoose.connection.collection("books").createIndex({ title: "text", author: "text" });
    console.log("Created indexes");

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  } catch (error) {
    console.error("Error seeding books:", error);
    process.exit(1);
  }
}

seedBooks();
