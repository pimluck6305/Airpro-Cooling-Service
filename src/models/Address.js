import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      default: '',
      required: false,
    },
    address: {
      type: String,
      required: true,
    },
    district: String,
    province: String,
    postalCode: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Delete the old model if it exists to force recreation
if (mongoose.models.Address) {
  delete mongoose.models.Address;
}

export default mongoose.model('Address', addressSchema);
