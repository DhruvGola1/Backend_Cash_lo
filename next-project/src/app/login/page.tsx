"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { error } from "console";

export default function LoginPage() {
  const router = useRouter();

  // ── Login state ─────────────────────────
  const [formData, setFormData] = useState({ email: "", password: "" });

  // ── Forgot password state ───────────────
  const [forgotUser, setForgotUser] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [findEmail, setFindEmail] = useState(false);
  // ── Login ───────────────────────────────
  const handleLogin = async () => {
    try {
      if (!formData.email || !formData.password) {
        toast.error("Please enter email and password");
        return;
      }

      const response = await api.post(
        `${BaseUrl}/login`,
        { email: formData.email, password: formData.password },
        { withCredentials: true },
      );

      if (response.data.status === "Success") {
        toast.success(response.data.message);
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("lastActivity", Date.now().toString());
        router.push("/admin");
      } else {
        toast.warning(response.data.message);
      }
    } catch (error: any) {
      if (error.response) toast.warning(error.response.data.message);
    }
  };

  const handleBackToLogin = () => {
    setForgotUser(false);
    setForgotEmail("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const verifyEmail = async () => {
    try {
      const payload = {
        email: forgotEmail,
      };
      const res = await api.post(`${BaseUrl}/verifyEmail`, payload);
      if (res.data.status === "Success") {
        setFindEmail(true);
      } else {
        toast.error(res.data.message);
        setFindEmail(false);
      }
    } catch (error) {
      console.log(error);
      setFindEmail(false);
    }
  };

  const resetPassword = async () => {
    try {
      if (!newPassword || !confirmPassword) {
        toast.error("Please fill both password fields");
        return;
      }

      if (newPassword !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      const payload = {
        email: forgotEmail,
        password: newPassword,
      };

      const res = await api.post(`${BaseUrl}/resetPassword`, payload);

      if (res.data.status === "Success") {
        toast.success(res.data.message);
        handleBackToLogin();
      } else {
        toast.error(res.data.message);
      }
    } catch (error: any) {
      console.log(error);
      toast.error("Something went wrong");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center justify-center px-4 py-20">
        {/* ── Forgot Password Card ── */}
        {forgotUser ? (
          <Card className="w-full max-w-md border-border">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Reset Password</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <Button onClick={() => verifyEmail()}>Verify Email</Button>
              </div>
              {findEmail ? (
                <>
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Confirm Password</Label>
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button variant="outline" onClick={handleBackToLogin}>
                      Back to Login
                    </Button>

                    <Button onClick={resetPassword}>Update Password</Button>
                  </div>
                </>
              ) : (
                ""
              )}
            </CardContent>
          </Card>
        ) : (
          /* ── Login Card ── */
          <Card className="w-full max-w-md border-border">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Welcome Back</CardTitle>
              <p className="text-sm text-muted-foreground">
                Login to your Pocket Flow account
              </p>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="you@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label>Password</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="••••••••"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
              </div>

              <Button
                variant="ghost"
                onClick={() => setForgotUser(true)}
                className="cursor-pointer text-blue-500 hover:text-blue-700 p-0 hover:bg-transparent"
              >
                Forgot Password?
              </Button>

              <Button className="w-full" onClick={handleLogin}>
                Login
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link
                  href="/signup"
                  className="text-primary font-medium hover:underline"
                >
                  Sign up
                </Link>
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
