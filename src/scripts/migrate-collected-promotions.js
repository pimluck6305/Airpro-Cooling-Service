import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

async function migrateCollectedPromotions() {
  try {
    await connectDB();
    
    console.log('Starting migration...');
    
    // Update all users that don't have collectedPromotions field
    const result = await User.updateMany(
      { collectedPromotions: { $exists: false } },
      { $set: { collectedPromotions: [] } }
    );
    
    console.log(`Updated ${result.modifiedCount} users`);
    console.log('Migration completed successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateCollectedPromotions();
