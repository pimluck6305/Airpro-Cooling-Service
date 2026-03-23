import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import ServiceBooking from "@/models/ServiceBooking";

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const booking = await ServiceBooking.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true }
    )
      .populate('userId', 'name email phone')
      .populate('serviceId', 'name price description image');

    if (!booking) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    console.error('Service Booking Update Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const booking = await ServiceBooking.findByIdAndDelete(id);

    if (!booking) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Booking deleted" });
  } catch (error) {
    console.error('Service Booking Delete Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
