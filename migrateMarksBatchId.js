import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/college_DB";

const migrateMarksBatchId = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected");

    // Find all marks without batchId
    const marksWithoutBatchId = await mongoose.connection.collection("marks").find({
      batchId: { $exists: false }
    }).toArray();

    console.log(`Found ${marksWithoutBatchId.length} marks without batchId`);

    if (marksWithoutBatchId.length === 0) {
      console.log("No marks to migrate. All marks already have batchId.");
      await mongoose.disconnect();
      return;
    }

    // Group marks by studentId and examType to create batches
    const batches = {};
    
    marksWithoutBatchId.forEach(mark => {
      const key = `${mark.studentId}_${mark.examType}_${mark.semester || 'no_sem'}`;
      if (!batches[key]) {
        batches[key] = {
          studentId: mark.studentId,
          examType: mark.examType,
          semester: mark.semester,
          marks: []
        };
      }
      batches[key].marks.push(mark);
    });

    console.log(`Created ${Object.keys(batches).length} batches`);

    // Assign batchId to each batch
    let updatedCount = 0;
    for (const [key, batch] of Object.entries(batches)) {
      const batchId = `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Update all marks in this batch
      const markIds = batch.marks.map(m => m._id);
      
      await mongoose.connection.collection("marks").updateMany(
        { _id: { $in: markIds } },
        { 
          $set: { 
            batchId: batchId,
            published: false,
            createdAt: new Date()
          } 
        }
      );
      
      updatedCount += markIds.length;
      console.log(`Updated batch ${key} with ${markIds.length} marks (batchId: ${batchId})`);
    }

    console.log(`\n✅ Migration completed! Updated ${updatedCount} marks with batchId.`);

    // Verify the migration
    const remainingWithoutBatchId = await mongoose.connection.collection("marks").countDocuments({
      batchId: { $exists: false }
    });

    console.log(`\nVerification: ${remainingWithoutBatchId} marks still without batchId`);

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");

  } catch (error) {
    console.error("Migration error:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

migrateMarksBatchId();
