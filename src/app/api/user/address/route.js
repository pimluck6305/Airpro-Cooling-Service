import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Address from "@/models/Address";

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");

        if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

        await connectDB();

        const user = await User.findById(userId);
        if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

        const addresses = await Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 });

        return NextResponse.json({ 
            addresses: addresses.map(addr => ({
                id: addr._id.toString(),
                label: addr.name,
                details: addr.address,
                phone: addr.phone,
                district: addr.district,
                province: addr.province,
                postalCode: addr.postalCode,
                is_default: addr.isDefault ? 1 : 0
            })),
            phone: user.phone || ""
        });

    } catch (error) {
        console.error("Address API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const { userId, label, details } = await req.json();

        if (!userId || !details) return NextResponse.json({ error: "Missing data" }, { status: 400 });

        await connectDB();

        const existingAddresses = await Address.countDocuments({ userId });
        const isDefault = existingAddresses === 0;

        const address = new Address({
            userId,
            name: label || 'ที่อยู่จัดส่ง',
            address: details,
            phone: '',
            isDefault
        });

        await address.save();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Address API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const { userId, addressId } = await req.json();
        
        await connectDB();

        await Address.updateMany({ userId }, { isDefault: false });
        await Address.findByIdAndUpdate(addressId, { isDefault: true });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Address API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        const userId = searchParams.get("userId");

        if (!id || !userId) return NextResponse.json({ error: "Missing params" }, { status: 400 });

        await connectDB();

        await Address.findByIdAndDelete(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Address API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}