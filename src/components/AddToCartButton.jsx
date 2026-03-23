"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Loader2, Check } from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { useToast } from "@/context/ToastContext";

export default function AddToCartButton({ product }) {
    const router = useRouter();
    const { success, error } = useToast();
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false); 

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Check stock first
        if (product.stock <= 0) {
            error("สินค้าหมดสต็อก");
            setLoading(false);
            return;
        }

        setLoading(true);

        const userStr = localStorage.getItem("user");
        if (!userStr) {
            // Add to local cart without login
            const localCart = JSON.parse(localStorage.getItem("localCart") || "[]");
            const existingItem = localCart.find(item => item.id === product._id);
            
            if (existingItem) {
                if (existingItem.quantity >= product.stock) {
                    error(`สินค้ามีจำกัด ${product.stock} ชิ้น`);
                    setLoading(false);
                    return;
                }
                existingItem.quantity += 1;
            } else {
                localCart.push({
                    id: product._id,
                    name: product.name,
                    price: product.price,
                    sale_price: product.sale_price,
                    image: product.image,
                    stock: product.stock,
                    quantity: 1
                });
            }
            
            localStorage.setItem("localCart", JSON.stringify(localCart));
            setIsSuccess(true);
            window.dispatchEvent(new Event("cart-updated"));
            
            // Show message and redirect to login
            setTimeout(() => {
                if (confirm("กรุณาเข้าสู่ระบบเพื่อชำระเงิน")) {
                    router.push("/auth/login?redirect=/cart&hasLocalCart=true");
                }
            }, 1500);
            setLoading(false);
            return;
        }

        const user = JSON.parse(userStr);

        try {
            const payload = {
                userId: user._id || user.id,
                productId: product._id,
                quantity: 1 
            };
            const res = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setIsSuccess(true);
                success("เพิ่มสินค้าเรียบร้อย");
                router.refresh();
                window.dispatchEvent(new Event("cart-updated"));
                setTimeout(() => { setIsSuccess(false); }, 2000);
            } else {
                let errorMsg = "เกิดข้อผิดพลาด ไม่สามารถเพิ่มสินค้าได้";
                try {
                    const errorData = await res.json();
                    console.error("Cart API error:", res.status, errorData);
                    errorMsg = errorData.error || errorMsg;
                } catch {
                    console.error("Cart API error status:", res.status);
                }
                error(errorMsg);
            }

        } catch (error) {
            console.error("Error adding to cart:", error);
            error("เกิดข้อผิดพลาดในการเชื่อมต่อ");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            onClick={handleAddToCart}
            disabled={loading || isSuccess || product.stock <= 0}
            className={`w-full h-14 rounded-2xl font-bold text-base transition-all shadow-lg shadow-slate-900/20 flex items-center justify-center gap-3
                ${product.stock <= 0
                    ? "bg-slate-300 hover:bg-slate-300 text-slate-500 cursor-not-allowed"
                    : isSuccess
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-slate-950 hover:bg-slate-800 text-white"
                }`}
        >
            {loading ? (
                <Loader2 className="animate-spin" size={20} />
            ) : isSuccess ? (
                <Check size={20} />
            ) : (
                <ShoppingCart size={20} />
            )}

            {product.stock <= 0 ? "สินค้าหมด" : loading ? "กำลังเพิ่ม..." : isSuccess ? "เพิ่มเรียบร้อย" : "หยิบใส่ตะกร้า"}
        </Button>
    );
}