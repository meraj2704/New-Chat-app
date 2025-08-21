"use client";

import type React from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  ArrowLeft,
  Camera,
  Save,
  User,
  Bell,
  Palette,
  Check,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

interface ProfileFormData {
  name: string;
  email: string;
  bio: string;
  phone: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle"
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [avatarError, setAvatarError] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    watch,
  } = useForm<ProfileFormData>({
    defaultValues: {
      name: "Your Name",
      email: "your.email@example.com",
      bio: "Hey there! I'm using this chat app.",
      phone: "+1 (555) 123-4567",
    },
    mode: "onChange",
  });

  const watchedValues = watch();

  const [notifications, setNotifications] = useState({
    messages: true,
    sounds: true,
    desktop: false,
    email: true,
  });

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    setSaveStatus("idle");

    try {
      // Simulate API call
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // Simulate random success/failure for demo
          Math.random() > 0.1
            ? resolve(true)
            : reject(new Error("Save failed"));
        }, 1500);
      });

      reset(data);
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (error) {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        setAvatarError("File size must be less than 5MB");
        return;
      }

      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Clear avatar error
      setAvatarError("");
    }
  };

  const handleReset = () => {
    reset();
    setSaveStatus("idle");
    setAvatarFile(null);
    setAvatarPreview("");
    setAvatarError("");
  };

  const hasChanges = isDirty || avatarFile !== null;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="hover:bg-white/10 dark:hover:bg-black/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 bg-clip-text text-transparent">
              Profile Settings
            </h1>
          </div>
          <ThemeToggle />
        </div>

        {saveStatus === "success" && (
          <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            <span className="text-green-800 dark:text-green-200">
              Profile updated successfully!
            </span>
          </div>
        )}

        {saveStatus === "error" && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2">
            <X className="h-5 w-5 text-red-600 dark:text-red-400" />
            <span className="text-red-800 dark:text-red-200">
              Failed to save changes. Please try again.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-6 md:grid-cols-3">
            {/* Profile Card */}
            <Card className="md:col-span-1 bg-gradient-card border-indigo-200/50 dark:border-indigo-700/30 shadow-xl backdrop-blur-sm">
              <CardHeader className="text-center">
                <div className="relative mx-auto">
                  <Avatar className="h-24 w-24 mx-auto border-4 border-gradient-to-r from-indigo-500 to-violet-500">
                    <AvatarImage
                      src={avatarPreview || "/user-profile-illustration.png"}
                      alt="Profile"
                    />
                    <AvatarFallback className="bg-gradient-primary text-white text-2xl">
                      {watchedValues.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <label
                    htmlFor="avatar-upload"
                    className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-gradient-primary hover:opacity-90 cursor-pointer flex items-center justify-center"
                  >
                    <Camera className="h-4 w-4 text-white" />
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <CardTitle className="text-xl">{watchedValues.name}</CardTitle>
                <CardDescription>{watchedValues.email}</CardDescription>
                {avatarError && (
                  <p className="text-sm text-red-500 mt-2">{avatarError}</p>
                )}
              </CardHeader>
            </Card>

            {/* Settings Cards */}
            <div className="md:col-span-2 space-y-6">
              {/* Personal Information */}
              <Card className="bg-gradient-card border-indigo-200/50 dark:border-indigo-700/30 shadow-xl backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        {...register("name", {
                          required: "Name is required",
                          minLength: {
                            value: 2,
                            message: "Name must be at least 2 characters",
                          },
                        })}
                        className={`border-indigo-200/50 dark:border-indigo-700/30 focus:ring-indigo-500/20 ${
                          errors.name ? "border-red-500" : ""
                        }`}
                      />
                      {errors.name && (
                        <p className="text-sm text-red-500">
                          {errors.name.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        {...register("email", {
                          required: "Email is required",
                          pattern: {
                            value: /\S+@\S+\.\S+/,
                            message: "Please enter a valid email",
                          },
                        })}
                        className={`border-indigo-200/50 dark:border-indigo-700/30 focus:ring-indigo-500/20 ${
                          errors.email ? "border-red-500" : ""
                        }`}
                      />
                      {errors.email && (
                        <p className="text-sm text-red-500">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      {...register("phone", {
                        pattern: {
                          value: /^\+?[\d\s\-()]+$/,
                          message: "Please enter a valid phone number",
                        },
                      })}
                      className={`border-indigo-200/50 dark:border-indigo-700/30 focus:ring-indigo-500/20 ${
                        errors.phone ? "border-red-500" : ""
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-500">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Input
                      id="bio"
                      {...register("bio", {
                        maxLength: {
                          value: 160,
                          message: "Bio must be less than 160 characters",
                        },
                      })}
                      className="border-indigo-200/50 dark:border-indigo-700/30 focus:ring-indigo-500/20"
                    />
                    {errors.bio && (
                      <p className="text-sm text-red-500">
                        {errors.bio.message}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Notifications */}
              <Card className="bg-gradient-card border-indigo-200/50 dark:border-indigo-700/30 shadow-xl backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notifications
                  </CardTitle>
                  <CardDescription>
                    Manage your notification preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="messages">Message Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when you receive new messages
                      </p>
                    </div>
                    <Switch
                      id="messages"
                      checked={notifications.messages}
                      onCheckedChange={(checked) =>
                        setNotifications({
                          ...notifications,
                          messages: checked,
                        })
                      }
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="sounds">Sound Effects</Label>
                      <p className="text-sm text-muted-foreground">
                        Play sounds for notifications
                      </p>
                    </div>
                    <Switch
                      id="sounds"
                      checked={notifications.sounds}
                      onCheckedChange={(checked) =>
                        setNotifications({ ...notifications, sounds: checked })
                      }
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="desktop">Desktop Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Show desktop notifications
                      </p>
                    </div>
                    <Switch
                      id="desktop"
                      checked={notifications.desktop}
                      onCheckedChange={(checked) =>
                        setNotifications({ ...notifications, desktop: checked })
                      }
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive email updates
                      </p>
                    </div>
                    <Switch
                      id="email"
                      checked={notifications.email}
                      onCheckedChange={(checked) =>
                        setNotifications({ ...notifications, email: checked })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Appearance */}
              <Card className="bg-gradient-card border-indigo-200/50 dark:border-indigo-700/30 shadow-xl backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Appearance
                  </CardTitle>
                  <CardDescription>
                    Customize your app appearance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Theme</Label>
                      <p className="text-sm text-muted-foreground">
                        Switch between light and dark mode
                      </p>
                    </div>
                    <ThemeToggle />
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  disabled={isLoading || !hasChanges}
                  className="flex-1 bg-gradient-primary hover:opacity-90 transition-all duration-300 shadow-lg shadow-indigo-500/25 disabled:opacity-50"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>

                <Button
                  type="button"
                  onClick={handleReset}
                  variant="outline"
                  disabled={isLoading || !hasChanges}
                  className="border-indigo-200/50 dark:border-indigo-700/30 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 disabled:opacity-50 bg-transparent"
                >
                  Reset
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
