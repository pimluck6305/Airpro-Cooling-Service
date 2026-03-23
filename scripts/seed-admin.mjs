import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = 'mongodb+srv://e-commerceDB:e-commerce1234%40@e-commerce.pbscbr0.mongodb.net/aircon-shop?retryWrites=true&w=majority&appName=e-commerce&tls=true';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: String,
  role: { type: String, default: 'user' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const email = 'admin@example.com';
  const existing = await User.findOne({ email });

  if (existing) {
    console.log('Admin user already exists, updating role to admin...');
    existing.role = 'admin';
    await existing.save();
  } else {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      name: 'Admin',
      email,
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    });
    console.log('Admin user created');
  }

  console.log('Email: admin@example.com');
  console.log('Password: admin123');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
