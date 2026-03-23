import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        name: String,
        quantity: Number,
        price: Number,
        originalPrice: Number,
        discount: Number,
        discountType: String,
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'pending_verification', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    paymentMethod: String,
    shippingAddress: {
      name: String,
      phone: String,
      address: String,
      district: String,
      province: String,
      postalCode: String,
    },
    couponCode: String,
    discount: {
      type: Number,
      default: 0,
    },
    notes: String,
    cancelReason: String,
    // Invoice request data from checkout
    invoiceRequest: {
      issueInvoice: { type: Boolean, default: false },
      issueReceipt: { type: Boolean, default: false },
      customerName: String,
      customerEmail: String,
      customerPhone: String,
      customerAddress: String,
      customerTaxId: String,
    },
    slipVerification: {
      verified: Boolean,
      verifiedAt: Date,
      error: String,
      checkedAt: Date,
      transRef: String,
      amount: Number,
      senderName: String,
      receiverName: String,
      referenceId: String,
      data: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
