"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ProductGallery({ images = [], stock, hasSale, discountPercent }) {
    const [current, setCurrent] = useState(0);

    // ถ้าไม่มีรูปเลย ให้ใช้ Placeholder
    const displayImages = images.length > 0 ? images : ["https://placehold.co/600x600?text=No+Image"];

    const nextSlide = () => setCurrent((prev) => (prev + 1) % displayImages.length);
    const prevSlide = () => setCurrent((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));

    return (
        <div className="flex flex-col gap-4 relative w-full">
            <div className="aspect-square relative bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm flex items-center justify-center p-4 group select-none">
                <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                    {stock > 0 ? (
                        <Badge className="bg-green-500 hover:bg-green-600 text-white border-0 shadow-sm backdrop-blur-md">
                            พร้อมส่ง
                        </Badge>
                    ) : (
                        <Badge variant="destructive" className="shadow-sm">
                            สินค้าหมด
                        </Badge>
                    )}
                    {hasSale && (
                        <Badge className="bg-red-500 hover:bg-red-600 text-white border-0 shadow-sm">
                            ลด {discountPercent}%
                        </Badge>
                    )}
                </div>
                <img
                    src={displayImages[current]}
                    alt="Product Main"
                    className="w-full h-full object-contain drop-shadow-lg transition-all duration-500 hover:scale-105"
                />
                {displayImages.length > 1 && (
                    <>
                        <button
                            onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-700 transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-slate-200 shadow-md flex items-center justify-center text-slate-700 transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </>
                )}
            </div>
            {displayImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2 px-1 scrollbar-hide">
                    {displayImages.map((img, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrent(index)}
                            className={`relative w-20 h-20 flex-shrink-0 bg-white rounded-xl overflow-hidden border-2 transition-all duration-300
                    ${current === index
                                    ? 'border-blue-500 shadow-md ring-2 ring-blue-100 scale-100'
                                    : 'border-slate-100 hover:border-blue-300 opacity-60 hover:opacity-100'}`}
                        >
                            <img src={img} className="w-full h-full object-cover p-1" alt={`Thumbnail ${index}`} />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}