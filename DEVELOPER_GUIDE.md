# Developer Guide

## 👨‍💻 Development Workflow

### Project Structure Overview
```
src/
├── app/              # Next.js App Router (pages & API)
├── components/       # React components
├── context/          # React Context for state
├── hooks/            # Custom React hooks
├── lib/              # Utilities & helpers
├── models/           # MongoDB schemas
└── scripts/          # Utility scripts
```

---

## 🔧 Setting Up Development Environment

### 1. Install Development Tools
```bash
# Node.js (v18+)
node --version

# npm (v9+)
npm --version

# Git
git --version

# Optional: VS Code Extensions
# - ES7+ React/Redux/React-Native snippets
# - Prettier - Code formatter
# - ESLint
# - MongoDB for VS Code
# - Thunder Client (API testing)
```

### 2. Configure IDE

**VS Code Settings** (`.vscode/settings.json`):
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "eslint.validate": ["javascript", "javascriptreact"]
}
```

### 3. Git Configuration
```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

---

## 📝 Code Style & Standards

### JavaScript/React Standards
- Use ES6+ syntax
- Use functional components with hooks
- Use meaningful variable names
- Add JSDoc comments for functions

### Example Component
```javascript
/**
 * ProductCard - Displays a single product
 * @param {Object} product - Product data
 * @param {string} product._id - Product ID
 * @param {string} product.name - Product name
 * @param {number} product.price - Product price
 * @returns {JSX.Element}
 */
export default function ProductCard({ product }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleAddToCart = async () => {
    setIsLoading(true);
    try {
      // Add to cart logic
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="product-card">
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={handleAddToCart} disabled={isLoading}>
        {isLoading ? 'Adding...' : 'Add to Cart'}
      </button>
    </div>
  );
}
```

### API Route Standards
```javascript
// src/app/api/products/route.js
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { apiResponse } from '@/lib/apiResponse';

export async function GET(req) {
  try {
    await connectDB();
    const products = await Product.find();
    return apiResponse(200, 'Products fetched', products);
  } catch (error) {
    return apiResponse(500, 'Error fetching products', null, error.message);
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const data = await req.json();
    
    // Validate input
    if (!data.name || !data.price) {
      return apiResponse(400, 'Missing required fields');
    }

    const product = new Product(data);
    await product.save();
    return apiResponse(201, 'Product created', product);
  } catch (error) {
    return apiResponse(500, 'Error creating product', null, error.message);
  }
}
```

---

## 🗄️ Working with MongoDB

### Connect to Database
```javascript
import { connectDB } from '@/lib/mongodb';

// In API route or server component
await connectDB();
```

### Create a Model
```javascript
// src/models/Product.js
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  stock: {
    type: Number,
    default: 0
  },
  image: String,
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.Product || mongoose.model('Product', productSchema);
```

### Query Examples
```javascript
// Find all
const products = await Product.find();

// Find by ID
const product = await Product.findById(id);

// Find with filter
const products = await Product.find({ category: categoryId });

// Find with pagination
const products = await Product.find()
  .skip((page - 1) * limit)
  .limit(limit);

// Find and populate references
const product = await Product.findById(id).populate('category');

// Update
const product = await Product.findByIdAndUpdate(id, data, { new: true });

// Delete
await Product.findByIdAndDelete(id);

// Count
const count = await Product.countDocuments();
```

---

## 🔐 Authentication

### Generate JWT Token
```javascript
import jwt from 'jsonwebtoken';

const token = jwt.sign(
  { userId: user._id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);
```

### Verify JWT Token
```javascript
import { verifyToken } from '@/lib/auth';

const decoded = verifyToken(token);
if (!decoded) {
  return apiResponse(401, 'Invalid token');
}
```

### Hash Password
```javascript
import bcryptjs from 'bcryptjs';

// Hash
const hashedPassword = await bcryptjs.hash(password, 10);

// Compare
const isMatch = await bcryptjs.compare(password, hashedPassword);
```

### Protected API Route
```javascript
export async function GET(req) {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return apiResponse(401, 'No token provided');
    }

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded) {
      return apiResponse(401, 'Invalid token');
    }

    // Proceed with logic
    const user = await User.findById(decoded.userId);
    return apiResponse(200, 'Success', user);
  } catch (error) {
    return apiResponse(500, 'Error', null, error.message);
  }
}
```

---

## 🔌 Socket.io Real-time Features

### Client-side Usage
```javascript
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

export default function ChatComponent() {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    // Connect to server
    const newSocket = io(process.env.NEXT_PUBLIC_APP_URL);
    setSocket(newSocket);

    // Join chat room
    newSocket.emit('join-chat', {
      messageId: 'room-123',
      userId: 'user-456'
    });

    // Listen for messages
    newSocket.on('message-received', (data) => {
      setMessages(prev => [...prev, data]);
    });

    // Cleanup
    return () => newSocket.close();
  }, []);

  const sendMessage = (content) => {
    socket?.emit('new-message', {
      content,
      senderId: 'user-456',
      receiverId: 'user-789'
    });
  };

  return (
    <div>
      {messages.map(msg => (
        <div key={msg._id}>{msg.content}</div>
      ))}
      <button onClick={() => sendMessage('Hello!')}>Send</button>
    </div>
  );
}
```

---

## 📤 File Upload with Cloudinary

### Upload Image
```javascript
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    const buffer = await file.arrayBuffer();
    
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'aircon-shop' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(Buffer.from(buffer));
    });

    return apiResponse(200, 'Upload successful', { url: result.secure_url });
  } catch (error) {
    return apiResponse(500, 'Upload failed', null, error.message);
  }
}
```

---

## 📧 Email Sending

### Send Email with Nodemailer
```javascript
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function sendEmail(to, subject, html) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
}
```

---

## 🧪 Testing

### Unit Test Example (Jest)
```javascript
// __tests__/utils.test.js
import { calculateDiscount } from '@/lib/utils';

describe('calculateDiscount', () => {
  it('should calculate percentage discount', () => {
    const result = calculateDiscount(100, 20, 'percentage');
    expect(result).toBe(20);
  });

  it('should calculate fixed discount', () => {
    const result = calculateDiscount(100, 20, 'fixed');
    expect(result).toBe(20);
  });
});
```

### API Test Example (cURL)
```bash
# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Test with token
curl http://localhost:3000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🐛 Debugging

### Browser DevTools
- Open DevTools (F12)
- Check Console for errors
- Check Network tab for API calls
- Check Application tab for localStorage/cookies

### Server Logging
```javascript
// Add logging to API routes
console.log('Request received:', req.method, req.url);
console.log('Data:', data);
console.error('Error:', error);
```

### MongoDB Debugging
```javascript
// Enable Mongoose debugging
mongoose.set('debug', true);
```

### Socket.io Debugging
```javascript
// Client-side
socket.on('connect', () => console.log('Connected'));
socket.on('disconnect', () => console.log('Disconnected'));
socket.on('error', (error) => console.error('Socket error:', error));
```

---

## 📚 Adding New Features

### Step 1: Create MongoDB Model
```javascript
// src/models/NewFeature.js
import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  // fields
});

export default mongoose.models.NewFeature || mongoose.model('NewFeature', schema);
```

### Step 2: Create API Route
```javascript
// src/app/api/new-feature/route.js
import { connectDB } from '@/lib/mongodb';
import NewFeature from '@/models/NewFeature';
import { apiResponse } from '@/lib/apiResponse';

export async function GET(req) {
  // Implementation
}

export async function POST(req) {
  // Implementation
}
```

### Step 3: Create React Component
```javascript
// src/components/NewFeature.jsx
export default function NewFeature() {
  // Implementation
}
```

### Step 4: Create Page
```javascript
// src/app/new-feature/page.jsx
import NewFeature from '@/components/NewFeature';

export default function NewFeaturePage() {
  return <NewFeature />;
}
```

---

## 🚀 Performance Tips

1. **Use React.memo** for expensive components
2. **Lazy load components** with dynamic imports
3. **Optimize images** with next/image
4. **Use useCallback** for memoized functions
5. **Implement pagination** for large datasets
6. **Add database indexes** for frequently queried fields
7. **Use caching** for static data
8. **Minimize bundle size** with code splitting

---

## 📖 Useful Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [MongoDB Documentation](https://docs.mongodb.com)
- [Socket.io Documentation](https://socket.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Radix UI Documentation](https://www.radix-ui.com/docs)

---

**Last Updated**: February 2026
