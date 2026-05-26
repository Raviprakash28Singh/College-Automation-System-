import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const verifyStudents = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected Successfully\n");

    const db = mongoose.connection.db;
    
    console.log("=" .repeat(60));
    console.log("👨‍🎓 STUDENT VERIFICATION - RAVI AND JOJO");
    console.log("=" .repeat(60));
    
    // Check Ravi in users collection
    console.log("\n🔍 Checking Ravi in users collection...");
    const raviUser = await db.collection("users").findOne({ loginId: "ravi" });
    if (raviUser) {
      console.log("✅ Found Ravi in users collection:");
      console.log(`   Login ID: ${raviUser.loginId}`);
      console.log(`   Password: ${raviUser.password}`);
      console.log(`   Name: ${raviUser.name}`);
      console.log(`   Role: ${raviUser.role}`);
      console.log(`   Student ID: ${raviUser.studentId}`);
    } else {
      console.log("❌ Ravi not found in users collection");
    }
    
    // Check Jojo in users collection
    console.log("\n🔍 Checking Jojo in users collection...");
    const jojoUser = await db.collection("users").findOne({ loginId: "jojo" });
    if (jojoUser) {
      console.log("✅ Found Jojo in users collection:");
      console.log(`   Login ID: ${jojoUser.loginId}`);
      console.log(`   Password: ${jojoUser.password}`);
      console.log(`   Name: ${jojoUser.name}`);
      console.log(`   Role: ${jojoUser.role}`);
      console.log(`   Student ID: ${jojoUser.studentId}`);
    } else {
      console.log("❌ Jojo not found in users collection");
    }
    
    // Check Ravi in students collection
    console.log("\n🔍 Checking Ravi in students collection...");
    const raviStudent = await db.collection("students").findOne({ studentId: "S001" });
    if (raviStudent) {
      console.log("✅ Found Ravi in students collection:");
      console.log(`   Student ID: ${raviStudent.studentId}`);
      console.log(`   Name: ${raviStudent.name}`);
      console.log(`   Login ID: ${raviStudent.id}`);
      console.log(`   Password: ${raviStudent.password}`);
      console.log(`   Class: ${raviStudent.class}`);
      console.log(`   Branch: ${raviStudent.branch}`);
    } else {
      console.log("❌ Ravi not found in students collection");
    }
    
    // Check Jojo in students collection
    console.log("\n🔍 Checking Jojo in students collection...");
    const jojoStudent = await db.collection("students").findOne({ studentId: "S002" });
    if (jojoStudent) {
      console.log("✅ Found Jojo in students collection:");
      console.log(`   Student ID: ${jojoStudent.studentId}`);
      console.log(`   Name: ${jojoStudent.name}`);
      console.log(`   Login ID: ${jojoStudent.id}`);
      console.log(`   Password: ${jojoStudent.password}`);
      console.log(`   Class: ${jojoStudent.class}`);
      console.log(`   Branch: ${jojoStudent.branch}`);
    } else {
      console.log("❌ Jojo not found in students collection");
    }
    
    // Test login for Ravi
    console.log("\n🔐 Testing login for Ravi...");
    const raviLogin = await db.collection("users").findOne({ 
      loginId: "ravi",
      password: "2882",
      role: "student"
    });
    if (raviLogin) {
      console.log("✅ Ravi login successful!");
      console.log(`   Name: ${raviLogin.name}`);
    } else {
      console.log("❌ Ravi login failed!");
    }
    
    // Test login for Jojo
    console.log("\n🔐 Testing login for Jojo...");
    const jojoLogin = await db.collection("users").findOne({ 
      loginId: "jojo",
      password: "2882",
      role: "student"
    });
    if (jojoLogin) {
      console.log("✅ Jojo login successful!");
      console.log(`   Name: ${jojoLogin.name}`);
    } else {
      console.log("❌ Jojo login failed!");
    }
    
    console.log("\n" + "=" .repeat(60));
    console.log("✅ STUDENT VERIFICATION COMPLETED");
    console.log("=" .repeat(60));
    
    console.log("\n🔐 Updated Login Credentials:");
    console.log("   Ravi:  loginId='ravi',  password='2882'");
    console.log("   Jojo:  loginId='jojo',  password='2882'");
    
  } catch (error) {
    console.error("❌ Error verifying students:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
    process.exit(0);
  }
};

verifyStudents();
