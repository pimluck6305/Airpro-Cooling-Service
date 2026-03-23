"use client"

import * as React from "react"
import Link from 'next/link'
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard, BarChart3, ShoppingCart, Package,
  TicketPercent, Users, ShieldCheck, LogOut,
  Settings, Layers, Box, ChevronRight, Snowflake,
  Image as ImageIcon,
  MessageSquare
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { Kanit } from 'next/font/google'

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '500', '600'] })

const data = {
  navGroups: [
    {
      label: "ภาพรวมและรายงาน",
      items: [
        { title: "แดชบอร์ด", url: "/admin", icon: LayoutDashboard },
        {title: "รายงานการขาย",url: "#",icon: BarChart3 },
      ],
    },
    {
      label: "จัดการร้านค้า",
      items: [
        { title: "รายการสั่งซื้อ", url: "/admin/orders", icon: ShoppingCart },
        { title: "จัดการสินค้า", url: "/admin/products", icon: Package },
        { title: "ข้อความจากลูกค้า", url: "/admin/messages", icon: MessageSquare },
        { title: "โปรโมชั่น/คูปอง", url: "/admin/promotions", icon: TicketPercent },
        { title: "จัดการแบนเนอร์", url: "/admin/banners", icon: ImageIcon },
      ],
    },
    {
      label: "ตั้งค่าระบบ",
      items: [
        { title: "ตั้งค่าข้อมูลร้าน", url: "/admin/settings", icon: Settings },
        { title: "จัดการแอดมิน", url: "/admin/admins", icon: ShieldCheck },
        { title: "จัดการลูกค้า", url: "/admin/users", icon: Users },
      ],
    },
  ],
}

export function AppSidebar({ user, onLogout, ...props }) {
  const pathname = usePathname()
  const router = useRouter()
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  const handleSignOut = () => {
    if (onLogout) {
      onLogout();
    } else {
      if (confirm("ยืนยันการออกจากระบบ?")) {
        localStorage.removeItem("user");
        router.push("/auth/login");
      }
    }
  }

  return (
    <Sidebar variant="inset" collapsible="icon" {...props} className={`${kanit.className} border-none`}>
      <SidebarHeader className={`py-8 transition-all duration-300 ${isCollapsed ? "px-2" : "px-5"}`}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="h-auto hover:bg-transparent px-0 select-none" asChild>
              <Link href="/admin">
                <div className="flex items-center gap-4">
                  <div className={`
                    flex aspect-square items-center justify-center rounded-[1.2rem] 
                    bg-gradient-to-br from-[#00A3FF] to-[#0057FF] text-white shadow-lg shadow-blue-500/30
                    transition-all duration-500 ${isCollapsed ? "size-10" : "size-12"}
                  `}>
                    <Snowflake className={`${isCollapsed ? "size-6" : "size-7"}`} fill="currentColor" />
                  </div>
                  {!isCollapsed && (
                    <div className="flex flex-col gap-0 animate-in fade-in slide-in-from-left-4 duration-500">
                      <span className="text-2xl font-black text-[#0F172A] tracking-tighter leading-none">
                        Airpro<span className="text-[#0057FF]">.</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1.5">
                        Admin Expert
                      </span>
                    </div>
                  )}
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-3 gap-1 scrollbar-hide">
        {data.navGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-2">
            {!isCollapsed && (
              <SidebarGroupLabel className="px-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-3">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.url || item.items?.some(sub => pathname === sub.url)

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        isActive={isActive}
                        className={`
                          h-11 px-4 rounded-xl transition-all duration-300 relative group
                          ${isActive ? 'bg-blue-50/80 text-blue-600 font-semibold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}
                        `}
                      >
                        <Link href={item.url}>
                          <item.icon className={`size-5 transition-transform duration-300 ${isActive ? 'scale-110 text-blue-600' : 'group-hover:scale-110'}`} />
                          <span className="ml-3 text-[14px]">{item.title}</span>
                          {item.items && <ChevronRight className={`ml-auto size-4 opacity-40 transition-transform ${isActive ? 'rotate-90' : ''}`} />}
                          {isActive && !isCollapsed && (
                            <div className="absolute left-0 w-1 h-5 bg-blue-600 rounded-r-full" />
                          )}
                        </Link>
                      </SidebarMenuButton>

                      {item.items?.length && isActive && !isCollapsed && (
                        <SidebarMenuSub className="ml-9 border-l border-slate-100 py-1 mt-1 space-y-1 animate-in slide-in-from-top-2 duration-300">
                          {item.items.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={pathname === subItem.url}
                                className={`rounded-lg px-4 h-9 text-[13px] transition-colors ${pathname === subItem.url ? 'text-blue-600 font-medium' : 'text-slate-400 hover:text-slate-700'}`}
                              >
                                <Link href={subItem.url}>{subItem.title}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 bg-transparent mt-auto">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleSignOut}
              className="w-full justify-start gap-4 h-12 px-4 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all duration-300 border border-transparent hover:border-red-100/50"
            >
              <div className="size-8 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                <LogOut className="size-4" />
              </div>
              {!isCollapsed && (
                <div className="flex flex-col items-start leading-tight">
                  <span className="text-sm font-bold uppercase tracking-tight">Logout</span>
                  <span className="text-[10px] opacity-50">ออกจากระบบ</span>
                </div>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}