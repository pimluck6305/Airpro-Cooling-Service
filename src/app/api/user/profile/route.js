import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Address from "@/models/Address";

export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

        if (!userId) return NextResponse.json({ error: "Missing User ID" }, { status: 400 });

        await connectDB();

        const user = await User.findById(userId).select("-password");
        if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

        console.log('Profile GET - invoiceProfile:', JSON.stringify(user.invoiceProfile));

        const addresses = await Address.find({ userId }).sort({ createdAt: -1 });

        return NextResponse.json({ 
            user: user.toObject(), 
            addresses: addresses.map(addr => ({
                id: addr._id.toString(),
                label: addr.name,
                details: addr.address,
                phone: addr.phone,
                district: addr.district,
                province: addr.province,
                postalCode: addr.postalCode,
                is_default: addr.isDefault ? 1 : 0
            }))
        });

    } catch (error) {
        console.error("Profile API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        const body = await req.json();
        const { userId, name, email, phone, invoiceProfile } = body;

        if (!userId) return NextResponse.json({ error: "Missing User ID" }, { status: 400 });

        await connectDB();

        const updateFields = {};
        if (name !== undefined) updateFields.name = name;
        if (email !== undefined) updateFields.email = email;
        if (phone !== undefined) updateFields.phone = phone;
        if (invoiceProfile !== undefined) updateFields.invoiceProfile = invoiceProfile;

        const result = await User.updateOne(
            { _id: userId },
            { $set: updateFields }
        );

        console.log('Profile PUT - updateResult:', JSON.stringify(result));

        const user = await User.findById(userId).select("-password");

        console.log('Profile PUT - after reload invoiceProfile:', JSON.stringify(user?.invoiceProfile));

        return NextResponse.json({ success: true, message: "อัปเดตข้อมูลสำเร็จ", user: user.toObject() });

    } catch (error) {
        console.error("Profile API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}