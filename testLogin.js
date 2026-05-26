import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const testLogin = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected Successfully\n");

    const db = mongoose.connection.db;
    
    console.log("=" .repeat(60));
    console.log("🔐 LOGIN FUNCTIONALITY TEST");
    console.log("=" .repeat(60));
    
    // Test cases for different roles
    const testCases = [
      { role: "admin", loginId: "admin", password: "admin123", expectedName: "System Administrator" },
      { role: "teacher", loginId: "teacher1", password: "teacher123", expectedName: "Dr. Rajesh Kumar" },
      { role: "student", loginId: "student1", password: "student123", expectedName: "Amit Patel" },
      { role: "parent", loginId: "parent1", password: "parent123", expectedName: "Mr. Suresh Patel" },
      { role: "library", loginId: "library1", password: "library123", expectedName: "Mrs. Lakshmi Devi" },
      { role: "accounts", loginId: "accounts1", password: "accounts123", expectedName: "Mr. Vikram Singh" }
    ];
    
    let passedTests = 0;
    let failedTests = 0;
    
    for (const testCase of testCases) {
      console.log(`\n🧪 Testing ${testCase.role.toUpperCase()} login...`);
      console.log(`   Login ID: ${testCase.loginId}`);
      console.log(`   Password: ${testCase.password}`);
      
      // First, check the users collection
      const userFromUsers = await db.collection("users").findOne({ 
        loginId: testCase.loginId,
        password: testCase.password,
        role: testCase.role
      });
      
      if (userFromUsers) {
        console.log(`   ✅ Found in users collection`);
        console.log(`   Name: ${userFromUsers.name}`);
        console.log(`   Role: ${userFromUsers.role}`);
        
        if (userFromUsers.name === testCase.expectedName) {
          console.log(`   ✅ Name matches expected value`);
          passedTests++;
        } else {
          console.log(`   ❌ Name mismatch: expected "${testCase.expectedName}", got "${userFromUsers.name}"`);
          failedTests++;
        }
      } else {
        // Check role-specific collection
        let collection;
        if (testCase.role === "teacher") collection = "teachers";
        else if (testCase.role === "student") collection = "students";
        else if (testCase.role === "admin") collection = "admin";
        else if (testCase.role === "parent") collection = "parents";
        else if (testCase.role === "library") collection = "librarians";
        else if (testCase.role === "accounts") collection = "accounts";
        
        const userFromCollection = await db.collection(collection).findOne({ 
          $or: [{ loginId: testCase.loginId }, { id: testCase.loginId }],
          password: testCase.password 
        });
        
        if (userFromCollection) {
          console.log(`   ✅ Found in ${collection} collection`);
          console.log(`   Name: ${userFromCollection.name}`);
          passedTests++;
        } else {
          console.log(`   ❌ User not found in any collection`);
          failedTests++;
        }
      }
    }
    
    // Test invalid credentials
    console.log(`\n🧪 Testing INVALID credentials...`);
    console.log(`   Login ID: invalid_user`);
    console.log(`   Password: wrong_password`);
    
    const invalidUser = await db.collection("users").findOne({ 
      loginId: "invalid_user",
      password: "wrong_password"
    });
    
    if (!invalidUser) {
      console.log(`   ✅ Correctly rejected invalid credentials`);
      passedTests++;
    } else {
      console.log(`   ❌ Invalid credentials were accepted`);
      failedTests++;
    }
    
    console.log("\n" + "=" .repeat(60));
    console.log("📊 TEST RESULTS");
    console.log("=" .repeat(60));
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`📊 Total: ${passedTests + failedTests}`);
    
    if (failedTests === 0) {
      console.log("\n🎉 ALL LOGIN TESTS PASSED!");
    } else {
      console.log("\n⚠️  SOME TESTS FAILED!");
    }
    
    console.log("\n" + "=" .repeat(60));
    console.log("🔐 AVAILABLE LOGIN CREDENTIALS");
    console.log("=" .repeat(60));
    console.log("   Admin:    loginId='admin',    password='admin123'");
    console.log("   Teacher:  loginId='teacher1', password='teacher123'");
    console.log("   Student:  loginId='student1', password='student123'");
    console.log("   Parent:   loginId='parent1',  password='parent123'");
    console.log("   Library:  loginId='library1', password='library123'");
    console.log("   Accounts: loginId='accounts1',password='accounts123'");
    console.log("=" .repeat(60));
    
  } catch (error) {
    console.error("❌ Error testing login:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
    process.exit(0);
  }
};

testLogin();
