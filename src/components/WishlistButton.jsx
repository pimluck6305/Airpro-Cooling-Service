"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/context/ToastContext";

export default function WishlistButton({ productId }) {
    const { success, error } = useToast();
    const [isLiked, setIsLiked] = useState(false);
    const [loading, setLoading] = useState(false);

    // Convert productId to string
    const productIdStr = productId?.toString() || "";

    // เช็คสถานะตอนโหลดหน้าเว็บ
    useEffect(() => {
        const checkStatus = async () => {
            const userStr = localStorage.getItem("user");
            if (!userStr || !productIdStr) return;

            const user = JSON.parse(userStr);
            try {
                const res = await fetch(`/api/wishlist?userId=${user._id || user.id}&productId=${productIdStr}`);
                const data = await res.json();
                setIsLiked(data.liked);
            } catch (error) {
                console.error("Failed to check wishlist status");
            }
        };
        checkStatus();
    }, [productIdStr]);

    const handleToggle = async () => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            error("กรุณาเข้าสู่ระบบก่อนกดถูกใจ");
            return;
        }

        const user = JSON.parse(userStr);
        setLoading(true);

        try {
            const res = await fetch("/api/wishlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user._id || user.id, productId: productIdStr }),
            });

            if (res.ok) {
                const data = await res.json();
                setIsLiked(data.liked);
                success(data.liked ? "เพิ่มลงรายการถูกใจแล้ว" : "ลบออกจากรายการถูกใจแล้ว");
            } else {
                error("เกิดข้อผิดพลาด");
            }
        } catch (error) {
            console.error("Error:", error);
            error("เกิดข้อผิดพลาด");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            variant="outline"
            size="icon"
            onClick={handleToggle}
            disabled={loading}
            className={`h-14 w-14 rounded-2xl border-slate-200 transition-all shrink-0 
        ${isLiked
                    ? "bg-pink-50 text-pink-500 border-pink-200 hover:bg-pink-100"
                    : "hover:bg-slate-50 hover:text-slate-600"
                }`}
        >
            <Heart size={24} className={isLiked ? "fill-current" : ""} />
        </Button>
    );
}