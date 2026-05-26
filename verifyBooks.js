import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const verifyBooks = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected\n");

    const db = mongoose.connection.db;

    // Get all academic books
    const academicBooks = await db.collection("books")
      .find({ category: "Academic" })
      .sort({ branch: 1, academicYear: 1, semester: 1 })
      .toArray();

    console.log(`📊 Total Academic Books: ${academicBooks.length}\n`);
    console.log("Branch | Year | Sem | Title");
    console.log("------|------|-----|------");

    let currentBranch = "";
    for (const book of academicBooks) {
      if (book.branch !== currentBranch) {
        console.log(`\n=== ${book.branch} ===`);
        currentBranch = book.branch;
      }
      console.log(`${book.branch.padEnd(6)} | ${(book.academicYear || "").padEnd(4)} | ${(book.semester || "").toString().padEnd(3)} | ${book.title} (${book.author})`);
    }

    // Count by branch
    console.log("\n\n📈 Branch-wise summary:");
    const branches = ["AIDS", "IT", "COMP"];
    for (const b of branches) {
      const count = academicBooks.filter(book => book.branch === b).length;
      console.log(`  ${b}: ${count} books`);
    }

    await mongoose.connection.close();
    console.log("\n✅ Done");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

verifyBooks();
