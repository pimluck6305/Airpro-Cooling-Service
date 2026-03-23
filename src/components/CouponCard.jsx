"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Ticket, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CouponCard({ promo }) {
    const router = useRouter();
    const [status, setStatus] = useState("IDLE");
    const [isCollected, setIsCollected] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkIfCollected();
    }, [promo.id]);

    const checkIfCollected = async () => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            setLoading(false);
            return;
        }

        const user = JSON.parse(userStr);
        try {
            const res = await fetch(`/api/coupons?userId=${user._id || user.id}`);
            if (res.ok) {
                const coupons = await res.json();
                const collected = coupons.some(c => c.id === promo.id);
                setIsCollected(collected);
            }
        } catch (error) {
            console.error("Error checking coupon status:", error);
        } finally {
            setLoading(false);
        }
    };

    // ตรวจสอบว่า promotion ยังใช้ได้หรือไม่
    const isAvailable = () => {
        const now = new Date();
        const startDate = promo.startDate ? new Date(promo.startDate) : null;
        const endDate = promo.endDate ? new Date(promo.endDate) : null;
        
        if (startDate && now < startDate) return false; // ยังไม่เริ่ม
        if (endDate && now > endDate) return false; // หมดอายุแล้ว
        return true;
    };

    const handleCollectAndCopy = async () => {
        if (!isAvailable()) {
            alert("โปรโมชั่นนี้ไม่สามารถเก็บได้ในขณะนี้");
            return;
        }

        const userStr = localStorage.getItem("user");
        if (!userStr) {
            if (confirm("กรุณาเข้าสู่ระบบเพื่อเก็บคูปอง")) {
                router.push("/auth/login");
            }
            return;
        }

        const user = JSON.parse(userStr);
        setStatus("LOADING");

        try {
            const res = await fetch("/api/coupons", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: user._id || user.id,
                    promoId: promo.id
                })
            });

            if (res.ok) {
                navigator.clipboard.writeText(promo.code);
                setStatus("COPIED");
                setIsCollected(true);
                // Redirect to coupons page after 1.5 seconds
                setTimeout(() => {
                    router.push("/coupons");
                }, 1500);
            } else if (res.status === 409) {
                navigator.clipboard.writeText(promo.code);
                setStatus("ALREADY_OWNED");
                setIsCollected(true);
                // Redirect to coupons page after 1.5 seconds
                setTimeout(() => {
                    router.push("/coupons");
                }, 1500);
            } else {
                const error = await res.json();
                alert(`เกิดข้อผิดพลาด: ${error.error || "ไม่สามารถเก็บโปรโมชั่นได้"}`);
                setStatus("IDLE");
            }
        } catch (error) {
            console.error("Error collecting coupon:", error);
            alert("เกิดข้อผิดพลาดในการเชื่อมต่อ");
            setStatus("IDLE");
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'ไม่มีหมดอายุ';
        return new Date(dateString).toLocaleDateString('th-TH', {
            day: 'numeric',
            month: 'short',
            year: '2-digit'
        });
    };

    return (
        <div className={`relative bg-white rounded-xl shadow-sm border border-slate-100 p-3 flex items-center justify-between overflow-hidden hover:shadow-md transition-all ${isCollected ? 'opacity-60 grayscale' : ''}`}>
            <div className="flex items-center gap-3 z-10">
                <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border ${isCollected ? 'bg-slate-100 border-slate-200' : 'bg-orange-50 border-orange-100'}`}>
                    <Ticket className={isCollected ? 'text-slate-400' : 'text-orange-500'} size={20} />
                </div>
                <div className="flex flex-col justify-center">
                    <div className="flex items-baseline gap-2">
                        <h3 className={`text-xl font-black leading-none ${isCollected ? 'text-slate-400' : 'text-orange-600'}`}>
                            {promo.discount || promo.code}
                        </h3>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${isCollected ? 'bg-slate-200 text-slate-500' : 'bg-orange-100 text-orange-600'}`}>OFF</span>
                    </div>
                    <p className={`text-xs font-medium mt-0.5 line-clamp-1 max-w-[120px] sm:max-w-[150px] ${isCollected ? 'text-slate-400' : 'text-slate-700'}`}>
                        {promo.name || promo.description || `Code: ${promo.code}`}
                    </p>
                    <p className={`text-[10px] ${isCollected ? 'text-slate-300' : 'text-slate-400'}`}>
                        ถึง {formatDate(promo.end_date || promo.endDate)}
                    </p>
                </div>
            </div>

            <div className="z-10 pl-2">
                <Button
                    size="sm"
                    onClick={handleCollectAndCopy}
                    disabled={status === "LOADING" || !isAvailable() || isCollected}
                    className={`h-8 px-4 rounded-full font-bold text-xs shadow-sm transition-all
                        ${isCollected ? 'bg-slate-300 text-slate-500 cursor-not-allowed' :
                            !isAvailable() ? 'bg-slate-300 text-slate-500 cursor-not-allowed' :
                            status === "COPIED" ? 'bg-green-500 hover:bg-green-600 text-white' :
                            status === "ALREADY_OWNED" ? 'bg-blue-500 hover:bg-blue-600 text-white' :
                                'bg-orange-500 hover:bg-orange-600 text-white'}`}
                    title={isCollected ? "เก็บเรียบร้อย" : !isAvailable() ? "โปรโมชั่นนี้ไม่สามารถเก็บได้ในขณะนี้" : ""}
                >
                    {status === "LOADING" ? (
                        <Loader2 size={14} className="animate-spin" />
                    ) : isCollected ? (
                        "เก็บเรียบร้อย"
                    ) : !isAvailable() ? (
                        "ไม่สามารถเก็บได้"
                    ) : status === "COPIED" ? (
                        "เก็บแล้ว"
                    ) : status === "ALREADY_OWNED" ? (
                        "มีแล้ว"
                    ) : (
                        "เก็บโค้ด"
                    )}
                </Button>
            </div>
        </div>
    );
}