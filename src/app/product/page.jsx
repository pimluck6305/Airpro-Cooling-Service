'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, Snowflake } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AddToCartButton from '@/components/AddToCartButton';
import WishlistButton from '@/components/WishlistButton';
import Navbar from '@/components/Navbar';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        const productList = data.data || data || [];
        
        // Sort products
        let sorted = [...productList];
        if (sortBy === 'price-low') {
          sorted.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
        } else if (sortBy === 'price-high') {
          sorted.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
        } else if (sortBy === 'popular') {
          sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        }
        
        setProducts(sorted);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [sortBy]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Navbar />
        <div className="pt-32 flex items-center justify-center">
          <Loader2 className="animate-spin text-blue-600" size={48} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />
      
      <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Header Section */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 mb-2">
                สินค้าทั้งหมด
              </h1>
              <p className="text-slate-600 text-lg">
                เลือกสินค้าที่ดีที่สุดสำหรับคุณ
              </p>
            </div>
            
            {/* Sort Dropdown */}
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700">เรียงลำดับ:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-900 font-medium hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                <option value="newest">ใหม่ล่าสุด</option>
                <option value="popular">ยอดนิยม</option>
                <option value="price-low">ราคา: ต่ำ - สูง</option>
                <option value="price-high">ราคา: สูง - ต่ำ</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => {
              const hasSale = product.sale_price && product.sale_price > 0 && product.sale_price < product.price;
              const showPrice = hasSale ? product.sale_price : (product.price || 0);
              const discountPercent = hasSale ? Math.round(((product.price - product.sale_price) / product.price) * 100) : 0;

              return (
                <Card
                  key={product._id}
                  className="group border-0 shadow-md hover:shadow-2xl hover:shadow-blue-900/15 transition-all duration-500 rounded-3xl overflow-hidden bg-white h-full flex flex-col relative hover:-translate-y-2"
                >
                  {/* Image Section */}
                  <Link href={`/product/${product._id}`} className="block">
                    <CardHeader className="p-0 relative">
                      <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-50 overflow-hidden relative">
                        <img
                          src={product.image || 'https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image'}
                          alt={product.name}
                          className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
                          onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image'; }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                        {/* Status Badges - Top Left */}
                        <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
                          {hasSale && (
                            <Badge className="bg-red-500 hover:bg-red-600 text-white border-0 shadow-lg font-bold text-xs animate-pulse">
                              ลด {discountPercent}%
                            </Badge>
                          )}
                          {product.stock > 0 ? (
                            <Badge className="bg-green-500 hover:bg-green-600 text-white border-0 shadow-lg font-semibold text-xs">
                              ✓ พร้อมส่ง
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="shadow-lg font-semibold text-xs">
                              สินค้าหมด
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                  </Link>

                  {/* Content Section */}
                  <CardContent className="p-5 flex-grow flex flex-col">
                    <div className="mb-3">
                      <p className="text-[10px] font-bold text-blue-600 mb-2 uppercase tracking-widest">
                        {product.category || 'สินค้า'}
                      </p>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {product.name}
                      </h3>
                    </div>

                    {product.description && (
                      <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-grow">
                        {product.description}
                      </p>
                    )}

                    {/* Price Section */}
                    <div className="bg-gradient-to-r from-blue-50 to-slate-50 rounded-2xl p-4 mb-4 border border-blue-100">
                      <div className="space-y-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-slate-900">
                            ฿{Number(showPrice).toLocaleString()}
                          </span>
                          {hasSale && (
                            <span className="text-sm text-slate-400 line-through font-semibold">
                              ฿{Number(product.price || 0).toLocaleString()}
                            </span>
                          )}
                        </div>
                        {hasSale && (
                          <p className="text-xs text-green-600 font-semibold">
                            ✓ ประหยัด ฿{Number((product.price - product.sale_price) || 0).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Stock Info */}
                    <div className="flex items-center justify-between bg-slate-100 rounded-xl p-3 mb-4">
                      <span className="text-xs font-semibold text-slate-700">จำนวนคงเหลือ:</span>
                      <span className={`text-sm font-bold ${product.stock > 5 ? 'text-green-600' : product.stock > 0 ? 'text-orange-600' : 'text-red-600'}`}>
                        {product.stock > 0 ? `${product.stock} ชิ้น` : 'หมดแล้ว'}
                      </span>
                    </div>
                  </CardContent>

                  {/* Action Buttons */}
                  <CardFooter className="p-5 pt-0 mt-auto flex gap-2 flex-col sm:flex-row">
                    <div className="flex-1">
                      <AddToCartButton product={product} />
                    </div>
                    <WishlistButton productId={product._id} />
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="col-span-full py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200 shadow-sm">
            <div className="inline-flex p-4 bg-slate-100 rounded-full shadow-sm mb-4">
              <Snowflake className="text-slate-400" size={48} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">ยังไม่มีสินค้า</h3>
            <p className="text-slate-600 mb-6">กรุณากลับมาตรวจสอบในภายหลัง</p>
            <Link href="/">
              <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all">
                กลับไปหน้าแรก
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
