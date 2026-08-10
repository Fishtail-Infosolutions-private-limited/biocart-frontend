"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createInfluencer } from "@/lib/api/admin";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import {
  LuArrowLeft,
  LuUser,
  LuMail,
  LuLock,
  LuAtSign,
  LuSparkles,
  LuInstagram,
  LuYoutube,
  LuTwitter,
  LuGlobe,
  LuCheck,
  LuLoader,
} from "react-icons/lu";

export default function NewInfluencerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("password123");
  const [bio, setBio] = useState("");
  const [category, setCategory] = useState("Technology");
  const [isActive, setIsActive] = useState(true);

  // Social links
  const [instagram, setInstagram] = useState("");
  const [youtube, setYoutube] = useState("");
  const [twitter, setTwitter] = useState("");
  const [tiktok, setTiktok] = useState("");

  const createMutation = useMutation({
    mutationFn: createInfluencer,
    onSuccess: (res) => {
      toast.success(res.message || "Influencer created successfully! Email is auto-verified.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      router.push("/admin/users");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = err.response?.data?.message || "Failed to create influencer.";
      toast.error("Creation Failed", { description: msg });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !username) {
      toast.error("Please fill in all required fields.");
      return;
    }

    createMutation.mutate({
      name: name.trim(),
      email: email.trim(),
      username: username.trim(),
      password: password || "password123",
      bio: bio.trim() || undefined,
      category,
      social_links: {
        ...(instagram ? { instagram } : {}),
        ...(youtube ? { youtube } : {}),
        ...(twitter ? { twitter } : {}),
        ...(tiktok ? { tiktok } : {}),
      },
      is_active: isActive,
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-12 max-w-3xl">
      {/* Back Link */}
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <LuArrowLeft className="size-3.5" /> Back to Users
      </Link>

      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Create Influencer Account
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs font-bold text-purple-600">
            <LuSparkles className="size-3" /> Auto-Verified Email
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Add a new creator or influencer directly to the platform. Email verification is automatically bypassed.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-sm font-bold text-foreground">Basic Account Info</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Full Name *</label>
            <div className="relative">
              <LuUser className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                required
                placeholder="e.g. Alex Johnson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Email Address *</label>
            <div className="relative">
              <LuMail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Username (@handle) *</label>
            <div className="relative">
              <LuAtSign className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                required
                placeholder="alexjohnson"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Initial Password</label>
            <div className="relative">
              <LuLock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="password123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-xs font-mono text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* Profile Info */}
        <div className="border-t border-border pt-5 flex flex-col gap-4">
          <h2 className="text-sm font-bold text-foreground">Storefront & Profile Details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-semibold text-foreground">Bio / Headline</label>
              <textarea
                rows={3}
                placeholder="Tech & Lifestyle creator sharing top recommended gear..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Niche / Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
              >
                <option value="Technology">Technology</option>
                <option value="Fashion">Fashion & Beauty</option>
                <option value="Fitness">Fitness & Health</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Gaming">Gaming</option>
                <option value="Food">Food & Cooking</option>
              </select>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="border-t border-border pt-5 flex flex-col gap-4">
          <h2 className="text-sm font-bold text-foreground">Social Links</h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#E1306C]/10 text-[#E1306C] shrink-0">
                <LuInstagram className="size-4" />
              </div>
              <input
                type="url"
                placeholder="https://instagram.com/handle"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#FF0000]/10 text-[#FF0000] shrink-0">
                <LuYoutube className="size-4" />
              </div>
              <input
                type="url"
                placeholder="https://youtube.com/@channel"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#1DA1F2]/10 text-[#1DA1F2] shrink-0">
                <LuTwitter className="size-4" />
              </div>
              <input
                type="url"
                placeholder="https://twitter.com/handle"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <LuGlobe className="size-4" />
              </div>
              <input
                type="url"
                placeholder="https://tiktok.com/@handle"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Active Toggle */}
        <div className="border-t border-border pt-4 flex items-center gap-3">
          <input
            id="influencer_is_active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-4 rounded border-border text-primary focus:ring-primary cursor-pointer"
          />
          <label htmlFor="influencer_is_active" className="text-xs font-semibold text-foreground cursor-pointer">
            Activate Account Immediately
          </label>
        </div>

        {/* Submit */}
        <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-5">
          <Link
            href="/admin/users"
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-foreground hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-50"
          >
            {createMutation.isPending ? (
              <>
                <LuLoader className="size-4 animate-spin" />
                <span>Creating Influencer...</span>
              </>
            ) : (
              <>
                <LuCheck className="size-4" />
                <span>Create Influencer Account</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
