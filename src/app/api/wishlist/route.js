import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Wishlist from "@/models/Wishlist";

export async function POST(req) {
  try {
    await connectDB();
    const { userId, productId } = await req.json();

    if (!userId || !productId) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = new Wishlist({ userId, products: [] });
    }

    const index = wishlist.products.indexOf(productId);

    if (index > -1) {
      wishlist.products.splice(index, 1);
      await wishlist.save();
      return NextResponse.json({ liked: false });
    } else {
      wishlist.products.push(productId);
      await wishlist.save();
      return NextResponse.json({ liked: true });
    }

  } catch (error) {
    console.error("Wishlist POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const productId = searchParams.get("productId");

    if (!userId) {
      return NextResponse.json({ error: "ต้องระบุ User ID" }, { status: 400 });
    }

    if (productId) {
      const wishlist = await Wishlist.findOne({ userId });
      const liked = wishlist && wishlist.products.includes(productId);
      return NextResponse.json({ liked });
    }

    const wishlist = await Wishlist.findOne({ userId }).populate('products');

    if (!wishlist) {
      return NextResponse.json([]);
    }

    const formattedData = wishlist.products.map(product => ({
      wishlistId: wishlist._id.toString(),
      id: product._id.toString(),
      name: product.name,
      price: product.price,
      image: product.image,
      inStock: product.stock > 0
    }));

    return NextResponse.json(formattedData);

  } catch (error) {
    console.error("Wishlist GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    await Wishlist.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Wishlist DELETE Error:", error);
    return NextResponse.json({ error: "ลบข้อมูลไม่สำเร็จ" }, { status: 500 });
  }
}