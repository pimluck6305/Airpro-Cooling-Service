"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ShoppingCart, Heart, ArrowLeft, Loader2,
    Package, User, TicketPercent, LogOut, Settings, ChevronRight, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kanit } from 'next/font/google';
import Navbar from "@/components/Navbar";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function WishlistPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [wishlistItems, setWishlistItems] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const router = useRouter();

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (!userStr) {
            router.push("/auth/login");
            return;
        }

        const user = JSON.parse(userStr);
        setCurrentUser(user);
        fetchWishlist(user._id || user.id);
    }, []);

    const fetchWishlist = async (userId) => {
        try {
            const res = await fetch(`/api/wishlist?userId=${userId}`);
            if (res.ok) {
                const data = await res.json();
                setWishlistItems(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error("Error fetching wishlist:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const removeItem = async (wishlistId) => {
        const prevItems = [...wishlistItems];
        setWishlistItems(prev => prev.filter(item => item.wishlistId !== wishlistId));

        try {
            const res = await fetch(`/api/wishlist?id=${wishlistId}`, { method: 'DELETE' });
            if (!res.ok) throw new Error("Failed to delete");
        } catch (error) {
            setWishlistItems(prevItems);
            alert("เกิดข้อผิดพลาดในการลบสินค้า");
        }
    };

    const addToCart = async (item) => {
        if (!currentUser) return;

        try {
            const res = await fetch('/api/cart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser._id || currentUser.id,
                    productId: item.id,
                    quantity: 1
                })
            });

            if (res.ok) {
                window.dispatchEvent(new Event("cart-updated"));
                removeItem(item.wishlistId);
            }
        } catch (error) {
            console.error("Add to cart failed", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("local-storage-update"));
        router.push("/");
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FBFCFE] pt-32 flex justify-center">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    return (
        <div className={`min-h-screen bg-[#FBFCFE] font-sans pb-20 ${kanit.className}`}>
            <Navbar />

            <div className="pt-28 lg:pt-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">สินค้าที่ถูกใจ</h1>
                        <p className="text-slate-500 mt-1">
                            {wishlistItems.length > 0
                                ? `คุณมี ${wishlistItems.length} รายการที่บันทึกไว้`
                                : "รายการสินค้าที่คุณชื่นชอบจะแสดงที่นี่"}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    <div className="lg:col-span-3 space-y-6">

                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden hidden lg:block">
                            <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-r from-blue-500 to-indigo-600 opacity-10"></div>
                            <div className="relative flex flex-col items-center mt-4">
                                <div className="w-20 h-20 mb-3 rounded-full p-1 bg-white shadow-sm">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-100 flex items-center justify-center text-slate-300 text-xl font-bold border border-slate-100">
                                        {currentUser?.avatar ? (
                                            <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            currentUser?.name ? currentUser.name.substring(0, 2).toUpperCase() : "US"
                                        )}
                                    </div>
                                </div>
                                <h2 className="font-bold text-slate-900 text-base">{currentUser?.name}</h2>
                                <p className="text-slate-500 text-xs mb-2">{currentUser?.email}</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-2">
                            <div className="space-y-1">
                                <button onClick={() => router.push('/profile')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Settings size={16} /></div>
                                        ข้อมูลส่วนตัว
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/orders-history')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-blue-600 transition-colors"><Package size={16} /></div>
                                        ประวัติการสั่งซื้อ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-500 shadow-sm"><Heart size={16} fill="currentColor" /></div>
                                        สินค้าที่ถูกใจ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
                                </button>

                                <button onClick={() => router.push('/coupons')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-orange-500 transition-colors"><TicketPercent size={16} /></div>
                                        คูปองของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/my-services')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-indigo-500 transition-colors"><Package size={16} /></div>
                                        บริการของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/my-messages')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-purple-500 transition-colors"><MessageSquare size={16} /></div>
                                        ข้อความ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>
                            </div>

                            <div className="h-px bg-slate-100 my-2 mx-4"></div>

                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 hover:bg-red-50 font-medium text-sm transition-colors">
                                <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500"><LogOut size={16} /></div>
                                ออกจากระบบ
                            </button>
                        </div>
                    </div>

                    <div className="lg:col-span-9">
                        {wishlistItems.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                {wishlistItems.map((item) => (
                                    <div key={item.wishlistId} className="group bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col relative">

                                        <div className="relative aspect-[4/3] overflow-hidden bg-slate-50">
                                            <Link href={`/product/${item.id}`} className="block w-full h-full p-6 flex items-center justify-center">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                                                />
                                                {!item.inStock && (
                                                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
                                                        <span className="bg-slate-900 text-white text-xs px-3 py-1 rounded-full font-medium">สินค้าหมด</span>
                                                    </div>
                                                )}
                                            </Link>

                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault(); 
                                                    removeItem(item.wishlistId);
                                                }}
                                                className="absolute top-3 right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center text-rose-500 hover:text-slate-400 hover:bg-slate-50 transition-colors shadow-sm z-10"
                                                title="เอาออกจากรายการที่ถูกใจ"
                                            >
                                                <Heart size={18} fill="currentColor" />
                                            </button>
                                        </div>

                                        <div className="p-5 flex flex-col flex-1">
                                            <div className="mb-4">
                                                <Link href={`/products/${item.id}`} className="hover:underline hover:text-blue-600 transition-colors">
                                                    <h3 className="font-bold text-slate-800 line-clamp-2 mb-1 h-12 leading-tight">{item.name}</h3>
                                                </Link>
                                                <p className="text-blue-600 font-bold text-lg">฿{Number(item.price).toLocaleString()}</p>
                                            </div>

                                            <div className="mt-auto pt-4 border-t border-slate-50">
                                                <Button
                                                    className="w-full rounded-xl gap-2 hover:bg-blue-600 h-11 shadow-sm shadow-blue-100"
                                                    disabled={!item.inStock}
                                                    onClick={() => addToCart(item)}
                                                    variant={item.inStock ? "default" : "secondary"}
                                                >
                                                    <ShoppingCart size={18} />
                                                    {item.inStock ? "เพิ่มลงตะกร้า" : "สินค้าหมด"}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-500 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                                <div className="w-24 h-24 bg-rose-50 text-rose-300 rounded-full flex items-center justify-center mb-6">
                                    <Heart size={48} fill="currentColor" />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">ยังไม่มีสินค้าที่ถูกใจ</h2>
                                <p className="text-slate-500 mb-8 max-w-md px-6">
                                    กดหัวใจที่สินค้าที่คุณสนใจเพื่อเก็บไว้ดูภายหลัง หรือรอโปรโมชั่นดีๆ จากทางร้าน
                                </p>
                                <Link href="/">
                                    <Button className="rounded-xl px-8 h-12 bg-slate-900 hover:bg-blue-600 transition-colors shadow-lg shadow-slate-200">
                                        เลือกชมสินค้า
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}