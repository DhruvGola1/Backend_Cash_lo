"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Home,
  Lock,
  Pencil,
  X,
  Check,
  Loader2,
} from "lucide-react";

interface AdminData {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
}

const fieldConfig = [
  {
    key: "name",
    label: "Full Name",
    icon: User,
    type: "text",
    placeholder: "John Doe",
  },
  {
    key: "phone",
    label: "Phone",
    icon: Phone,
    type: "tel",
    placeholder: "9876543210",
  },
  {
    key: "email",
    label: "Email",
    icon: Mail,
    type: "email",
    placeholder: "you@example.com",
  },
  {
    key: "city",
    label: "City",
    icon: MapPin,
    type: "text",
    placeholder: "Agra",
  },
  {
    key: "address",
    label: "Address",
    icon: Home,
    type: "text",
    placeholder: "123 Main Street",
  },
] as const;

export default function Account() {
  const [admin, setAdmin] = useState<AdminData>({
    name: "",
    phone: "",
    email: "",
    city: "",
    address: "",
  });
  const [editData, setEditData] = useState<AdminData>({
    name: "",
    phone: "",
    email: "",
    city: "",
    address: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Password change state
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  useEffect(() => {
    fetchAdmin();
  }, []);

  const fetchAdmin = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`${BaseUrl}/admin/profile`, {
        withCredentials: true,
      });
      if (res.data.status === "Success") {
        setAdmin(res.data.data);
        setEditData(res.data.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (
      !editData.name.trim() ||
      !editData.email.trim() ||
      !editData.phone.trim()
    ) {
      toast.error("Name, email, and phone are required");
      return;
    }
    setIsSaving(true);
    try {
      const res = await api.put(`${BaseUrl}/admin/profile`, editData, {
        withCredentials: true,
      });
      if (res.data.status === "Success") {
        toast.success("Profile updated successfully");
        setAdmin(editData);
        setIsEditing(false);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData(admin);
    setIsEditing(false);
  };

  const handleChangePassword = async () => {
    if (
      !passwordData.current ||
      !passwordData.newPass ||
      !passwordData.confirm
    ) {
      toast.error("Please fill all password fields");
      return;
    }
    if (passwordData.newPass.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (passwordData.newPass !== passwordData.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    setIsSaving(true);
    try {
      const res = await api.put(
        `${BaseUrl}/admin/profile`,
        { password: passwordData.current, newPassword: passwordData.newPass },
        { withCredentials: true },
      );
      if (res.data.status === "Success") {
        toast.success("Password changed successfully");
        setPasswordData({ current: "", newPass: "", confirm: "" });
        setShowPasswordSection(false);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Account</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your admin profile
          </p>
        </div>
        {/* Avatar */}
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl border border-primary/20">
          {admin.name?.charAt(0)?.toUpperCase() || "A"}
        </div>
      </div>

      {/* Profile Card */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-base font-semibold">
            Profile Details
          </CardTitle>
          {!isEditing ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelEdit}
                className="gap-1.5 text-muted-foreground"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="gap-1.5"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                Save
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {fieldConfig.map(({ key, label, icon: Icon, type, placeholder }) => (
            <div key={key} className="space-y-1.5">
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" /> {label}
              </Label>
              {isEditing ? (
                <Input
                  type={type}
                  value={editData[key]}
                  placeholder={placeholder}
                  onChange={(e) =>
                    setEditData({ ...editData, [key]: e.target.value })
                  }
                />
              ) : (
                <p className="text-sm font-medium px-3 py-2 bg-muted/40 rounded-md border border-border/50">
                  {admin[key] || (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Change Password Card */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="w-4 h-4" /> Password
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPasswordSection(!showPasswordSection)}
            className="gap-1.5"
          >
            {showPasswordSection ? (
              <>
                <X className="w-3.5 h-3.5" /> Cancel
              </>
            ) : (
              <>
                <Pencil className="w-3.5 h-3.5" /> Change
              </>
            )}
          </Button>
        </CardHeader>

        {showPasswordSection && (
          <CardContent className="space-y-4">
            <Separator />
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Current Password
              </Label>
              <Input
                type="password"
                value={passwordData.current}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, current: e.target.value })
                }
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                New Password
              </Label>
              <Input
                type="password"
                value={passwordData.newPass}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, newPass: e.target.value })
                }
                placeholder="••••••••"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Confirm New Password
              </Label>
              <Input
                type="password"
                value={passwordData.confirm}
                onChange={(e) =>
                  setPasswordData({ ...passwordData, confirm: e.target.value })
                }
                placeholder="••••••••"
              />
            </div>
            <Button
              onClick={handleChangePassword}
              disabled={isSaving}
              className="w-full gap-2"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              Update Password
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
