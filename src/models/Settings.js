import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'Airpro',
    },
    storeDescription: String,
    storePhone: String,
    storeEmail: String,
    storeAddress: String,
    googleMapUrl: String,
    currency: {
      type: String,
      default: 'THB',
    },
    taxRate: {
      type: Number,
      default: 0,
    },
    // Shipping Settings
    shippingMethods: [
      {
        name: String,
        description: String,
        basePrice: Number,
        estimatedDays: String,
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],
    // Service Settings
    services: [
      {
        name: String,
        description: String,
        price: Number,
        estimatedTime: String,
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],
    // Social Media
    facebookUrl: String,
    lineId: String,
    instagramUrl: String,
    // Payment Methods
    paymentMethods: [
      {
        name: String,
        description: String,
        icon: String,
        paymentType: {
          type: String,
          enum: ['manual', 'qr', 'api'],
          default: 'manual',
        },
        isActive: {
          type: Boolean,
          default: true,
        },
        // For Manual Transfer
        bankName: String,
        bankAccountName: String,
        bankAccountNumber: String,
        bankBranch: String,
        bankAccountType: String, // savings, current, other
        // For QR PromptPay
        promptpayPhone: String,
        promptpayName: String,
        qrCodeUrl: String,
        // For API Gateway
        gatewayName: String, // stripe, omise, 2c2p, paypal, other
        environment: {
          type: String,
          enum: ['sandbox', 'production'],
          default: 'sandbox',
        },
        publicKey: String,
        secretKey: String,
        webhookUrl: String,
        // General
        contactPhone: String,
        contactEmail: String,
        notes: String,
      },
    ],
    // Invoice Settings
    invoiceSettings: {
      storeName: String,
      storeAddress: String,
      storePhone: String,
      storeEmail: String,
      storeTaxId: String,
      logoUrl: String,
      invoicePrefix: {
        type: String,
        default: 'INV',
      },
      invoiceStartNumber: {
        type: Number,
        default: 1000,
      },
      invoiceCurrentNumber: {
        type: Number,
        default: 1000,
      },
      bankName: String,
      bankAccountName: String,
      bankAccountNumber: String,
      bankBranch: String,
      paymentTerms: String,
      notes: String,
      // Receipt settings
      receiptPrefix: {
        type: String,
        default: 'REC',
      },
      receiptCurrentNumber: {
        type: Number,
        default: 1000,
      },
      receiptFooterNote: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
