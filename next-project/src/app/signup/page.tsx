"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import PublicNav from "@/components/navigation/PublicNav";
import { useState } from "react";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { toast } from "sonner";

interface LoginData {
  name: string;
  phone: string;
  email: string;
  password: string;
  city: string;
  address: string;
}

export default function SignupPage() {
  const [formData, setFormData] = useState<LoginData>({
    name: "",
    phone: "",
    email: "",
    password: "",
    city: "",
    address: "",
  });

  const validation = () => {
    if (!formData.name.trim()) {
      toast.error("Please Enter Your Name");
      return false;
    }
    if (!formData.phone.trim()) {
      toast.error("Please Enter Your Phone Number");
      return false;
    }
    if (formData.phone.length > 10) {
      toast.error("Number Should be 10 Digits");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("Please Enter Your Email id");
      return;
    }
    const emailRegix = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegix.test(formData.email)) {
      toast.error("Please Enter Valid Email");
      return;
    }

    if (!formData.password) {
      toast.error("Please Enter Your Password");
      return;
    }
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;

    if (!passwordRegex.test(formData.password)) {
      toast.error(
        "Password must contain:\n• 1 lowercase\n• 1 uppercase\n• 1 number\n• 1 special character\n• Minimum 8 characters",
      );
      return;
    }

    if (!formData.city.trim()) {
      toast.error("Please Enter Your City");
      return;
    }
    if (!formData.address.trim()) {
      toast.error("Please Enter Your Address");
      return false;
    }

    return true;
  };

  const handleSubmitSignUpForm = async () => {
    if (!validation()) return;
    try {
      const signFormData = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        city: formData.city,
        address: formData.address,
      };

      const payload = signFormData;
      const response = await api.post(`${BaseUrl}/signup`, payload);
      if (response.data.status === "Success") {
        toast.success(response.data.message);
        setFormData({
          name: "",
          phone: "",
          email: "",
          password: "",
          city: "",
          address: "",
        });
      }
    } catch (error: any) {
      console.log(error);
      if (error.response) {
        toast.warning(error.response.data.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      <div className="flex items-center justify-center px-4 py-20">
        <Card className="w-full max-w-md border-border">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <p className="text-sm text-muted-foreground">
              Start managing your accounts with Pocket Flow
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={formData.name}
                placeholder="John Doe"
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone No *</Label>
              <Input
                type="number"
                inputMode="numeric"
                maxLength={10}
                id="phone"
                value={formData.phone}
                placeholder="+91 7575443232"
                onChange={(e) => {
                  setFormData({ ...formData, phone: e.target.value });
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                placeholder="you@example.com"
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                placeholder="••••••••"
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                type="city"
                placeholder="Ex- Agra"
                value={formData.city}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    city: e.target.value,
                  });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                type="address"
                placeholder="address"
                value={formData.address}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    address: e.target.value,
                  });
                }}
              />
            </div>

            <Button className="w-full" onClick={handleSubmitSignUpForm}>
              Create Account
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-primary font-medium hover:underline"
              >
                Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
