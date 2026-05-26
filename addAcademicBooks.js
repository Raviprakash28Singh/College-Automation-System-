import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const addAcademicBooks = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected Successfully\n");

    const db = mongoose.connection.db;

    // Check existing books count
    const existingCount = await db.collection("books").countDocuments({ category: "Academic" });
    if (existingCount > 0) {
      console.log(`ℹ️  Found ${existingCount} existing academic books.`);
      console.log("   Choose an option:");
      console.log("   1 - Add only new books (skip duplicates by title+branch+semester)");
      console.log("   2 - Clear all academic books and re-add");
      console.log("   3 - Cancel");
      console.log("");
      // For non-interactive, we'll use option 1 (skip duplicates)
      console.log("   Using option 1 (skip duplicates) by default...\n");
    }

    // Academic books data organized by branch with proper author info
    const academicBooksData = {
      AIDS: {
        FE: {
          semester1: [
            { title: "Physics-1", author: "Halliday, Resnick & Walker" },
            { title: "Chemistry-1", author: "Atkins & Paula" },
            { title: "Maths-1", author: "K. A. Stroud" }
          ],
          semester2: [
            { title: "Physics-2", author: "Halliday, Resnick & Walker" },
            { title: "Chemistry-2", author: "Atkins & Paula" },
            { title: "Maths-2", author: "K. A. Stroud" }
          ]
        },
        SE: {
          semester3: [
            { title: "Maths-3", author: "K. A. Stroud" },
            { title: "DSGT", author: "Narasimha Karumanchi" },
            { title: "DS", author: "Schaum's Outlines" }
          ],
          semester4: [
            { title: "Maths-4", author: "K. A. Stroud" },
            { title: "AOA", author: "Steven Skiena" },
            { title: "DBMS", author: "Silberschatz, Korth & Sudarshan" }
          ]
        },
        TE: {
          semester5: [
            { title: "AI", author: "Stuart Russell & Peter Norvig" },
            { title: "WC", author: "Randy Connolly" },
            { title: "CN", author: "Andrew Tanenbaum" }
          ],
          semester6: [
            { title: "ML", author: "Tom M. Mitchell" },
            { title: "DAV", author: "Wes McKinney" },
            { title: "CSS", author: "Cormen et al." }
          ]
        },
        BE: {
          semester7: [
            { title: "DL", author: "Ian Goodfellow, Yoshua Bengio" },
            { title: "BDA", author: "Mike Frampton" },
            { title: "NNFS", author: "Michael Nielsen" }
          ],
          semester8: [
            { title: "AAI", author: "David Poole & Alan Mackworth" },
            { title: "SMA", author: "Padhy" },
            { title: "AIFB", author: "Richard Szeliski" }
          ]
        }
      },
      IT: {
        FE: {
          semester1: [
            { title: "Engg Physics 1", author: "Halliday, Resnick & Walker" },
            { title: "Engg Chemistry 1", author: "Atkins & Paula" },
            { title: "Engg Mathematics 1", author: "K. A. Stroud" }
          ],
          semester2: [
            { title: "Engg Physics 2", author: "Halliday, Resnick & Walker" },
            { title: "Engg Chemistry 2", author: "Atkins & Paula" },
            { title: "Engg Mathematics 2", author: "K. A. Stroud" }
          ]
        },
        SE: {
          semester3: [
            { title: "Engg Mathematics 3", author: "K. A. Stroud" },
            { title: "Database Management system", author: "Silberschatz, Korth & Sudarshan" },
            { title: "Data structures and analysis", author: "Mark Allen Weiss" }
          ],
          semester4: [
            { title: "Engg Mathematics 4", author: "K. A. Stroud" },
            { title: "Operating system", author: "Abraham Silberschatz" },
            { title: "Automata theory", author: "Hopcroft, Motwani & Ullman" }
          ]
        },
        TE: {
          semester5: [
            { title: "Internet Programming", author: "Paul Deitel" },
            { title: "Computer Network Security", author: "William Stallings" },
            { title: "Software Engineering", author: "Ian Sommerville" }
          ],
          semester6: [
            { title: "Wireless Technology", author: "William Stallings" },
            { title: "AI & DS 1", author: "Stuart Russell & Peter Norvig" },
            { title: "Ethical Hacking and forensics", author: "Michael Gregg" }
          ]
        },
        BE: {
          semester7: [
            { title: "AI & DS 2", author: "Stuart Russell & Peter Norvig" },
            { title: "Internet of everything", author: "Cisco Press" },
            { title: "Cyber Security and Laws", author: "Nelson Phillips" }
          ],
          semester8: [
            { title: "BigData analysis", author: "Thomas Erl" },
            { title: "Cloud Computing", author: "Anthony Velte" },
            { title: "Project management", author: " Kathy Schwalbe" }
          ]
        }
      },
      COMP: {
        FE: {
          semester1: [
            { title: "Engg Physics 1", author: "Halliday, Resnick & Walker" },
            { title: "Engg Chemistry 1", author: "Atkins & Paula" },
            { title: "Engg Mathematics 1", author: "K. A. Stroud" }
          ],
          semester2: [
            { title: "Engg Physics 2", author: "Halliday, Resnick & Walker" },
            { title: "Engg Chemistry 2", author: "Atkins & Paula" },
            { title: "Engg Mathematics 2", author: "K. A. Stroud" }
          ]
        },
        SE: {
          semester3: [
            { title: "Engg Mathematics 3", author: "K. A. Stroud" },
            { title: "Data structures", author: "Mark Allen Weiss" },
            { title: "Digital Logic and Computer Architecture", author: "M. Morris Mano" }
          ],
          semester4: [
            { title: "Analysis of Algorithms", author: "Steven Skiena" },
            { title: "Microprocessor", author: "Douglas V. Hall" },
            { title: "Operating System", author: "Abraham Silberschatz" }
          ]
        },
        TE: {
          semester5: [
            { title: "Theoretical computer science", author: "J. Glenn Brookshear" },
            { title: "Data warehousing and Mining", author: "Jiawei Han" },
            { title: "Software Engineering", author: "Ian Sommerville" }
          ],
          semester6: [
            { title: "Mobile computing", author: "Raj Kamal" },
            { title: "Cryptography and System Security", author: "William Stallings" },
            { title: "Artificial Intelligence", author: "Elaine Rich" }
          ]
        },
        BE: {
          semester7: [
            { title: "Machine learning", author: "Tom M. Mitchell" },
            { title: "Natural language processing", author: "Christopher D. Manning" },
            { title: "Cyber security and laws", author: "Nelson Phillips" }
          ],
          semester8: [
            { title: "Social media analytics", author: "Marianne F. N. L. Rasmussen" },
            { title: "Distributed computing", author: "M. Tamer Özsu" },
            { title: "Digital forensics", author: "John Vacca" }
          ]
        }
      }
    };

    const branches = ["AIDS", "IT", "COMP"];
    const academicYears = { "FE": [1, 2], "SE": [3, 4], "TE": [5, 6], "BE": [7, 8] };

    let addedCount = 0;
    let skippedCount = 0;

    for (const branch of branches) {
      console.log(`\n📚 Processing branch: ${branch}`);

      for (const year of Object.keys(academicYears)) {
        const semesters = academicYears[year];
        for (const sem of semesters) {
          const semesterKey = `semester${sem}`;
          const booksList = academicBooksData[branch][year]?.[semesterKey];

          if (booksList) {
            console.log(`  Semester ${sem}: ${booksList.length} books`);

            for (const bookData of booksList) {
              const bookTitle = bookData.title;
              const bookAuthor = bookData.author || "To Be Added";

              // Check if book already exists
              const existing = await db.collection("books").findOne({
                title: bookTitle,
                branch: branch,
                semester: sem
              });

              if (existing) {
                console.log(`    ⏭️  Skipping "${bookTitle}" (already exists)`);
                skippedCount++;
                continue;
              }

              // Generate a unique book ID
              const bookId = `BK${branch}_Y${year[0]}S${sem}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

              const book = {
                _id: bookId,
                title: bookTitle,
                author: bookAuthor,
                isbn: `ISBN-${bookId}`,
                publisher: "College Press",
                category: "Academic",
                subcategory: branch === "AIDS" ? "Data Science & AI" : branch === "IT" ? "Information Technology" : "Computer Science",
                branch: branch,
                academicYear: year,
                semester: sem,
                totalQuantity: 5,
                available: 5,
                rack: `${branch}-${year}-SEM${sem}`,
                description: `Academic book for ${branch} ${year} Semester ${sem}`,
                addedBy: "system",
                createdAt: new Date(),
                updatedAt: new Date()
              };

              await db.collection("books").insertOne(book);
              console.log(`    ✅ Added "${bookTitle}"`);
              addedCount++;
            }
          }
        }
      }
    }

    console.log(`\n✅ Completed!`);
    console.log(`   Added: ${addedCount} new books`);
    console.log(`   Skipped: ${skippedCount} existing books`);
    console.log(`   Total books in collection: ${await db.collection("books").countDocuments({ category: "Academic" })}`);

    await mongoose.connection.close();
    console.log("\n✅ Database connection closed");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

addAcademicBooks();
