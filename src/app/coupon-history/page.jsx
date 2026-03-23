"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    TicketPercent, Clock, Loader2, ShoppingBag,
    Package, Heart, User, LogOut, Settings, ChevronRight, Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kanit } from 'next/font/google';
import Navbar from "@/components/Navbar";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function CouponHistoryPage() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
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
        fetchCouponHistory(user._id || user.id);
    }, [router]);

    const fetchCouponHistory = async (userId) => {
        try {
            const res = await fetch(`/api/coupon-usage?userId=${userId}`);
            if (res.ok) {
                const data = await res.json();
                const historyList = Array.isArray(data) ? data : (data.data ? data.data : []);
                setHistory(historyList);
            }
        } catch (error) {
            console.error("Error fetching coupon history:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("local-storage-update"));
        router.push("/");
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('th-TH', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    if (loading) {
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
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">ประวัติการใช้คูปอง</h1>
                        <p className="text-slate-500 mt-1">
                            {history.length > 0
                                ? `คุณใช้คูปองไปแล้ว ${history.length} ครั้ง`
                                : "ยังไม่มีประวัติการใช้คูปอง"}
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

                                <button onClick={() => router.push('/wishlist')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-rose-500 transition-colors"><Heart size={16} /></div>
                                        สินค้าที่ถูกใจ
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button onClick={() => router.push('/coupons')} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-medium text-sm transition-all group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-500 group-hover:text-orange-500 transition-colors"><TicketPercent size={16} /></div>
                                        คูปองของฉัน
                                    </div>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500" />
                                </button>

                                <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 text-slate-900 font-bold text-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-600 shadow-sm"><Clock size={16} /></div>
                                        ประวัติการใช้คูปอง
                                    </div>
                                    <ChevronRight size={16} className="text-slate-400" />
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

                        {history.length > 0 ? (
                            <div className="space-y-4">
                                {history.map((item, index) => (
                                    <div key={item._id || index} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                                        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center text-white shrink-0">
                                                    <TicketPercent size={24} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-slate-900 text-lg">{item.code}</p>
                                                    <p className="text-sm text-slate-500 mt-1">ส่วนลด: <span className="font-semibold text-slate-700">฿{item.discountAmount?.toLocaleString() || '0'}</span></p>
                                                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                                                        <Calendar size={14} />
                                                        <span>{formatDate(item.usedAt)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {item.orderId && (
                                                <Link href={`/my-orders/orders/${item.orderId}`}>
                                                    <Button variant="outline" size="sm" className="rounded-lg">
                                                        ดูคำสั่งซื้อ
                                                    </Button>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[2rem] border border-slate-100 shadow-sm px-4">
                                <div className="w-24 h-24 bg-blue-50 text-blue-400 rounded-full flex items-center justify-center mb-6">
                                    <Clock size={48} />
                                </div>
                                <h2 className="text-xl font-bold text-slate-800 mb-2">ยังไม่มีประวัติการใช้คูปอง</h2>
                                <p className="text-slate-500 mb-8 max-w-sm px-4">
                                    คุณยังไม่ได้ใช้คูปองใดๆ ลองไปเลือกสินค้าและใช้คูปองส่วนลดในการสั่งซื้อครั้งถัดไป
                                </p>
                                <Link href="/coupons">
                                    <Button className="rounded-xl px-8 h-12 bg-slate-900 hover:bg-blue-600 gap-2 shadow-lg shadow-slate-200 transition-all">
                                        <TicketPercent size={18} /> ไปเลือกคูปอง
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
