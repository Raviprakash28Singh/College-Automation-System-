import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const checkStudentIds = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected Successfully\n");

    const db = mongoose.connection.db;
    
    console.log("=" .repeat(60));
    console.log("🔍 CHECKING STUDENT IDS IN STUDENTS COLLECTION");
    console.log("=" .repeat(60));
    
    // Check first 10 students to see the studentId format
    console.log("\n📋 First 10 students in students collection:");
    const students = await db.collection("students").find({}).limit(10).toArray();
    students.forEach((student, index) => {
      console.log(`   ${index + 1}. Student ID: ${student.studentId}, Name: ${student.name}, Login ID: ${student.id}`);
    });
    
    // Check if Ravi and Jojo exist with any studentId
    console.log("\n🔍 Searching for Ravi by name...");
    const raviByName = await db.collection("students").findOne({ name: "Ravi" });
    if (raviByName) {
      console.log("✅ Found Ravi:");
      console.log(`   Student ID: ${raviByName.studentId}`);
      console.log(`   Name: ${raviByName.name}`);
      console.log(`   Login ID: ${raviByName.id}`);
      console.log(`   Password: ${raviByName.password}`);
    } else {
      console.log("❌ Ravi not found by name");
    }
    
    console.log("\n🔍 Searching for Jojo by name...");
    const jojoByName = await db.collection("students").findOne({ name: "Jojo" });
    if (jojoByName) {
      console.log("✅ Found Jojo:");
      console.log(`   Student ID: ${jojoByName.studentId}`);
      console.log(`   Name: ${jojoByName.name}`);
      console.log(`   Login ID: ${jojoByName.id}`);
      console.log(`   Password: ${jojoByName.password}`);
    } else {
      console.log("❌ Jojo not found by name");
    }
    
    // Check users collection for Ravi and Jojo
    console.log("\n🔍 Checking users collection for Ravi and Jojo...");
    const raviUser = await db.collection("users").findOne({ loginId: "ravi" });
    const jojoUser = await db.collection("users").findOne({ loginId: "jojo" });
    
    if (raviUser) {
      console.log("✅ Ravi in users collection:");
      console.log(`   Student ID: ${raviUser.studentId}`);
      console.log(`   Name: ${raviUser.name}`);
    }
    
    if (jojoUser) {
      console.log("✅ Jojo in users collection:");
      console.log(`   Student ID: ${jojoUser.studentId}`);
      console.log(`   Name: ${jojoUser.name}`);
    }
    
    console.log("\n" + "=" .repeat(60));
    console.log("✅ STUDENT ID CHECK COMPLETED");
    console.log("=" .repeat(60));
    
  } catch (error) {
    console.error("❌ Error checking student IDs:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
    process.exit(0);
  }
};

checkStudentIds();
