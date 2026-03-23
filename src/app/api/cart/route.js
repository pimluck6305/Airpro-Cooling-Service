import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) return NextResponse.json([], { status: 200 }); 

    const cart = await Cart.findOne({ userId }).populate('items.productId');
    
    if (!cart) return NextResponse.json([], { status: 200 });

    const defaultImage = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&q=80';

    const items = cart.items
      .filter(item => item.productId != null)
      .map(item => {
        const product = item.productId;
        let imageUrl = product.image || defaultImage;
        
        // ถ้าเป็น local path ให้ตรวจสอบว่าไฟล์มีอยู่จริง
        if (imageUrl && imageUrl.startsWith('/uploads/')) {
          const fs = require('fs');
          const path = require('path');
          const filePath = path.join(process.cwd(), 'public', imageUrl);
          if (!fs.existsSync(filePath)) {
            imageUrl = defaultImage;
          }
        }

        return {
          id: item._id.toString(),
          quantity: item.quantity,
          product_id: product._id.toString(),
          name: product.name,
          price: product.price,
          sale_price: product.sale_price,
          image: imageUrl,
          stock: product.stock
        };
      });

    return NextResponse.json(items);

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await connectDB();
    const { cartItemId, quantity } = await req.json();
    
    if (quantity <= 0) {
      await Cart.updateOne(
        { 'items._id': cartItemId },
        { $pull: { items: { _id: cartItemId } } }
      );
    } else {
      // Check stock before updating
      const cart = await Cart.findOne({ 'items._id': cartItemId }).populate('items.productId');
      const item = cart.items.find(i => i._id.toString() === cartItemId);
      
      if (item && quantity > item.productId.stock) {
        return NextResponse.json({ error: `Stock available: ${item.productId.stock}` }, { status: 400 });
      }

      await Cart.updateOne(
        { 'items._id': cartItemId },
        { $set: { 'items.$.quantity': quantity } }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    await Cart.updateOne(
      { 'items._id': id },
      { $pull: { items: { _id: id } } }
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const { userId, productId, quantity } = await req.json();

    console.log("Add to cart request:", { userId, productId, quantity });

    if (!userId || !productId) {
      console.error("Missing userId or productId");
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    // Check product stock
    const product = await Product.findById(productId);
    if (!product) {
      console.error("Product not found:", productId);
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const addQuantity = quantity || 1;
    if (addQuantity > product.stock) {
      console.error("Insufficient stock:", { requested: addQuantity, available: product.stock });
      return NextResponse.json({ error: `Stock available: ${product.stock}` }, { status: 400 });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      console.log("Creating new cart for userId:", userId);
      cart = new Cart({ userId, items: [] });
    }

    const existingItem = cart.items.find(item => item.productId.toString() === productId);

    if (existingItem) {
      const newQuantity = existingItem.quantity + addQuantity;
      if (newQuantity > product.stock) {
        console.error("Insufficient stock for update:", { requested: newQuantity, available: product.stock });
        return NextResponse.json({ error: `Stock available: ${product.stock}` }, { status: 400 });
      }
      existingItem.quantity = newQuantity;
      console.log("Updated existing item quantity to:", newQuantity);
    } else {
      cart.items.push({ productId, quantity: addQuantity });
      console.log("Added new item to cart");
    }

    await cart.save();
    console.log("Cart saved successfully");

    return NextResponse.json({ success: true, message: "Added to cart" });

  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}