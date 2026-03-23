import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";
import Invoice from "@/models/Invoice";
import Settings from "@/models/Settings";

// Generate invoice number
async function generateInvoiceNumber() {
  const settings = await Settings.findOne();
  if (!settings) return 'INV-1000';
  const prefix = settings.invoiceSettings?.invoicePrefix || 'INV';
  const currentNumber = (settings.invoiceSettings?.invoiceCurrentNumber || 1000) + 1;
  await Settings.updateOne({}, { $set: { 'invoiceSettings.invoiceCurrentNumber': currentNumber } });
  return `${prefix}-${currentNumber}`;
}

export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const order = await Order.findById(id).populate('userId').populate('items.productId');
    
    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error('GET Order Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const { status, paymentStatus, notes, shippingAddress, couponCode, cancelReason } = body;

    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (notes) updateData.notes = notes;
    if (shippingAddress) updateData.shippingAddress = shippingAddress;
    if (couponCode !== undefined) updateData.couponCode = couponCode;
    if (cancelReason) updateData.cancelReason = cancelReason;

    const order = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('userId').populate('items.productId');

    // Auto-create invoice when admin confirms order (status → confirmed)
    if (status === 'confirmed') {
      try {
        const existingInvoice = await Invoice.findOne({ orderId: id });
        if (!existingInvoice) {
          const invoiceReq = order.invoiceRequest || {};
          if (invoiceReq.issueInvoice || invoiceReq.issueReceipt) {
            const settings = await Settings.findOne();
            const invoiceNumber = await generateInvoiceNumber();
            const subtotal = order.totalAmount;
            const taxRate = settings?.invoiceSettings?.taxRate || 0;
            const taxAmount = (subtotal * taxRate) / 100;
            const totalAmount = subtotal + taxAmount;

            const invoice = new Invoice({
              orderId: order._id,
              invoiceNumber,
              userId: order.userId?._id || order.userId,
              customerName: invoiceReq.customerName || order.shippingAddress?.name || 'ลูกค้า',
              customerEmail: invoiceReq.customerEmail || order.shippingAddress?.email || '',
              customerPhone: invoiceReq.customerPhone || order.shippingAddress?.phone || '',
              customerAddress: invoiceReq.customerAddress || order.shippingAddress?.address || '',
              customerTaxId: invoiceReq.customerTaxId || '',
              documentType: invoiceReq.issueInvoice ? 'invoice' : 'receipt',
              items: order.items.map(item => ({
                productId: item.productId?._id || item.productId,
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
              status: 'issued',
            });
            await invoice.save();
          }
        }
      } catch (invoiceError) {
        console.error('Auto-create invoice error:', invoiceError);
      }
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error('PUT Order Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    await Order.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Order deleted' });
  } catch (error) {
    console.error('DELETE Order Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
