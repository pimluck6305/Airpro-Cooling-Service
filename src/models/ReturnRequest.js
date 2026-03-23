import mongoose from 'mongoose';

const returnRequestSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    returnNumber: {
      type: String,
      unique: true,
      required: true,
    },
    
    // Return Items
    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        name: String,
        quantity: Number,
        price: Number,
        reason: String,
      },
    ],
    
    // Return Details
    reason: {
      type: String,
      enum: ['defective', 'damaged', 'wrong_item', 'not_as_described', 'other'],
      required: true,
    },
    reasonDescription: String,
    images: [String], // URLs of product images
    
    // Refund Info
    refundAmount: Number,
    refundMethod: {
      type: String,
      enum: ['original_payment', 'bank_transfer', 'credit'],
      default: 'original_payment',
    },
    bankAccountName: String,
    bankAccountNumber: String,
    bankName: String,
    
    // Status
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'shipped', 'received', 'refunded', 'cancelled'],
      default: 'pending',
    },
    
    // Timeline
    requestDate: {
      type: Date,
      default: Date.now,
    },
    claimDeadline: Date, // 7 days from order date
    approvedDate: Date,
    rejectedDate: Date,
    rejectionReason: String,
    shippedDate: Date,
    receivedDate: Date,
    refundedDate: Date,
    
    // Admin Notes
    adminNotes: String,
    
    // Tracking
    returnTrackingNumber: String,
    refundTransactionId: String,
  },
  { timestamps: true }
);

export default mongoose.models.ReturnRequest || mongoose.model('ReturnRequest', returnRequestSchema);
