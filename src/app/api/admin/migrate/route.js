import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request) {
  try {
    await connectDB();
    
    console.log('Starting migration...');
    
    // Update all users that don't have collectedPromotions field
    const result = await User.updateMany(
      { collectedPromotions: { $exists: false } },
      { $set: { collectedPromotions: [] } }
    );
    
    console.log(`Updated ${result.modifiedCount} users`);
    
    return NextResponse.json({
      success: true,
      message: `Migration completed. Updated ${result.modifiedCount} users`
    });
  } catch (error) {
    console.error('Migration failed:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
