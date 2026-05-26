import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const verifyDatabase = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected Successfully\n");

    const db = mongoose.connection.db;
    
    // Get all collections
    const collections = await db.listCollections().toArray();
    
    console.log("=" .repeat(60));
    console.log("📊 DATABASE VERIFICATION REPORT");
    console.log("=" .repeat(60));
    console.log(`\n📁 Database: ${db.databaseName}`);
    console.log(`📦 Total Collections: ${collections.length}\n`);
    
    console.log("📋 Collections and Document Counts:");
    console.log("-".repeat(60));
    
    let totalDocuments = 0;
    const expectedCollections = [
      "users", "students", "teachers", "subjects", "timetable",
      "attendance", "marks", "academic_records", "exams",
      "notifications", "chats", "publishedTimetable", "admin",
      "parents", "librarians", "accounts"
    ];
    
    for (const collectionName of expectedCollections) {
      const count = await db.collection(collectionName).countDocuments();
      totalDocuments += count;
      const status = count > 0 ? "✅" : "❌";
      console.log(`   ${status} ${collectionName.padEnd(25)} : ${count} documents`);
    }
    
    console.log("-".repeat(60));
    console.log(`📊 Total Documents: ${totalDocuments}`);
    
    // Check for any missing collections
    const missingCollections = expectedCollections.filter(
      col => !collections.find(c => c.name === col)
    );
    
    if (missingCollections.length > 0) {
      console.log("\n⚠️  Missing Collections:");
      missingCollections.forEach(col => console.log(`   - ${col}`));
    } else {
      console.log("\n✅ All expected collections are present!");
    }
    
    // Sample data verification
    console.log("\n" + "=" .repeat(60));
    console.log("🔍 SAMPLE DATA VERIFICATION");
    console.log("=" .repeat(60));
    
    // Check admin user
    const admin = await db.collection("admin").findOne({ id: "admin" });
    if (admin) {
      console.log("\n👨‍💼 Admin User:");
      console.log(`   ID: ${admin.id}`);
      console.log(`   Name: ${admin.name}`);
      console.log(`   Password: ${admin.password}`);
    }
    
    // Check sample teacher
    const teacher = await db.collection("teachers").findOne({ teacherId: "T001" });
    if (teacher) {
      console.log("\n👨‍🏫 Sample Teacher:");
      console.log(`   ID: ${teacher.teacherId}`);
      console.log(`   Name: ${teacher.name}`);
      console.log(`   Department: ${teacher.department}`);
    }
    
    // Check sample student
    const student = await db.collection("students").findOne({ studentId: "1001" });
    if (student) {
      console.log("\n👨‍🎓 Sample Student:");
      console.log(`   ID: ${student.studentId}`);
      console.log(`   Name: ${student.name}`);
      console.log(`   Class: ${student.class}`);
      console.log(`   Branch: ${student.branch}`);
    }
    
    // Check sample user for login
    const user = await db.collection("users").findOne({ loginId: "admin" });
    if (user) {
      console.log("\n🔐 Sample Login User:");
      console.log(`   Login ID: ${user.loginId}`);
      console.log(`   Password: ${user.password}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Name: ${user.name}`);
    }
    
    console.log("\n" + "=" .repeat(60));
    console.log("✅ DATABASE VERIFICATION COMPLETED");
    console.log("=" .repeat(60));
    
    console.log("\n🔐 Available Login Credentials:");
    console.log("   Admin:    loginId='admin',    password='admin123'");
    console.log("   Teacher:  loginId='teacher1', password='teacher123'");
    console.log("   Student:  loginId='student1', password='student123'");
    console.log("   Parent:   loginId='parent1',  password='parent123'");
    console.log("   Library:  loginId='library1', password='library123'");
    console.log("   Accounts: loginId='accounts1',password='accounts123'");
    
  } catch (error) {
    console.error("❌ Error verifying database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
    process.exit(0);
  }
};

verifyDatabase();
