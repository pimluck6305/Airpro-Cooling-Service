import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Settings from "@/models/Settings";

export async function GET(request) {
  try {
    await connectDB();
    
    let settings = await Settings.findOne();
    
    // If no settings exist, create default ones
    if (!settings) {
      settings = new Settings({
        storeName: 'Airpro',
        storeDescription: 'ร้านขายเครื่องปรับอากาศและบริการล้าง/ซ่อม',
        storePhone: '02-XXX-XXXX',
        storeEmail: 'info@airpro.com',
        storeAddress: 'กรุงเทพมหานคร',
        currency: 'THB',
        taxRate: 0,
        shippingMethods: [
          {
            name: 'ส่งธรรมชาติ',
            description: 'ส่งตามปกติ 3-5 วัน',
            basePrice: 50,
            estimatedDays: '3-5 วัน',
            isActive: true,
          },
          {
            name: 'ส่งด่วน',
            description: 'ส่งภายใน 1-2 วัน',
            basePrice: 150,
            estimatedDays: '1-2 วัน',
            isActive: true,
          },
        ],
        services: [
          {
            name: 'ล้างเครื่องปรับอากาศ',
            description: 'ล้างเครื่องปรับอากาศให้สะอาด',
            price: 500,
            estimatedTime: '1-2 ชั่วโมง',
            isActive: true,
          },
          {
            name: 'ซ่อมเครื่องปรับอากาศ',
            description: 'ซ่อมเครื่องปรับอากาศที่เสีย',
            price: 1000,
            estimatedTime: '2-3 ชั่วโมง',
            isActive: true,
          },
        ],
        paymentMethods: [
          {
            name: 'ธนาคาร',
            description: 'โอนเงินผ่านธนาคาร',
            icon: 'bank',
            isActive: true,
          },
          {
            name: 'PromptPay',
            description: 'ชำระเงินผ่าน PromptPay',
            icon: 'promptpay',
            isActive: true,
          },
        ],
      });
      await settings.save();
    }
    
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('GET Settings Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const body = await request.json();
    
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = new Settings(body);
    } else {
      Object.assign(settings, body);
    }
    
    await settings.save();
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error('PUT Settings Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
