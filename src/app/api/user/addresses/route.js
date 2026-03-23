import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Address from "@/models/Address";

export async function POST(req) {
    try {
        const { userId, label, details } = await req.json();

        if (!userId || !details) return NextResponse.json({ error: "Missing data" }, { status: 400 });

        await connectDB();

        const existingCount = await Address.countDocuments({ userId });
        const isDefault = existingCount === 0;

        const address = new Address({
            userId,
            name: label || 'ที่อยู่จัดส่ง',
            address: details,
            phone: '', // Explicitly set phone to empty string
            isDefault
        });

        await address.save();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Addresses API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const { userId, addressId } = await req.json();

        if (!userId || !addressId) return NextResponse.json({ error: "Missing data" }, { status: 400 });

        await connectDB();

        await Address.updateMany({ userId }, { isDefault: false });
        await Address.findByIdAndUpdate(addressId, { isDefault: true });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Addresses API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

        await connectDB();
        await Address.findByIdAndDelete(id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Addresses API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}