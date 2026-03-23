"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CouponCard from "@/components/CouponCard";
import BannerSlider from "@/components/BannerSlider";
import SaleProductSlider from "@/components/SaleProductSlider";
import WishlistButton from "@/components/WishlistButton";
import StoreInfo from "@/components/StoreInfo";
import {
  Snowflake,
  ArrowRight,
  Megaphone,
  Zap
} from "lucide-react"; 
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AddToCartButton from "@/components/AddToCartButton";
import { Kanit } from 'next/font/google';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function HomeClient({ initialData }) {
  const { products: initialProducts, promotions, banners, saleProducts, categories } = initialData;
  const [products, setProducts] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const handleCategorySelect = (categoryName) => {
    if (selectedCategory === categoryName) {
      // Deselect if clicking the same category
      setSelectedCategory(null);
      setProducts(initialProducts);
    } else {
      // Filter products by category
      setSelectedCategory(categoryName);
      const filtered = initialProducts.filter(p => p.category === categoryName);
      setProducts(filtered);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50/50 ${kanit.className} text-slate-900`}>
      <Navbar />
      <section className="relative pt-28 pb-10 lg:pt-36 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {banners.length > 0 ? (
            <BannerSlider banners={banners} />
          ) : (
            <div className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 shadow-2xl shadow-blue-900/20 min-h-[400px] flex items-center justify-center text-white text-center p-10">
              <div>
                <h1 className="text-4xl lg:text-6xl font-black mb-4">Welcome to Airpro.</h1>
                <p className="text-lg opacity-90">Please add banners in the admin panel.</p>
              </div>
            </div>
          )}
        </div>
      </section>
      {promotions.length > 0 && (
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-br from-orange-50 to-rose-50 rounded-3xl p-8 border border-orange-100/50">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
                    <Megaphone size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">เก็บคูปองส่วนลด</h2>
                    <p className="text-slate-500 text-sm">โค้ดลดเพิ่มพิเศษ สำหรับสมาชิกเท่านั้น</p>
                  </div>
                </div>
                <Link href="/my-promotions" className="text-sm font-semibold text-orange-600 hover:text-orange-700 hover:underline">
                  ดูคูปองทั้งหมด →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {promotions.map((promo) => (
                  <CouponCard key={promo.id} promo={promo} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
      {saleProducts.length > 0 && (
        <section className="py-12 bg-white border-b border-slate-100 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-red-100 text-red-600 rounded-lg animate-pulse">
                <Zap size={24} fill="currentColor" />
              </div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">สินค้าลดราคาพิเศษ</h2>
            </div>

            <SaleProductSlider products={saleProducts} />

          </div>
        </section>
      )}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-blue-600 font-bold tracking-wider uppercase text-xs mb-2 block">Our Collections</span>
              <h2 className="text-3xl font-bold text-slate-900">สินค้าทั้งหมด</h2>
            </div>
            <Link href="/shop">
              <Button variant="ghost" className="text-slate-600 hover:text-blue-600 hover:bg-blue-50 gap-2">
                ค้นหาสินค้าเพิ่มเติม <ArrowRight size={16} />
              </Button>
            </Link>
          </div>



          {/* Categories Tabs */}
          {categories.length > 0 && (
            <div className="mb-8 flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
              {categories.map((category) => (
                <button
                  key={category._id}
                  onClick={() => handleCategorySelect(category.name)}
                  className={`px-6 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-all border-2 ${
                    selectedCategory === category.name
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.length > 0 ? (
              products.map((product) => {
                const hasSale = product.sale_price && product.sale_price > 0 && product.sale_price < product.price;
                const showPrice = hasSale ? (product.sale_price || 0) : (product.price || 0);
                const discountPercent = hasSale ? Math.round(((product.price - product.sale_price) / product.price) * 100) : 0;

                return (
                  <Card
                    key={product.id}
                    className="group border-0 shadow-md hover:shadow-2xl hover:shadow-blue-900/15 transition-all duration-500 rounded-3xl overflow-hidden bg-white h-full flex flex-col relative hover:-translate-y-2"
                  >
                    {/* Image Section */}
                    <Link href={`/product/${product.id}`} className="block">
                      <CardHeader className="p-0 relative">
                        <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-50 overflow-hidden relative">
                          <img
                            src={product.image || "https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image"}
                            alt={product.name}
                            className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
                            onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image"; }}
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
                    <CardContent className="p-4 flex-grow flex flex-col">
                      <div className="mb-4">
                        <p className="text-[10px] font-bold text-blue-600 mb-2 uppercase tracking-widest">
                          {product.category || 'สินค้า'}
                        </p>
                        <h3 className="font-bold text-slate-900 text-sm leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {product.name}
                        </h3>
                      </div>

                      {product.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 mb-3 flex-grow">
                          {product.description}
                        </p>
                      )}

                      {/* Price Section - Simplified */}
                      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-4 mb-4 shadow-lg">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl font-black text-white">
                            ฿{Math.floor(showPrice).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          </span>
                        </div>
                      </div>

                      {/* Stock Info */}
                      <div className="flex items-center justify-between bg-slate-100 rounded-xl p-3 mb-4">
                        <span className="text-xs font-semibold text-slate-700">สต็อก:</span>
                        <span className={`text-sm font-bold ${product.stock > 5 ? 'text-green-600' : product.stock > 0 ? 'text-orange-600' : 'text-red-600'}`}>
                          {product.stock > 0 ? `${product.stock} ชิ้น` : 'หมดแล้ว'}
                        </span>
                      </div>
                    </CardContent>

                    {/* Action Buttons */}
                    <CardFooter className="p-4 pt-0 mt-auto flex gap-2 flex-col sm:flex-row">
                      <div className="flex-1">
                        <AddToCartButton product={{ ...product, _id: product.id }} />
                      </div>
                      <WishlistButton productId={product.id} />
                    </CardFooter>
                  </Card>
                );
              })
            ) : (
              <div className="col-span-full py-24 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200 shadow-sm">
                <div className="inline-flex p-4 bg-slate-100 rounded-full shadow-sm mb-4">
                  <Snowflake className="text-slate-400" size={48} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">ยังไม่มีสินค้า</h3>
                <p className="text-slate-600 mb-6">กรุณากลับมาตรวจสอบในภายหลัง</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Store Info Footer */}
      <StoreInfo />
    </div>
  );
}
