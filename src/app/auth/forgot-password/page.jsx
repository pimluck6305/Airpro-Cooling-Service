"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kanit, Inter } from 'next/font/google';
import { Mail, ArrowLeft, KeyRound, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '600', '700'] });
const inter = Inter({ subsets: ['latin'] });

export default function ForgotPasswordPage() {
    const [loading, setLoading] = useState(false);
    const [state, setState] = useState({ message: '', success: false });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setState({ message: '', success: false });

        const formData = new FormData(e.target);
        const email = formData.get('email');

        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const data = await res.json();

            if (!res.ok) {
                setState({ message: data.error || "ไม่พบข้อมูล", success: false });
            } else {
                setState({ message: data.email, success: true });
            }
        } catch (error) {
            setState({ message: "การเชื่อมต่อขัดข้อง", success: false });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden ${inter.className}`}>

            <div className="absolute inset-0 w-full h-full bg-[#FAFAFA]">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-100/40 rounded-full blur-[120px]" />
            </div>

            <div className="relative w-full max-w-[480px] p-6">
                <div className="bg-white/70 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-8 md:p-12 transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">

                    <div className="text-center mb-8">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-blue-50 to-cyan-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm ring-1 ring-blue-100/50">
                            <KeyRound size={28} strokeWidth={1.5} />
                        </div>
                        <h1 className={`${kanit.className} text-3xl font-semibold text-slate-800 mb-2`}>
                            ลืมรหัสผ่าน?
                        </h1>
                        <p className="text-slate-500 text-sm font-light leading-relaxed">
                            กรอกอีเมลของคุณเพื่อรับลิงก์สำหรับตั้งรหัสผ่านใหม่
                        </p>
                    </div>

                    {!state.success ? (
                        <form onSubmit={handleSubmit} className="space-y-6">

                            <div className="space-y-2">
                                <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400 pl-1">
                                    อีเมล
                                </label>
                                <div className="relative group">
                                    <Input
                                        name="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        className="h-12 pl-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white focus:border-blue-300 focus:ring-4 focus:ring-blue-500/5 transition-all duration-300 placeholder:text-slate-400"
                                        required
                                    />
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-300" size={18} />
                                </div>
                            </div>

                            {state.message && (
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50/80 border border-red-100 text-red-600 text-sm animate-in fade-in slide-in-from-top-2">
                                    <AlertCircle size={18} />
                                    <span>{state.message}</span>
                                </div>
                            )}

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium shadow-lg shadow-slate-200 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="animate-spin" size={18} />
                                        <span>กำลังส่งข้อมูล...</span>
                                    </div>
                                ) : "ส่งลิงก์กู้คืนรหัสผ่าน"}
                            </Button>
                        </form>
                    ) : (
                        <div className="text-center animate-in zoom-in-95 fade-in duration-500">
                            <div className="bg-green-50/50 border border-green-100 p-6 rounded-2xl mb-8">
                                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <CheckCircle2 size={24} />
                                </div>
                                <h3 className={`${kanit.className} text-lg font-medium text-green-800 mb-1`}>ส่งลิงก์สำเร็จ!</h3>
                                <p className="text-sm text-green-600/90 break-all">{state.message}</p>
                            </div>
                            <Link href="/auth/login">
                                <Button variant="outline" className="w-full h-12 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                                    ตกลง, กลับไปหน้าเข้าสู่ระบบ
                                </Button>
                            </Link>
                        </div>
                    )}

                    {!state.success && (
                        <div className="mt-8 text-center">
                            <Link href="/auth/login" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-600 transition-colors group">
                                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform duration-300" />
                                <span>ยกเลิก</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}