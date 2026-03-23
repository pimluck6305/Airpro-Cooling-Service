"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kanit, Inter } from 'next/font/google';
import { Eye, EyeOff, Wind, Loader2, Lock, Mail, ArrowLeft } from 'lucide-react';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });
const inter = Inter({ subsets: ['latin'] });

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.error || "เข้าสู่ระบบไม่สำเร็จ");
                setLoading(false);
                return;
            }

            localStorage.setItem("user", JSON.stringify(data.user));

            // Migrate local cart to database if coming from cart page
            const hasLocalCart = searchParams.get("hasLocalCart") === "true";
            if (hasLocalCart) {
                const localCart = JSON.parse(localStorage.getItem("localCart") || "[]");
                if (localCart.length > 0) {
                    try {
                        const userId = data.user._id || data.user.id;
                        for (const item of localCart) {
                            await fetch("/api/cart", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    userId: userId,
                                    productId: item.id,
                                    quantity: item.quantity
                                })
                            });
                        }
                        localStorage.removeItem("localCart");
                    } catch (error) {
                        console.error("Error migrating cart:", error);
                    }
                }
            }

            // Determine redirect path
            const redirectPath = searchParams.get("redirect") || (data.user.role === 'admin' ? "/admin" : "/");
            
            router.push(redirectPath);
            router.refresh();

        } catch (error) {
            alert("เกิดข้อผิดพลาดในการเชื่อมต่อ");
            setLoading(false);
        }
    };

    if (!isMounted) return null;

    return (
        <div className={`w-full min-h-screen flex items-center justify-center bg-[#F8F9FC] p-4 relative overflow-hidden ${inter.className}`}>

            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-400/20 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-400/20 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="bg-white w-full max-w-[480px] rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-8 sm:p-12 relative z-10 border border-white/50">

                <div className="text-center mb-10">
                    <div className="flex items-start mb-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className={`${kanit.className} flex items-center gap-1 text-sm text-slate-500 hover:text-blue-600 transition-colors`}
                        >
                            <ArrowLeft size={16} /> กลับ
                        </button>
                    </div>
                    <div className="flex items-center justify-center gap-3 mb-8">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
                            <Wind size={24} />
                        </div>
                        <span className={`${kanit.className} text-3xl font-bold text-slate-800 tracking-tight`}>
                            Airpro.
                        </span>
                    </div>

                    <h2 className={`${kanit.className} text-2xl font-semibold text-slate-600`}>
                        ยินดีต้อนรับ
                    </h2>
                    <p className={`${kanit.className} text-slate-400 font-light mt-2`}>
                        เข้าสู่ระบบเพื่อจัดการข้อมูลของคุณ
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="space-y-2">
                        <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400 ml-1`}>อีเมล</label>
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                <Mail size={20} />
                            </div>
                            <Input
                                name="email"
                                type="email"
                                placeholder="name@example.com"
                                required
                                onChange={handleChange}
                                className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium text-slate-800 placeholder:text-slate-400/80"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between ml-1">
                            <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400`}>รหัสผ่าน</label>
                        </div>
                        <div className="relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                <Lock size={20} />
                            </div>
                            <Input
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                required
                                onChange={handleChange}
                                className="pl-12 pr-12 h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium text-slate-800 placeholder:text-slate-400/80"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        <div className="flex justify-end pt-1">
                            <Link href="/auth/forgot-password" className={`${kanit.className} text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors hover:underline`}>
                                ลืมรหัสผ่าน?
                            </Link>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className={`w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-base shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] mt-2 ${kanit.className}`}
                    >
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="animate-spin" size={20} />
                                <span>กำลังตรวจสอบ...</span>
                            </div>
                        ) : 'เข้าสู่ระบบ'}
                    </Button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                    <p className={`${kanit.className} text-sm text-slate-500`}>
                        ยังไม่มีบัญชีสมาชิก?{" "}
                        <Link href="/register" className="font-bold text-blue-600 hover:text-blue-700 hover:underline transition-all">
                            สมัครสมาชิกใหม่
                        </Link>
                    </p>
                </div>
            </div>

            <div className="absolute bottom-6 text-xs text-slate-400 font-light">
                © 2024 Airpro Service System
            </div>
        </div>
    );
}