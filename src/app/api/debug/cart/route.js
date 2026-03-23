import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import Cart from "@/models/Cart";

export async function POST(req) {
  try {
    await connectDB();
    const { userId, productId } = await req.json();

    console.log("=== CART DEBUG ===");
    console.log("userId:", userId);
    console.log("productId:", productId);

    // Check if product exists
    const product = await Product.findById(productId);
    console.log("Product found:", !!product);
    if (product) {
      console.log("Product details:", {
        name: product.name,
        stock: product.stock,
        price: product.price,
        _id: product._id.toString()
      });
    }

    // Check if cart exists
    const cart = await Cart.findOne({ userId });
    console.log("Cart found:", !!cart);
    if (cart) {
      console.log("Cart items count:", cart.items.length);
    }

    return NextResponse.json({
      productExists: !!product,
      product: product ? {
        name: product.name,
        stock: product.stock,
        price: product.price,
        _id: product._id.toString()
      } : null,
      cartExists: !!cart,
      cartItemsCount: cart?.items.length || 0
    });
  } catch (error) {
    console.error("Debug error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
