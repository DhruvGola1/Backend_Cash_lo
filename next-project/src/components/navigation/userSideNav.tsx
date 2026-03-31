"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation"; // ← add useRouter
import {
  Menu,
  X,
  Home,
  User,
  Settings,
  LogOut,
  ChevronRight,
  Package,
  Shield,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; // ← add toast (same as login page)
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";

const userNavItems = [
  { label: "Home", path: "/admin", icon: Home, color: "text-blue-500" },
  {
    label: "Add Category",
    path: "/admin/electronicType",
    icon: Package,
    color: "text-blue-500",
  },
  {
    label: "Add Brand",
    path: "/admin/inventory",
    icon: Package,
    color: "text-blue-500",
  },
  {
    label: "Add Models",
    path: "/admin/models",
    icon: Package,
    color: "text-blue-500",
  },
  {
    label: "Add Storage",
    path: "/admin/modelsStorage",
    icon: Package,
    color: "text-blue-500",
  },
  {
    label: "Settings",
    icon: Settings,
    color: "text-slate-900",
    children: [
      {
        label: "Account",
        path: "/admin/settings/account",
        icon: User,
        color: "text-indigo-500",
      },
      // {
      //   label: "Security",
      //   path: "/users/settings/security",
      //   icon: Shield,
      //   color: "text-emerald-500",
      // },
      // {
      //   label: "Notifications",
      //   path: "/users/settings/notifications",
      //   icon: Bell,
      //   color: "text-yellow-500",
      // },
    ],
  },
];

const UserSideNav = () => {
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [logoutLoading, setLogoutLoading] = useState(false); // ← loading state
  const pathname = usePathname();
  const router = useRouter(); // ← router for redirect

  const isActive = (path: string) => {
    if (path === "/admin") return pathname === "/admin";
    return pathname === path || pathname.startsWith(path + "/");
  };

  const hasActiveChild = (children: { path: string }[]) =>
    children.some((child) => isActive(child.path));

  // ✅ Logout handler — mirrors exactly what login stored
  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      // Optional: call backend to invalidate refresh token / clear cookie
      await api.post(`${BaseUrl}/logout`, {}, { withCredentials: true });
    } catch (error) {
      // Even if backend call fails, clear local state and redirect
      console.log("Logout API error (non-blocking):", error);
    } finally {
      // Clear everything login stored
      localStorage.removeItem("accessToken");
      localStorage.removeItem("lastActivity");
      toast.success("Logged out successfully");
      router.push("/login");
      setLogoutLoading(false);
    }
  };

  return (
    <>
      {/* Mobile Toggle */}
      <div className="lg:hidden p-4 border-b flex justify-between items-center">
        <p>notification</p>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-64 bg-background border-r
          transform transition-transform duration-200
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="flex flex-col h-full min-h-0">
          <div className="p-5 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Admin Panel</h2>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-col h-full min-h-0">
            <nav className="flex-1 min-h-0 overflow-y-auto p-4">
              <ul className="space-y-1">
                {userNavItems.map((item) => {
                  const Icon = item.icon;
                  const hasChildren = !!item.children;
                  const active = item.path ? isActive(item.path) : false;
                  const parentActive =
                    hasChildren && hasActiveChild(item.children!);

                  return (
                    <li key={item.label}>
                      {item.path ? (
                        <Link
                          href={item.path}
                          onClick={() => setOpen(false)}
                          className={`
                            flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
                            transition-all duration-150
                            ${
                              active
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }
                          `}
                        >
                          <Icon
                            className={`h-4 w-4 flex-shrink-0 ${active ? "text-primary-foreground" : item.color}`}
                          />
                          {item.label}
                          {active && (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary-foreground/70" />
                          )}
                        </Link>
                      ) : (
                        <button
                          onClick={() =>
                            setOpenMenu(
                              openMenu === item.label ? null : item.label,
                            )
                          }
                          className={`
                            w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium
                            transition-all duration-150
                            ${
                              parentActive
                                ? "text-foreground bg-muted"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            }
                          `}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`h-4 w-4 ${parentActive ? "text-primary" : item.color}`}
                            />
                            {item.label}
                          </div>
                          <ChevronRight
                            size={16}
                            className={`transition-transform duration-300 ease-in-out ${openMenu === item.label ? "rotate-90" : "rotate-0"}`}
                          />
                        </button>
                      )}

                      {hasChildren && openMenu === item.label && (
                        <ul className="ml-7 mt-1 space-y-1">
                          {item.children!.map((sub) => {
                            const subActive = isActive(sub.path);
                            return (
                              <li key={sub.path}>
                                <Link
                                  href={sub.path}
                                  onClick={() => setOpen(false)}
                                  className={`
                                    flex items-center gap-2 px-3 py-1.5 text-sm rounded-md
                                    transition-all duration-150
                                    ${
                                      subActive
                                        ? "bg-primary/10 text-primary font-medium border-l-2 border-primary"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                    }
                                  `}
                                >
                                  <sub.icon
                                    className={`h-4 w-4 ${subActive ? "text-primary" : sub.color}`}
                                  />
                                  {sub.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* ✅ Footer with working logout */}
            <div className="p-4 border-t">
              <Button
                variant="ghost"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="w-full justify-start text-muted-foreground hover:text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
              >
                <LogOut className="mr-2 h-4 w-4 text-red-500" />
                {logoutLoading ? "Logging out..." : "Logout"}
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default UserSideNav;
