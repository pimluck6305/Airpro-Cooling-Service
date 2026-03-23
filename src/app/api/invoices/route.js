import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Invoice from "@/models/Invoice";
import Order from "@/models/Order";
import Settings from "@/models/Settings";

// Generate invoice number
async function generateInvoiceNumber() {
  const settings = await Settings.findOne();
  if (!settings) {
    return 'INV-1000';
  }

  const prefix = settings.invoiceSettings?.invoicePrefix || 'INV';
  const currentNumber = (settings.invoiceSettings?.invoiceCurrentNumber || 1000) + 1;
  
  // Update the current number
  await Settings.updateOne(
    {},
    { $set: { 'invoiceSettings.invoiceCurrentNumber': currentNumber } }
  );

  return `${prefix}-${currentNumber}`;
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const invoiceId = searchParams.get("invoiceId");
    const orderId = searchParams.get("orderId");
    const userId = searchParams.get("userId");

    if (invoiceId) {
      const invoice = await Invoice.findById(invoiceId);
      return NextResponse.json({ success: true, data: invoice });
    }

    if (orderId) {
      const all = searchParams.get("all");
      if (all === 'true') {
        const invoices = await Invoice.find({ orderId });
        return NextResponse.json({ success: true, data: invoices });
      }
      const invoice = await Invoice.findOne({ orderId });
      return NextResponse.json({ success: true, data: invoice });
    }

    if (userId) {
      const invoices = await Invoice.find({ userId }).sort({ createdAt: -1 });
      return NextResponse.json({ success: true, data: invoices });
    }

    const invoices = await Invoice.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: invoices });
  } catch (error) {
    console.error('GET Invoices Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { orderId, userId, customerName, customerEmail, customerPhone, customerAddress, customerTaxId, issueInvoice } = body;

    // If not issuing invoice, return null
    if (!issueInvoice) {
      return NextResponse.json({ success: true, data: null });
    }

    // Get order details
    const order = await Order.findById(orderId).populate('items.productId');
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    // Get settings for invoice header
    const settings = await Settings.findOne();

    // Generate invoice number
    const invoiceNumber = await generateInvoiceNumber();

    // Calculate tax
    const subtotal = order.totalAmount;
    const taxRate = settings?.invoiceSettings?.taxRate || 0;
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    // Use data from request body first, then invoiceRequest from order, then shippingAddress as fallback
    const invoiceReq = order.invoiceRequest || {};
    const finalCustomerName = customerName || invoiceReq.customerName || order.shippingAddress?.name || 'ลูกค้า';
    const finalCustomerEmail = customerEmail || invoiceReq.customerEmail || order.shippingAddress?.email || '';
    const finalCustomerPhone = customerPhone || invoiceReq.customerPhone || order.shippingAddress?.phone || '';
    const finalCustomerAddress = customerAddress || invoiceReq.customerAddress || order.shippingAddress?.address || '';
    const finalCustomerTaxId = customerTaxId || invoiceReq.customerTaxId || '';

    // Create invoice
    const invoice = new Invoice({
      orderId,
      invoiceNumber,
      userId: userId || order.userId,
      customerName: finalCustomerName,
      customerEmail: finalCustomerEmail,
      customerPhone: finalCustomerPhone,
      customerAddress: finalCustomerAddress,
      customerTaxId: finalCustomerTaxId,
      documentType: body.documentType || 'invoice',
      items: order.items.map(item => ({
        productId: item.productId?._id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        discount: item.discount || 0,
        total: item.price * item.quantity - (item.discount || 0),
      })),
      subtotal,
      taxRate,
      taxAmount,
      totalAmount,
      invoiceHeader: {
        storeName: settings?.invoiceSettings?.storeName || settings?.storeName || 'Airpro',
        storeAddress: settings?.invoiceSettings?.storeAddress || settings?.storeAddress || '',
        storePhone: settings?.invoiceSettings?.storePhone || settings?.storePhone || '',
        storeEmail: settings?.invoiceSettings?.storeEmail || settings?.storeEmail || '',
        storeTaxId: settings?.invoiceSettings?.storeTaxId || '',
        logoUrl: settings?.invoiceSettings?.logoUrl || '',
      },
    });

    await invoice.save();
    return NextResponse.json({ success: true, data: invoice }, { status: 201 });
  } catch (error) {
    console.error('POST Invoice Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { invoiceId, status } = body;

    const invoice = await Invoice.findByIdAndUpdate(
      invoiceId,
      { status },
      { new: true }
    );

    return NextResponse.json({ success: true, data: invoice });
  } catch (error) {
    console.error('PUT Invoice Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
