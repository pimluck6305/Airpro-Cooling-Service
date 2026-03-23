import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    senderName: String,
    senderEmail: String,
    subject: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'closed'],
      default: 'new',
    },
    conversationClosed: {
      type: Boolean,
      default: false,
    },
    closedBy: {
      type: String,
      enum: ['user', 'admin'],
    },
    closedAt: Date,
    replies: [
      {
        sender: {
          type: String,
          enum: ['user', 'admin'],
          required: true,
        },
        senderName: String,
        text: String,
        createdAt: Date,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Message || mongoose.model('Message', messageSchema);
