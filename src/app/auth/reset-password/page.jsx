"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kanit, Inter } from 'next/font/google';
import { Eye, EyeOff, Lock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '600', '700'] });
const inter = Inter({ subsets: ['latin'] });

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ success: false, message: "" });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) return setStatus({ success: false, message: "ลิงก์ไม่สมบูรณ์" });
        if (password !== confirmPassword) return setStatus({ success: false, message: "รหัสผ่านไม่ตรงกัน" });
        if (password.length < 6) return setStatus({ success: false, message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" });

        setLoading(true);
        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, newPassword: password }),
            });
            const data = await res.json();
            setStatus({ success: res.ok, message: res.ok ? data.message : (data.error || "เกิดข้อผิดพลาด") });
        } catch (error) {
            setStatus({ success: false, message: "การเชื่อมต่อขัดข้อง" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative w-full max-w-[480px] p-6">
            <div className="bg-white/70 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-8 md:p-12 transition-all">

                <div className="text-center mb-8">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-cyan-50 to-blue-50 rounded-2xl flex items-center justify-center text-cyan-600 mb-6 shadow-sm ring-1 ring-cyan-100/50">
                        <Lock size={28} strokeWidth={1.5} />
                    </div>
                    <h1 className={`${kanit.className} text-3xl font-semibold text-slate-800 mb-2`}>
                        ตั้งรหัสผ่านใหม่
                    </h1>
                    <p className="text-slate-500 text-sm font-light">
                        สร้างรหัสผ่านใหม่เพื่อเข้าใช้งานบัญชีของคุณ
                    </p>
                </div>

                {status.success ? (
                    <div className="text-center animate-in zoom-in-95 fade-in duration-500">
                        <div className="bg-green-50/50 border border-green-100 p-6 rounded-2xl mb-8">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                                <CheckCircle2 size={24} />
                            </div>
                            <h3 className={`${kanit.className} text-lg font-medium text-green-800 mb-1`}>เรียบร้อย!</h3>
                            <p className="text-sm text-green-600/90">{status.message}</p>
                        </div>
                        <Link href="/auth/login">
                            <Button className="w-full h-12 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 hover:shadow-lg transition-all">
                                เข้าสู่ระบบทันที
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-4">

                            <div className="space-y-2">
                                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 pl-1">รหัสผ่านใหม่</label>
                                <div className="relative group">
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="h-12 pr-10 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-cyan-300 focus:ring-4 focus:ring-cyan-500/5 transition-all duration-300"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-600 transition-colors focus:outline-none"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 pl-1">ยืนยันรหัสผ่าน</label>
                                <div className="relative group">
                                    <Input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="h-12 pr-10 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-cyan-300 focus:ring-4 focus:ring-cyan-500/5 transition-all duration-300"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-600 transition-colors focus:outline-none"
                                    >
                                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {status.message && (
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50/80 border border-red-100 text-red-600 text-sm animate-in fade-in slide-in-from-top-1">
                                <AlertCircle size={18} />
                                <span>{status.message}</span>
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-medium shadow-lg shadow-blue-500/20 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 mt-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={18} /> : "บันทึกรหัสผ่านใหม่"}
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <div className={`min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden ${inter.className}`}>
            <div className="absolute inset-0 w-full h-full bg-[#FAFAFA]">
                <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-cyan-100/40 rounded-full blur-[120px]" />
            </div>
            <Suspense fallback={<div className="text-slate-400 text-sm">กำลังโหลด...</div>}>
                <ResetPasswordForm />
            </Suspense>
        </div>
    );
}