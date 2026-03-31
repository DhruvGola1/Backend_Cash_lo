"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { toast } from "sonner";
import UserSideNav from "@/components/navigation/userSideNav";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  // ⚠️ TESTING MODE - Change these values for testing
  // For production: use 15 * 60 * 1000 (15 minutes)
  // For testing: use 1 * 60 * 1000 (1 minute)
  const INACTIVITY_TIMEOUT = 60 * 60 * 1000; // 1 minute for testing
  // Token refresh interval should be less than inactivity timeout
  // For testing: use 30 * 1000 (30 seconds)
  const TOKEN_REFRESH_INTERVAL = 59 * 60 * 1000; // 30 seconds for testing

  // Update last activity time
  const updateActivity = () => {
    localStorage.setItem("lastActivity", Date.now().toString());
  };

  // Check if user is inactive
  const checkInactivity = () => {
    const lastActivity = localStorage.getItem("lastActivity");
    if (!lastActivity) return false;

    const timeSinceLastActivity = Date.now() - parseInt(lastActivity);
    return timeSinceLastActivity > INACTIVITY_TIMEOUT;
  };

  // Logout function
  const handleLogout = async () => {
    try {
      await api.post(`${BaseUrl}/logout`, {}, { withCredentials: true });
      localStorage.removeItem("accessToken");
      localStorage.removeItem("lastActivity");
      toast.info("You have been logged out due to inactivity");
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("lastActivity");
      router.push("/login");
    }
  };

  // Refresh access token
  const refreshToken = async () => {
    try {
      const response = await api.post(
        `${BaseUrl}/refresh-token`,
        {},
        { withCredentials: true },
      );

      if (response.data.status === "Success") {
        localStorage.setItem("accessToken", response.data.accessToken);
        updateActivity();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Token refresh failed:", error);
      return false;
    }
  };

  // Verify token on mount
  useEffect(() => {
    const verifyToken = async () => {
      const storedToken = localStorage.getItem("accessToken");

      if (!storedToken) {
        router.push("/login");
        return;
      }

      try {
        const response = await api.get(`${BaseUrl}/verify-token`, {
          withCredentials: true,
        });

        if (response.data.valid) {
          setToken(storedToken);
          updateActivity();
        } else {
          // Try to refresh token
          const refreshed = await refreshToken();
          if (!refreshed) {
            router.push("/login");
          } else {
            setToken(localStorage.getItem("accessToken"));
          }
        }
      } catch (error) {
        // Try to refresh token
        const refreshed = await refreshToken();
        if (!refreshed) {
          router.push("/login");
        } else {
          setToken(localStorage.getItem("accessToken"));
        }
      }
    };

    verifyToken();
  }, [router]);

  // Track user activity
  useEffect(() => {
    if (!token) return;

    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click",
    ];

    const handleActivity = () => {
      updateActivity();
    };

    // Add event listeners
    events.forEach((event) => {
      document.addEventListener(event, handleActivity);
    });

    // Cleanup
    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [token]);

  // Check inactivity and refresh token periodically
  useEffect(() => {
    if (!token) return;

    // Check inactivity every 10 seconds (for testing)
    // For production: use 60 * 1000 (1 minute)
    const inactivityCheck = setInterval(() => {
      if (checkInactivity()) {
        console.log("🚨 User inactive - logging out...");
        handleLogout();
      }
    }, 60 * 1000); // Check every 10 seconds for testing

    // Auto refresh token before expiry (if user is active)
    const tokenRefreshInterval = setInterval(async () => {
      if (!checkInactivity()) {
        const refreshed = await refreshToken();
        if (!refreshed) {
          handleLogout();
        }
      }
    }, TOKEN_REFRESH_INTERVAL);

    // Cleanup
    return () => {
      clearInterval(inactivityCheck);
      clearInterval(tokenRefreshInterval);
    };
  }, [token]);

  // Handle visibility change (tab switch)
  useEffect(() => {
    if (!token) return;

    const handleVisibilityChange = () => {
      if (!document.hidden && checkInactivity()) {
        handleLogout();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [token]);

  if (!token) {
    return null;
  }

  return (
    <div className="flex flex-col">
      {/* Sidebar */}
      <UserSideNav />

      {/* Main Content */}
      <div className="flex flex-col">
        {/* Top Navbar */}
        <div className="hidden lg:flex items-center justify-end w-full border h-14 px-6 bg-white">
          {/* Notification */}
          <button className="relative mr-6">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-1.4-1.4A2 2 0 0118 14V11a6 6 0 10-12 0v3c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 11-6 0h6z"
              />
            </svg>

            {/* Notification badge */}
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1">
              3
            </span>
          </button>

          {/* Profile */}
          <div className="flex items-center gap-3 cursor-pointer">
            <img
              src="https://i.pravatar.cc/40"
              alt="profile"
              className="w-8 h-8 rounded-full"
            />
            <button
              className="text-sm font-medium"
              onClick={() => router.push("/admin/settings/account")}
            >
              Admin
            </button>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 p-6">{children}</main>
      </div>
    </div>
  );
}
