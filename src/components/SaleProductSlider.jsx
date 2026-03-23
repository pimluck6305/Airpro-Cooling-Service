"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AddToCartButton from "@/components/AddToCartButton";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SaleProductSlider({ products }) {
    const scrollRef = useRef(null);

    const scroll = (direction) => {
        const { current } = scrollRef;
        if (current) {
            const scrollAmount = direction === "left" ? -300 : 300;
            current.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
    };

    return (
        <div className="relative group/slider">
            <Button
                variant="outline"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 -ml-4 hidden md:flex h-10 w-10 rounded-full shadow-md bg-white/80 backdrop-blur-sm hover:bg-white border-slate-200 opacity-0 group-hover/slider:opacity-100 transition-opacity duration-300"
                onClick={() => scroll("left")}
            >
                <ChevronLeft size={20} className="text-slate-600" />
            </Button>
            <Button
                variant="outline"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 -mr-4 hidden md:flex h-10 w-10 rounded-full shadow-md bg-white/80 backdrop-blur-sm hover:bg-white border-slate-200 opacity-0 group-hover/slider:opacity-100 transition-opacity duration-300"
                onClick={() => scroll("right")}
            >
                <ChevronRight size={20} className="text-slate-600" />
            </Button>
            <div
                ref={scrollRef}
                className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0"
            >
                {products.map((product) => {
                    const discountPercent = Math.round(((product.price - product.sale_price) / product.price) * 100);

                    return (
                        <Card
                            key={product.id}
                            className="min-w-[280px] w-[280px] md:min-w-[300px] md:w-[300px] snap-center group border-0 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-500 rounded-3xl overflow-hidden bg-white flex flex-col relative"
                        >
                            <Link href={`/product/${product.id}`} className="block flex-grow">
                                <CardHeader className="p-0">
                                    <div className="aspect-[4/3] bg-slate-50 overflow-hidden relative">
                                        <img
                                            src={product.image || "https://placehold.co/600x400/f1f5f9/94a3b8?text=AirCon"}
                                            alt={product.name}
                                            className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700 ease-out"
                                            onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/600x400/f1f5f9/94a3b8?text=No+Image"; }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                                            <Badge className="bg-red-500 hover:bg-red-600 text-white shadow-sm border-0 animate-pulse">
                                                ลด {discountPercent}%
                                            </Badge>
                                            {product.stock > 0 ? (
                                                <Badge className="bg-white/90 text-green-600 hover:bg-white backdrop-blur-sm shadow-sm border-0">พร้อมส่ง</Badge>
                                            ) : (
                                                <Badge variant="destructive" className="shadow-sm">สินค้าหมด</Badge>
                                            )}
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="p-5">
                                    <div className="mb-3">
                                        <p className="text-[10px] font-bold text-blue-500 mb-1 uppercase tracking-widest">{product.category}</p>
                                        <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors h-10">
                                            {product.name}
                                        </h3>
                                    </div>

                                    <div className="flex items-baseline gap-2 mb-1">
                                        <span className="text-xl font-bold text-red-600">฿{Number(product.sale_price).toLocaleString()}</span>
                                        <span className="text-xs text-slate-400 line-through">฿{Number(product.price).toLocaleString()}</span>
                                    </div>
                                </CardContent>
                            </Link>

                            <CardFooter className="p-5 pt-0 mt-auto">
                                <AddToCartButton product={product} />
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}