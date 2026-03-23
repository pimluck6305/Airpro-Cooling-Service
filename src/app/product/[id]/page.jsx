import connectDB from "@/lib/mongodb";
import Product from "@/models/Product";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { LayoutGrid, CheckCircle2, PackageCheck, PackageX, Tag } from "lucide-react";
import AddToCartButton from "@/components/AddToCartButton";
import Navbar from "@/components/Navbar";
import ProductGallery from "@/components/ProductGallery";
import WishlistButton from "@/components/WishlistButton"; 
import ShareButton from "@/components/ShareButton";       

async function getProduct(id) {
    try {
        await connectDB();
        const product = await Product.findById(id);

        if (!product) return null;

        let gallery = [];
        if (product.image) gallery.push(product.image);
        if (product.subImages && Array.isArray(product.subImages)) {
            gallery = [...gallery, ...product.subImages];
        }

        const uniqueGallery = [...new Set(gallery)];

        return { 
            ...product.toObject(), 
            galleryImages: uniqueGallery 
        };

    } catch (error) {
        console.error("Database Error:", error);
        return null;
    }
}

async function getRelatedProducts(currentId, category) {
    try {
        await connectDB();
        const products = await Product.find({ 
            category: category, 
            _id: { $ne: currentId } 
        }).limit(10);
        
        return products.map(p => p.toObject());
    } catch (error) {
        return [];
    }
}

export default async function ProductDetailPage({ params }) {
    const { id } = await params;
    const product = await getProduct(id);

    if (!product) {
        return notFound();
    }

    const relatedProducts = await getRelatedProducts(id, product.category, product.sub_category);

    const hasSale = product.sale_price && product.sale_price > 0 && product.sale_price < product.price;
    const showPrice = hasSale ? product.sale_price : product.price;

    return (
        <div className="min-h-screen bg-[#FBFCFE] font-sans pb-20">

            <Navbar />

            <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="bg-white rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-slate-100 overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">

                        <div className="bg-slate-50/50 p-6 lg:p-10 border-b lg:border-b-0 lg:border-r border-slate-100">
                            <ProductGallery
                                images={product.galleryImages}
                                stock={product.stock}
                                hasSale={hasSale}
                                discountPercent={hasSale ? Math.round(((product.price - product.sale_price) / product.price) * 100) : 0}
                            />
                        </div>

                        <div className="p-6 lg:p-10 flex flex-col justify-center">
                            <div className="space-y-6">

                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50/50 uppercase tracking-wider">
                                        {product.category || "General"}
                                    </Badge>
                                    {product.sub_category && (
                                        <Badge variant="secondary" className="text-slate-600 bg-slate-100 uppercase">
                                            {product.sub_category}
                                        </Badge>
                                    )}
                                    {product.brand && (
                                        <Badge variant="secondary" className="text-slate-600 bg-slate-100 uppercase">
                                            {product.brand}
                                        </Badge>
                                    )}
                                </div>

                                <h1 className="text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
                                    {product.name}
                                </h1>

                                <div className="flex items-baseline gap-3 pb-4 border-b border-slate-100">
                                    <span className="text-4xl lg:text-5xl font-black text-blue-600">
                                        ฿{Number(showPrice).toLocaleString()}
                                    </span>
                                    {hasSale && (
                                        <div className="flex flex-col">
                                            <span className="text-lg text-slate-400 font-medium line-through decoration-2">
                                                ฿{Number(product.price).toLocaleString()}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    {product.stock > 0 ? (
                                        <div className="inline-flex items-center gap-3 pl-2 pr-5 py-2 rounded-2xl bg-green-50 border border-green-100 text-green-700 transition-colors hover:bg-green-100/80 cursor-default">
                                            <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center border border-green-100">
                                                <PackageCheck size={20} className="text-green-600" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-green-600/70">สถานะสินค้า</span>
                                                <span className="text-sm font-bold">มีสินค้าพร้อมส่ง</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="inline-flex items-center gap-3 pl-2 pr-5 py-2 rounded-2xl bg-red-50 border border-red-100 text-red-700 transition-colors hover:bg-red-100/80 cursor-default">
                                            <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center border border-red-100">
                                                <PackageX size={20} className="text-red-600" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-red-600/70">สถานะสินค้า</span>
                                                <span className="text-sm font-bold">สินค้าหมดชั่วคราว</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide flex items-center gap-2">
                                        <Tag size={16} className="text-blue-500" /> รายละเอียดสินค้า
                                    </h3>
                                    <p className="text-slate-500 leading-relaxed text-sm">
                                        {product.description || "ไม่มีรายละเอียดเพิ่มเติมสำหรับสินค้านี้"}
                                    </p>
                                </div>

                                <div className="flex gap-3 pt-4 mt-auto">
                                    <div className="flex-1">
                                        <AddToCartButton product={product} />
                                    </div>
                                    <WishlistButton productId={product._id || product.id} />

                                    <ShareButton />
                                </div>

                            </div>
                        </div>
                    </div>
                </div>

                {relatedProducts.length > 0 && (
                    <div className="mt-20 border-t border-slate-100 pt-12">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                                <LayoutGrid size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">สินค้าที่คุณอาจสนใจ</h2>
                                <p className="text-slate-500 text-sm">สินค้าประเภทเดียวกันและใกล้เคียง</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {relatedProducts.map((related) => {
                                const relHasSale = related.sale_price && related.sale_price > 0 && related.sale_price < related.price;
                                const relShowPrice = relHasSale ? related.sale_price : related.price;
                                const relDiscount = relHasSale ? Math.round(((related.price - related.sale_price) / related.price) * 100) : 0;

                                return (
                                    <Card key={related.id} className="group border-0 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 rounded-3xl overflow-hidden bg-white h-full flex flex-col relative border-slate-100 border">

                                        <Link href={`/product/${related.id}`} className="block flex-grow">
                                            <CardHeader className="p-0">
                                                <div className="aspect-[4/3] bg-slate-50 overflow-hidden relative">
                                                    <img
                                                        src={related.image || "https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image"}
                                                        alt={related.name}
                                                        className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                                                        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image"; }}
                                                    />

                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                                                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                                                        {related.stock > 0 ? (
                                                            <Badge className="bg-white/90 text-green-600 hover:bg-white backdrop-blur-sm shadow-sm border-0">พร้อมส่ง</Badge>
                                                        ) : (
                                                            <Badge variant="destructive" className="shadow-sm">หมด</Badge>
                                                        )}
                                                    </div>

                                                    {relHasSale && (
                                                        <div className="absolute top-3 right-3">
                                                            <Badge className="bg-red-500 hover:bg-red-600 text-white border-0 shadow-sm">
                                                                -{relDiscount}%
                                                            </Badge>
                                                        </div>
                                                    )}
                                                </div>
                                            </CardHeader>

                                            <CardContent className="p-5 flex-grow">
                                                <div className="mb-3">
                                                    <p className="text-[10px] font-bold text-blue-500 mb-1 uppercase tracking-widest line-clamp-1">
                                                        {related.sub_category || related.category}
                                                    </p>
                                                    <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[2.5rem]">
                                                        {related.name}
                                                    </h3>
                                                </div>

                                                <div className="flex items-baseline gap-2 mb-2 flex-wrap">
                                                    <span className="text-lg font-bold text-slate-900">฿{Number(relShowPrice).toLocaleString()}</span>
                                                    {relHasSale && (
                                                        <span className="text-xs text-slate-400 line-through">฿{Number(related.price).toLocaleString()}</span>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Link>

                                        <CardFooter className="p-5 pt-0 mt-auto">
                                            <AddToCartButton product={related} />
                                        </CardFooter>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}