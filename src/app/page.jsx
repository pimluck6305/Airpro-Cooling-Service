import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import Category from "@/models/Category";
import Promotion from "@/models/Promotion";
import Banner from "@/models/Banner";
import HomeClient from "@/components/HomeClient";

async function getProducts() {
  try {
    await connectDB();
    const products = await Product.find({ 
      isActive: true,
      category: { $nin: ['Service', 'บริการ'] }
    }).limit(20).sort({ createdAt: -1 });
    return products.map(p => ({
      id: p._id.toString(),
      name: p.name,
      price: p.price,
      image: p.image,
      category: p.category,
      stock: p.stock,
      sale_price: p.salePrice || 0,
      description: p.description
    }));
  } catch (error) {
    console.error("Database Error (Products):", error);
    return [];
  }
}

async function getCategories() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true }).sort({ position: 1 });
    const productCategories = categories.filter(cat => 
      cat.name !== 'Service' && cat.name !== 'บริการ'
    );
    return productCategories.map(cat => ({
      _id: cat._id.toString(),
      name: cat.name,
      description: cat.description || '',
      isActive: cat.isActive,
      position: cat.position || 0,
    }));
  } catch (error) {
    console.error("Database Error (Categories):", error);
    return [];
  }
}

async function getOnSaleProducts() {
  try {
    await connectDB();
    const products = await Product.find({ 
      isActive: true,
      category: { $nin: ['Service', 'บริการ'] },
      salePrice: { $gt: 0, $lt: "$price" }
    }).limit(12).sort({ createdAt: -1 });
    return products.map(p => ({
      id: p._id.toString(),
      name: p.name,
      price: p.price,
      image: p.image,
      category: p.category,
      stock: p.stock,
      sale_price: p.salePrice || 0
    }));
  } catch (error) {
    console.error("Database Error (Sale Products):", error);
    return [];
  }
}


async function getActivePromotions() {
  try {
    await connectDB();
    const promotions = await Promotion.find({ 
      isActive: true,
      endDate: { $gte: new Date() }
    }).limit(4).sort({ createdAt: -1 });
    
    return promotions.map(p => ({
      id: p._id.toString(),
      title: p.title,
      description: p.description,
      image: p.image,
      discountType: p.discountType,
      discountValue: p.discountValue,
      startDate: p.startDate?.toISOString() || null,
      endDate: p.endDate?.toISOString() || null,
      end_date: p.endDate?.toISOString() || null,
      code: p.code || p.title,
      discount: `${p.discountValue}${p.discountType === 'percentage' ? '%' : '฿'}`
    }));
  } catch (error) {
    console.error("Database Error (Promotions):", error);
    return [];
  }
}

async function getBanners() {
  try {
    await connectDB();
    const banners = await Banner.find({ isActive: true }).sort({ position: 1 });
    return banners.map(b => ({
      id: b._id.toString(),
      title: b.title,
      image: b.image,
    }));
  } catch (error) {
    console.error("Database Error (Banners):", error);
    return [];
  }
}

export default async function Home() {
  const [products, promotions, banners, saleProducts, categories] = await Promise.all([
    getProducts(),
    getActivePromotions(),
    getBanners(),
    getOnSaleProducts(),
    getCategories()
  ]);

  const initialData = {
    products,
    promotions,
    banners,
    saleProducts,
    categories
  };

  return <HomeClient initialData={initialData} />;
}
