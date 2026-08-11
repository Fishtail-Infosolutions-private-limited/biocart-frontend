"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { changePassword } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import {
  LuUser,
  LuShieldCheck,
  LuLock,
  LuKey,
  LuCheck,
  LuLoader,
  LuMail,
} from "react-icons/lu";

export default function AdminProfilePage() {
  const user = useAuthStore((state) => state.user);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const changePasswordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: (res) => {
      toast.success(res.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to change password. Please check your current password."
      );
    },
  });

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    changePasswordMutation.mutate({
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: confirmPassword,
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-12 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">
          Admin Profile & Security
        </h1>
        <p className="text-xs text-muted-foreground">
          Manage your administrator account credentials and security settings
        </p>
      </div>

      {/* Admin Profile Info Card */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-blue-600 font-bold text-white text-xl shadow-md">
          {user?.name?.charAt(0)?.toUpperCase() || "A"}
        </div>
        <div className="flex flex-col gap-1 overflow-hidden">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-foreground">{user?.name || "Administrator"}</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-600">
              <LuShieldCheck className="size-3" /> System Admin
            </span>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <LuMail className="size-3.5 text-muted-foreground" /> {user?.email}
          </p>
          <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
            Username: @{user?.username || "admin"}
          </p>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-border pb-4">
          <LuLock className="size-5 text-primary" />
          <div>
            <h3 className="text-base font-bold text-foreground">Change Password</h3>
            <p className="text-xs text-muted-foreground">
              Update your account password to keep your administrator account secure
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePasswordSubmit} className="flex flex-col gap-4 max-w-md">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <LuKey className="size-3.5 text-muted-foreground" /> Current Password *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <LuLock className="size-3.5 text-muted-foreground" /> New Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 characters)"
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <LuLock className="size-3.5 text-muted-foreground" /> Confirm New Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="mt-2 flex justify-start border-t border-border pt-4">
            <button
              type="submit"
              disabled={changePasswordMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-md hover:bg-primary/90 disabled:opacity-50"
            >
              {changePasswordMutation.isPending ? (
                <>
                  <LuLoader className="size-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <LuCheck className="size-4" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
