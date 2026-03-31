"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { LoaderPinwheel } from "@/components/Icons/LoaderPinwheel";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { DialogTitle } from "@radix-ui/react-dialog";

import { useEffect, useState } from "react";
import { User } from "../Icons/User";
import { HomeAnimate } from "../Icons/HomeAnimate";
import { ContactAnimate } from "../Icons/ContactAnimate";
import { BaseUrl } from "@/lib/url";
import api from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation"; // ✅

export default function Sidebar() {
  const router = useRouter();
  const [setvic, setSetvic] = useState(false);
  const [userIcon, setUserIcon] = useState(false);
  const [homeSetIcon, setHomeSetIcon] = useState(false);
  const [phoneAnimate, setPhoneAnimate] = useState(false);
  const handleLogout = async () => {
    try {
      await api.post(`${BaseUrl}/logout`, {}, { withCredentials: true });
      localStorage.removeItem("accessToken");
      localStorage.removeItem("lastActivity");
      toast.success("Logged out successfully");
      router.push("/login");
    } catch (error) {
      console.log(error);
      // Even if API call fails, clear local storage and redirect
      localStorage.removeItem("accessToken");
      localStorage.removeItem("lastActivity");
      router.push("/login");
    }
  };
  return (
    <nav className="flex items-center justify-between  px-4 border-b bg-white">
      <Link href="/" className="text-xl font-semibold">
        MyApp
      </Link>

      <div className="hidden md:flex items-center ">
        <Button>
          <Link
            href="/"
            className="flex items-center -mr-1"
            onMouseLeave={() => {
              setHomeSetIcon(false);
            }}
            onMouseEnter={() => {
              setHomeSetIcon(true);
            }}
          >
            Home
            <HomeAnimate trigger={homeSetIcon} />
          </Link>
        </Button>

        <Button>
          <Link
            href="/services"
            onMouseEnter={() => setSetvic(true)}
            onMouseLeave={() => setSetvic(false)}
            className="flex items-center -mr-2"
          >
            Services
            <LoaderPinwheel trigger={setvic} />
          </Link>
        </Button>

        <Button>
          <Link
            href="/about"
            className="flex items-center -mr-2"
            onMouseEnter={() => {
              setUserIcon(true);
            }}
            onMouseLeave={() => {
              setUserIcon(false);
            }}
          >
            About
            <User trigger={userIcon} />
          </Link>
        </Button>

        <Button>
          <Link
            href="/contact"
            className="flex items-center -mr-1"
            onMouseEnter={() => {
              setPhoneAnimate(true);
            }}
            onMouseLeave={() => {
              setPhoneAnimate(false);
            }}
          >
            Contact
            <ContactAnimate trigger={phoneAnimate} />
          </Link>
        </Button>
        <Button onClick={handleLogout}>Logout</Button>
      </div>

      <Sheet>
        <SheetTrigger className="md:hidden">
          <Menu className="w-6 h-6" />
        </SheetTrigger>

        <SheetContent side="left" className="w-64 transition-transform">
          <VisuallyHidden>
            <DialogTitle>Mobile Menu</DialogTitle>
          </VisuallyHidden>

          <div className="flex flex-col gap-6 mt-10 text-lg m-2">
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <Link href="/services" className="hover:text-secondory">
              Services
            </Link>
            <Link href="/about" className="hover:text-primary">
              About
            </Link>
            <Link href="/contact">
              <Button className="w-full">Contact</Button>
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
