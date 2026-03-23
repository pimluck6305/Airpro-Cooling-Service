import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    invoiceNumber: {
      type: String,
      unique: true,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Customer Info
    customerName: String,
    customerEmail: String,
    customerPhone: String,
    customerAddress: String,
    customerTaxId: String,
    
    // Invoice Details
    items: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        name: String,
        quantity: Number,
        price: Number,
        discount: Number,
        total: Number,
      },
    ],
    
    subtotal: Number,
    taxRate: Number,
    taxAmount: Number,
    totalAmount: Number,
    
    // Invoice Settings
    invoiceDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: Date,
    notes: String,
    
    // Status
    status: {
      type: String,
      enum: ['draft', 'issued', 'paid', 'cancelled'],
      default: 'issued',
    },

    // Document type
    documentType: {
      type: String,
      enum: ['invoice', 'receipt'],
      default: 'invoice',
    },
    
    // Invoice Header Settings (from admin settings)
    invoiceHeader: {
      storeName: String,
      storeAddress: String,
      storePhone: String,
      storeEmail: String,
      storeTaxId: String,
      logoUrl: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
