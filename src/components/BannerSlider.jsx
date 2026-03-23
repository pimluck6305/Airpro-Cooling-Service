"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BannerSlider({ banners }) {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);

  if (!banners || banners.length === 0) {
    return null;
  }

  const isMultiple = banners.length > 1;

  const startTimer = () => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 6000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    startTimer();
    return () => stopTimer();
  }, [banners.length]);

  // กดเลื่อนซ้าย-ขวา
  const prevSlide = () => {
    setCurrent((curr) => (curr === 0 ? banners.length - 1 : curr - 1));
    startTimer(); 
  };

  const nextSlide = () => {
    setCurrent((curr) => (curr + 1) % banners.length);
    startTimer(); 
  };

  return (
    <div
      className="relative w-full aspect-video rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/20 group border border-white/50"
      onMouseEnter={stopTimer} 
      onMouseLeave={startTimer} 
    >
      <div
        className="flex transition-transform duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] h-full"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((banner, index) => {
          const isActive = index === current;
          return (
            <div key={banner.id} className="min-w-full h-full relative overflow-hidden">

              <div className={`w-full h-full transition-transform duration-[8000ms] ease-linear ${isActive ? 'scale-110' : 'scale-100'}`}>
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent opacity-80"></div>
              <div className="absolute inset-0 flex items-end lg:items-center p-8 lg:p-20 pb-16 z-10">
                <div className={`max-w-3xl text-white space-y-5 transition-all duration-1000 delay-300 ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

                  <h2 className="text-3xl lg:text-6xl font-black leading-tight tracking-tight drop-shadow-xl">
                    {banner.title}
                  </h2>
                  {banner.link && (
                    <div className="pt-4">
                      <Link href={banner.link}>
                        <Button className="h-14 px-8 rounded-full bg-white text-slate-900 hover:bg-blue-50 font-bold text-base shadow-lg transition-all hover:-translate-y-1 group/btn">
                          ดูรายละเอียด <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isMultiple && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 z-20"
          >
            <ChevronLeft size={28} />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-all hover:scale-110 active:scale-95 z-20"
          >
            <ChevronRight size={28} />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-black/20 backdrop-blur-xl px-4 py-2 rounded-full border border-white/10 z-20">
            {banners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => { setCurrent(idx); startTimer(); }}
                className={`h-2 rounded-full transition-all duration-500 ease-out ${current === idx
                    ? "w-8 bg-gradient-to-r from-blue-400 to-cyan-400 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                    : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}