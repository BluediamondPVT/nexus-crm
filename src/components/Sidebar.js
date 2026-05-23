"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  LayoutDashboard,
  Receipt, // Naya icon import kiya Bills ke liye
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  // 🔥 Naya route "Bills" yahan add kiya hai
  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Bills", href: "/dashboard/bills", icon: Receipt },
  ];

  // Logout Function
  const handleLogout = () => {
    // 1. Browser se JWT token wali cookie uda do
    Cookies.remove("token");

    // 2. User ko turant login page pe redirect kar do
    router.push("/login");
  };

  return (
    <div className="hidden md:flex flex-col w-64 bg-white border-r min-h-screen">
      <div className="h-16 flex items-center px-6 border-b">
        <h1 className="text-2xl font-bold tracking-tighter text-gray-900">
          Nexus<span className="text-blue-600">CRM</span>
        </h1>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          // Exact match ya sub-routes (jaise /dashboard/bills/new) ko active dikhane ke liye check
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link key={item.name} href={item.href}>
              <span
                className={`flex items-center px-3 py-2.5 mt-1 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t">
        <button
          onClick={handleLogout}
          className="flex items-center cursor-pointer w-full px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
}
