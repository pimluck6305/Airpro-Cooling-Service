import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";

export async function POST(request) {
  try {
    await connectDB();

    // Array of placeholder image URLs
    const placeholderImages = [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&h=500&fit=crop",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500&h=500&fit=crop",
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&h=500&fit=crop",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
    ];

    // Find all products without images
    const products = await Product.find({ $or: [{ image: null }, { image: "" }] });

    let updated = 0;
    for (let i = 0; i < products.length; i++) {
      const imageUrl = placeholderImages[i % placeholderImages.length];
      await Product.findByIdAndUpdate(
        products[i]._id,
        { image: imageUrl },
        { new: true }
      );
      updated++;
    }

    return NextResponse.json({
      success: true,
      message: `Updated ${updated} products with placeholder images`,
      productsUpdated: updated
    });
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
