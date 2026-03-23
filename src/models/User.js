import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: String,
    avatar: String,
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    addresses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Address',
      },
    ],
    coupons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon',
      },
    ],
    collectedPromotions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Promotion',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    // ข้อมูลสำหรับออกใบกำกับภาษี/ใบเสร็จ
    invoiceProfile: {
      companyName: String,
      taxId: String,
      address: String,
      phone: String,
      email: String,
    },
  },
  { timestamps: true }
);

// ลบ cached model เพื่อให้ schema อัปเดตมีผลเสมอ
delete mongoose.models.User;
delete mongoose.modelSchemas?.User;

export default mongoose.model('User', userSchema);
