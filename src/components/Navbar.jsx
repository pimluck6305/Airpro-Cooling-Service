"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
    Search, ShoppingBag, User, LogOut, Package, ChevronDown,
    Snowflake, Menu, Heart, TicketPercent, Settings, MessageSquare, LayoutDashboard, Wrench // ✅ เพิ่มไอคอน Wrench
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Kanit } from 'next/font/google';
import { useRouter } from "next/navigation";

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [cartCount, setCartCount] = useState(0);
    const [isMounted, setIsMounted] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [pendingMessagesCount, setPendingMessagesCount] = useState(0);
    const menuRef = useRef(null);
    const router = useRouter();

    // 1. ฟังก์ชันดึงข้อมูลล่าสุดจาก API
    const fetchFreshUserData = useCallback(async () => {
        if (typeof window === "undefined") return;

        const userStr = localStorage.getItem("user");
        if (!userStr) {
            setCurrentUser(null);
            // Show local cart count for non-logged-in users
            const localCart = JSON.parse(localStorage.getItem("localCart") || "[]");
            const totalItems = localCart.reduce((sum, item) => sum + item.quantity, 0);
            setCartCount(totalItems);
            return;
        }

        const localUser = JSON.parse(userStr);
        setCurrentUser(localUser);

        try {
            const userId = localUser._id || localUser.id;
            const profileRes = await fetch(`/api/user/profile?userId=${userId}`);
            if (profileRes.ok) {
                const profileData = await profileRes.json();
                const freshUser = profileData.user || profileData;
                setCurrentUser(freshUser);
                localStorage.setItem("user", JSON.stringify(freshUser));
            }

            const cartRes = await fetch(`/api/cart?userId=${userId}`);
            const cartData = await cartRes.json();
            if (Array.isArray(cartData)) {
                const totalItems = cartData.reduce((sum, item) => sum + item.quantity, 0);
                setCartCount(totalItems);
            }

        } catch (error) {
            console.error("Failed to sync user data:", error);
        }
    }, []);

    // 2. useEffect ทำงานเมื่อโหลดหน้าเว็บ
    useEffect(() => {
        setIsMounted(true);
        fetchFreshUserData();
        fetchPendingMessagesCount();

        window.addEventListener("cart-updated", fetchFreshUserData);
        window.addEventListener("local-storage-update", fetchFreshUserData);

        // Poll for new messages every 30 seconds
        const interval = setInterval(() => {
            fetchPendingMessagesCount();
        }, 30000);

        return () => {
            window.removeEventListener("cart-updated", fetchFreshUserData);
            window.removeEventListener("local-storage-update", fetchFreshUserData);
            clearInterval(interval);
        };
    }, [fetchFreshUserData]);

    // ปิดเมนูเมื่อคลิกข้างนอก
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("localCart");
        setCurrentUser(null);
        setCartCount(0);
        setIsOpen(false);
        window.dispatchEvent(new Event("local-storage-update"));
        // ไปหน้า home และรีเฟรชหน้า
        window.location.href = "/";
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    const fetchPendingMessagesCount = async () => {
        try {
            const userStr = localStorage.getItem("user");
            if (!userStr) return;

            const user = JSON.parse(userStr);
            const userId = user._id || user.id;
            
            const res = await fetch(`/api/messages?userId=${userId}`, { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                const messages = Array.isArray(data.data) ? data.data : [];
                
                // Count messages with status 'new' or not replied
                const count = messages.filter(msg => 
                    msg.status === 'new' || (msg.status !== 'replied' && !msg.conversationClosed)
                ).length;
                setPendingMessagesCount(count);
            }
        } catch (error) {
            console.error('Error fetching pending messages:', error);
        }
    };

    return (
        <header className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 transition-all shadow-sm">
            <div className="max-w-7xl mx-auto flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-4">
                    <Link href="/" className="group flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:shadow-blue-200 transition-all">
                            <Snowflake size={24} />
                        </div>
                        <div className="flex flex-col">
                            <h1 className={`${kanit.className} text-2xl font-black tracking-tighter text-slate-900 leading-none`}>
                                Airpro<span className="text-blue-600">.</span>
                            </h1>
                            <p className={`${kanit.className} text-[10px] text-slate-500 font-medium tracking-widest uppercase`}>
                                Cooling Expert
                            </p>
                        </div>
                    </Link>
                </div>
                <nav className={`${kanit.className} hidden md:flex gap-8 text-sm font-medium text-slate-600`}>
                    {[
                        { name: 'หน้าแรก', href: '/' },
                        { name: 'สินค้าทั้งหมด', href: '/shop' },
                        { name: 'บริการล้าง/ซ่อม', href: '/services' },
                        { name: 'ติดต่อเรา', href: '/contact' },
                    ].map((item) => (
                        <div key={item.name} className="relative group">
                            <Link href={item.href} className="hover:text-blue-600 transition-colors relative py-2 flex items-center gap-1">
                                {item.name}
                                {item.submenu && <ChevronDown size={14} className="group-hover:rotate-180 transition-transform" />}
                                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                            {item.submenu && (
                                <div className="absolute left-0 mt-0 w-48 bg-white rounded-xl shadow-lg border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 z-50">
                                    {['เครื่องปรับอากาศ', 'อุปกรณ์เสริม', 'ชิ้นส่วนอะไหล่', 'ของใช้บ้าน'].map((cat) => (
                                        <Link key={cat} href={`/shop?category=${encodeURIComponent(cat)}`} className="block px-4 py-2 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                                            {cat}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </nav>
                <div className="flex items-center gap-3">
                    <div className="hidden lg:block relative group">
                        <form onSubmit={handleSearch} className="flex items-center">
                            <Input 
                                type="text" 
                                placeholder="ค้นหาสินค้า..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 h-10 w-[180px] bg-slate-50 border-slate-200 rounded-xl focus:bg-white focus:w-[240px] focus:ring-2 focus:ring-blue-100 transition-all duration-300 text-sm" 
                            />
                            <button type="submit" className="absolute left-3 top-1/2 -translate-y-1/2">
                                <Search className="h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                            </button>
                        </form>
                    </div>

                    <div className="flex items-center gap-2 pl-2 border-l border-slate-200 ml-2">
                        <Link href="/cart">
                            <button className="relative flex items-center justify-center hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-colors rounded-xl h-10 w-10">
                                <ShoppingBag size={20} />
                                {isMounted && cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] h-4 w-4 rounded-full flex items-center justify-center font-bold border-2 border-white shadow-sm animate-in zoom-in duration-300">
                                        {cartCount > 99 ? '99+' : cartCount}
                                    </span>
                                )}
                            </button>
                        </Link>
                        {isMounted && currentUser ? (
                            <div className="relative" ref={menuRef}>
                                <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 hover:bg-slate-50 p-1 pr-2 rounded-full transition-all outline-none border border-transparent hover:border-slate-200">
                                    <Avatar className="h-9 w-9 border border-slate-200">
                                        {currentUser.avatar ? (
                                            <AvatarImage src={currentUser.avatar} alt={currentUser.name} className="object-cover" />
                                        ) : null}
                                        <AvatarFallback className="bg-gradient-to-br from-blue-600 to-cyan-500 text-white text-xs font-bold uppercase">
                                            {currentUser.name ? currentUser.name.substring(0, 2) : "US"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <ChevronDown size={14} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isOpen && (
                                    <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
                                        <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center gap-3">
                                            <Avatar className="h-10 w-10 border border-slate-200">
                                                {currentUser.avatar ? (
                                                    <AvatarImage src={currentUser.avatar} alt={currentUser.name} className="object-cover" />
                                                ) : null}
                                                <AvatarFallback className="bg-white text-blue-600 text-sm font-bold border border-slate-100">
                                                    {currentUser.name ? currentUser.name.substring(0, 2).toUpperCase() : "US"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="overflow-hidden">
                                                <p className="font-bold text-slate-800 truncate text-sm">{currentUser.name}</p>
                                                <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                                            </div>
                                        </div>

                                        <div className="p-2 space-y-1">
                                            <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-700 rounded-xl transition-colors">
                                                <Settings size={16} /> ตั้งค่าบัญชี
                                            </Link>
                                            <Link href="/my-messages" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-purple-50 hover:text-purple-600 rounded-xl transition-colors relative group">
                                                <MessageSquare size={16} /> ข้อความของฉัน
                                                {isMounted && pendingMessagesCount > 0 && (
                                                    <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                                                        {pendingMessagesCount}
                                                    </span>
                                                )}
                                            </Link>

                                            <Link href="/orders-history" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-700 rounded-xl transition-colors">
                                                <Package size={16} /> ประวัติการสั่งซื้อ
                                            </Link>
                                            <Link href="/my-services" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-cyan-50 hover:text-cyan-600 rounded-xl transition-colors">
                                                <Wrench size={16} /> บริการของฉัน
                                            </Link>
                                            <Link href="/wishlist" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-pink-50 hover:text-pink-600 rounded-xl transition-colors">
                                                <Heart size={16} /> สินค้าที่ถูกใจ
                                            </Link>
                                            <Link href="/coupons" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-slate-600 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors">
                                                <TicketPercent size={16} /> คูปองของฉัน
                                            </Link>
                                        </div>

                                        {currentUser?.role === 'admin' && (
                                            <div className="p-2 border-t border-slate-100">
                                                <Link href="/admin" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors font-semibold">
                                                    <LayoutDashboard size={16} /> การจัดการ
                                                </Link>
                                            </div>
                                        )}

                                        <div className="p-2 border-t border-slate-100">
                                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors text-left">
                                                <LogOut size={16} /> ออกจากระบบ
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link href="/auth/login">
                                    <Button variant="ghost" className="text-sm font-medium text-slate-600 hover:text-blue-600 px-3 h-9 hidden sm:block">เข้าสู่ระบบ</Button>
                                </Link>
                                <Link href="/auth/register">
                                    <Button className="rounded-full bg-slate-900 text-white hover:bg-blue-600 text-xs px-5 h-9 transition-all shadow-md shadow-blue-200">สมัครสมาชิก</Button>
                                </Link>
                            </div>
                        )}
                        <button className="md:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-xl ml-1">
                            <Menu size={24} />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}