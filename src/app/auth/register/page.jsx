"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kanit, Inter } from 'next/font/google';
import { Eye, EyeOff, Wind, Loader2, User, Mail, Phone, Lock } from 'lucide-react';

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600', '700'] });
const inter = Inter({ subsets: ['latin'] });

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: `${formData.firstName} ${formData.lastName}`.trim(),
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      address: ""
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "เกิดข้อผิดพลาด");
        setLoading(false);
        return;
      }

      alert("สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ");
      router.push("/auth/login");
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อ");
      setLoading(false);
    }
  };

  return (
    <div className={`w-full min-h-screen flex items-center justify-center bg-[#F8F9FC] p-4 relative overflow-hidden ${inter.className}`}>

      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-400/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-400/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="bg-white w-full max-w-[550px] rounded-[2.5rem] shadow-2xl shadow-slate-200/60 p-8 sm:p-12 relative z-10 border border-white/50 my-8">

        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
              <Wind size={24} />
            </div>
            <span className={`${kanit.className} text-3xl font-bold text-slate-800 tracking-tight`}>
              Airpro.
            </span>
          </div>

          <h2 className={`${kanit.className} text-2xl font-semibold text-slate-600`}>
            สร้างบัญชีใหม่
          </h2>
          <p className={`${kanit.className} text-slate-400 font-light mt-2 text-sm`}>
            กรอกข้อมูลเพื่อเริ่มต้นใช้งานและรับสิทธิพิเศษ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400 ml-1`}>ชื่อจริง</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
                <Input
                  name="firstName"
                  placeholder="สมชาย"
                  required
                  onChange={handleChange}
                  className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400 ml-1`}>นามสกุล</label>
              <Input
                name="lastName"
                placeholder="ใจดี"
                required
                onChange={handleChange}
                className="h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400 ml-1`}>อีเมล</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
              <Input
                name="email"
                type="email"
                placeholder="name@example.com"
                required
                onChange={handleChange}
                className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400 ml-1`}>เบอร์โทรศัพท์</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
              <Input
                name="phone"
                type="tel"
                placeholder="081-234-5678"
                required
                onChange={handleChange}
                className="pl-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className={`${kanit.className} text-xs font-bold uppercase tracking-wider text-slate-400 ml-1`}>รหัสผ่าน</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
              <Input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                required
                onChange={handleChange}
                className="pl-10 pr-10 h-11 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 focus:outline-none transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className={`w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-base shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] mt-4 ${kanit.className}`}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin" size={20} />
                <span>กำลังบันทึก...</span>
              </div>
            ) : 'สมัครสมาชิก'}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className={`${kanit.className} text-sm text-slate-500`}>
            มีบัญชีสมาชิกอยู่แล้ว?{" "}
            <Link href="/auth/login" className="font-bold text-blue-600 hover:text-blue-700 hover:underline transition-all">
              เข้าสู่ระบบ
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