import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import ServiceBooking from "@/models/ServiceBooking";
import Product from "@/models/Product";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    await connectDB();
    
    let query = {};
    if (userId) {
      query.userId = userId;
    }
    
    const bookings = await ServiceBooking.find(query)
      .populate('userId', 'name email phone')
      .populate('serviceId', 'name price description image')
      .sort({ bookingDate: -1 });
    
    return NextResponse.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Service Bookings API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const service = await Product.findById(body.serviceId);
    if (!service) {
      return NextResponse.json({ success: false, error: "Service not found" }, { status: 404 });
    }

    const booking = new ServiceBooking({
      userId: body.userId,
      serviceId: body.serviceId,
      serviceName: service.name,
      servicePrice: service.price,
      bookingDate: new Date(body.bookingDate),
      bookingTime: body.bookingTime,
      notes: body.notes || '',
      status: 'pending',
    });

    await booking.save();
    
    // Populate the booking data before returning
    await booking.populate('userId', 'name email phone');
    await booking.populate('serviceId', 'name price description image');
    
    return NextResponse.json({ success: true, data: booking }, { status: 201 });
  } catch (error) {
    console.error('Service Bookings API Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
