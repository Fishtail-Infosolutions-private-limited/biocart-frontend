"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProfile, updateProfile } from "@/lib/api/influencer";
import { changePassword } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/store";
import { useTheme } from "next-themes";
import ImageUpload from "@/components/common/ImageUpload";
import { toast } from "sonner";
import {
  LuUser,
  LuShare2,
  LuPalette,
  LuShieldAlert,
  LuCheck,
  LuSun,
  LuMoon,
  LuInstagram,
  LuYoutube,
  LuTwitter,
  LuGlobe,
  LuLoader,
  LuCircleCheck,
  LuLock,
  LuKey,
} from "react-icons/lu";

function ProfileSettingsPage() {
  const queryClient = useQueryClient();
  const { theme, setTheme } = useTheme();
  const updateUserInStore = useAuthStore((state) => state.updateUser);
  const currentUserFromStore = useAuthStore((state) => state.user);

  const [activeTab, setActiveTab] = useState<
    "general" | "social" | "appearance" | "account"
  >("general");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Profile Query
  const { data, isLoading } = useQuery({
    queryKey: ["influencer-profile"],
    queryFn: getProfile,
  });

  const user = data?.data?.user || currentUserFromStore;

  // Form State
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [category, setCategory] = useState("Technology");
  const [contactEmail, setContactEmail] = useState("");
  const [avatar, setAvatar] = useState("");
  const [coverImage, setCoverImage] = useState("");

  // Social links
  const [instagram, setInstagram] = useState("");
  const [youtube, setYoutube] = useState("");
  const [twitter, setTwitter] = useState("");
  const [tiktok, setTiktok] = useState("");

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Sync state when profile query completes
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setUsername(user.username || "");
      setAvatar(user.avatar || "");

      if (user.profile) {
        setBio(user.profile.bio || "");
        setCategory(user.profile.category || "Technology");
        setContactEmail(user.profile.contact_email || "");
        setCoverImage(user.profile.cover_image || "");

        if (user.profile.social_links) {
          setInstagram(user.profile.social_links.instagram || "");
          setYoutube(user.profile.social_links.youtube || "");
          setTwitter(user.profile.social_links.twitter || "");
          setTiktok(user.profile.social_links.tiktok || "");
        }
      }
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => updateProfile(payload),
    onSuccess: (res) => {
      setErrorMessage(null);
      if (res.data?.user) {
        updateUserInStore(res.data.user);
      }
      toast.success("Profile updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["influencer-profile"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = err.response?.data?.message || "Failed to update profile.";
      setErrorMessage(msg);
      toast.error("Update failed", { description: msg });
    },
  });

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
        err.response?.data?.message ||
          "Failed to change password. Please check your current password.",
      );
    },
  });

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) {
      toast.error("Name and Username are required.");
      return;
    }

    const currentName = (user?.name || "").trim();
    const currentUsername = (user?.username || "").trim();
    const currentAvatar = (user?.avatar || "").trim();
    const currentBio = (user?.profile?.bio || "").trim();
    const currentCategory = (user?.profile?.category || "Technology").trim();
    const currentContactEmail = (user?.profile?.contact_email || "").trim();
    const currentCoverImage = (user?.profile?.cover_image || "").trim();

    const isGeneralDirty =
      name.trim() !== currentName ||
      username.trim() !== currentUsername ||
      avatar.trim() !== currentAvatar ||
      bio.trim() !== currentBio ||
      category.trim() !== currentCategory ||
      contactEmail.trim() !== currentContactEmail ||
      coverImage.trim() !== currentCoverImage;

    if (!isGeneralDirty) {
      toast.info("No changes were made to update.");
      return;
    }

    updateMutation.mutate({
      name: name.trim(),
      username: username.trim(),
      avatar: avatar.trim() || null,
      bio: bio.trim() || null,
      category: category.trim() || null,
      contact_email: contactEmail.trim() || null,
      cover_image: coverImage.trim() || null,
    });
  };

  const handleSaveSocial = (e: React.FormEvent) => {
    e.preventDefault();

    const currentInstagram = (
      user?.profile?.social_links?.instagram || ""
    ).trim();
    const currentYoutube = (
      user?.profile?.social_links?.youtube || ""
    ).trim();
    const currentTwitter = (
      user?.profile?.social_links?.twitter || ""
    ).trim();
    const currentTiktok = (
      user?.profile?.social_links?.tiktok || ""
    ).trim();

    const isSocialDirty =
      instagram.trim() !== currentInstagram ||
      youtube.trim() !== currentYoutube ||
      twitter.trim() !== currentTwitter ||
      tiktok.trim() !== currentTiktok;

    if (!isSocialDirty) {
      toast.info("No changes were made to update.");
      return;
    }

    updateMutation.mutate({
      social_links: {
        ...(instagram ? { instagram: instagram.trim() } : {}),
        ...(youtube ? { youtube: youtube.trim() } : {}),
        ...(twitter ? { twitter: twitter.trim() } : {}),
        ...(tiktok ? { tiktok: tiktok.trim() } : {}),
      },
    });
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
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

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LuLoader className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          Profile & Account Settings
        </h1>
        <p className="text-xs text-muted-foreground">
          Customize your bio link storefront profile, social icons, and password
          security
        </p>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all ${
            activeTab === "general"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <LuUser className="size-4" />
          <span>General Info</span>
        </button>

        <button
          onClick={() => setActiveTab("social")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all ${
            activeTab === "social"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <LuShare2 className="size-4" />
          <span>Social Links</span>
        </button>

        <button
          onClick={() => setActiveTab("appearance")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all ${
            activeTab === "appearance"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <LuPalette className="size-4" />
          <span>Appearance</span>
        </button>

        <button
          onClick={() => setActiveTab("account")}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-all ${
            activeTab === "account"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <LuShieldAlert className="size-4" />
          <span>Account & Security</span>
        </button>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-semibold text-destructive max-w-2xl">
          {errorMessage}
        </div>
      )}

      {/* Tab 1: General Info */}
      {activeTab === "general" && (
        <form
          onSubmit={handleSaveGeneral}
          className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm max-w-2xl"
        >
          <h2 className="text-base font-semibold text-foreground">
            General Profile Information
          </h2>

          {/* Avatar Upload */}
          <ImageUpload
            value={avatar}
            onChange={(url) => setAvatar(url)}
            label="Avatar Image"
            placeholder="https://example.com/avatar.jpg"
            recommendedDimensions="400 × 400px (1:1 Square)"
          />

          {/* Cover Image Upload */}
          <ImageUpload
            value={coverImage}
            onChange={(url) => setCoverImage(url)}
            label="Cover / Header Image"
            placeholder="https://example.com/cover.jpg"
            minAspectRatio={1.8}
            maxAspectRatio={4.5}
            minWidth={800}
            recommendedDimensions="1500 × 500px or 1200 × 400px (~3:1 wide cover)"
            aspectRatioMessage="Square or portrait images cannot be uploaded for storefront covers. Please upload a wide cover banner (~3:1 ratio)."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-foreground">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground">
                Username (@handle) *
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-muted-foreground">
                Public storefront: localhost:3000/{username || "yourname"}
              </p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-foreground">
              Bio / Headline
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell followers what products & gear you recommend..."
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-foreground">
                Niche / Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Technology, Fashion, Gaming"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground">
                Business Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="contact@yourdomain.com"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-2 flex justify-end border-t border-border pt-4">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md hover:bg-primary/90 disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <>
                  <LuLoader className="size-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <LuCheck className="size-4" />
                  <span>Save General Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Social Links */}
      {activeTab === "social" && (
        <form
          onSubmit={handleSaveSocial}
          className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm max-w-2xl"
        >
          <h2 className="text-base font-semibold text-foreground">
            Social Media Links
          </h2>
          <p className="text-xs text-muted-foreground">
            Display your social media profiles on your public Bio-Cart
            storefront page
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <LuInstagram className="size-4 text-[#E1306C]" /> Instagram
              </label>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/yourhandle"
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <LuYoutube className="size-4 text-[#FF0000]" /> YouTube
              </label>
              <input
                type="url"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="https://youtube.com/@yourchannel"
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <LuTwitter className="size-4 text-[#1DA1F2]" /> Twitter / X
              </label>
              <input
                type="url"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="https://twitter.com/yourhandle"
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <LuGlobe className="size-4 text-primary" /> TikTok
              </label>
              <input
                type="url"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="https://tiktok.com/@yourhandle"
                className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-2 flex justify-end border-t border-border pt-4">
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md hover:bg-primary/90 disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <>
                  <LuLoader className="size-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <LuCheck className="size-4" />
                  <span>Save Social Links</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Appearance */}
      {activeTab === "appearance" && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm max-w-2xl">
          <h2 className="text-base font-semibold text-foreground">
            Appearance & Theme
          </h2>
          <p className="text-xs text-muted-foreground">
            Select your preferred interface color mode
          </p>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTheme("light")}
              className={`flex flex-col items-center gap-3 rounded-2xl border p-5 transition-all ${
                theme === "light"
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-background hover:border-primary/50"
              }`}
            >
              <LuSun className="size-8 text-amber-500" />
              <div className="text-center">
                <p className="text-xs font-semibold text-foreground">
                  Light Mode
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Clean, bright interface
                </p>
              </div>
            </button>

            <button
              onClick={() => setTheme("dark")}
              className={`flex flex-col items-center gap-3 rounded-2xl border p-5 transition-all ${
                theme === "dark"
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-background hover:border-primary/50"
              }`}
            >
              <LuMoon className="size-8 text-purple-400" />
              <div className="text-center">
                <p className="text-xs font-semibold text-foreground">
                  Dark Mode
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Sleek, low-light theme
                </p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Account & Security */}
      {activeTab === "account" && (
        <form
          onSubmit={handleSaveSecurity}
          className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm max-w-2xl"
        >
          <h2 className="text-base font-semibold text-foreground">
            Account & Security
          </h2>

          <div className="flex items-center gap-2 rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
            <LuCircleCheck className="size-4 text-green-600 shrink-0" />
            <span>
              Email Status:{" "}
              <strong className="text-foreground">{user?.email}</strong>{" "}
              (Verified)
            </span>
          </div>

          <div className="flex flex-col gap-4 border-t border-border pt-4">
            <h3 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <LuLock className="size-4 text-primary" /> Change Password
            </h3>

            <div>
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <LuKey className="size-3.5 text-muted-foreground" /> Current
                Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <LuLock className="size-3.5 text-muted-foreground" /> New
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="•••••••• (min 6 characters)"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <LuLock className="size-3.5 text-muted-foreground" /> Confirm
                New Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="•••••••• (re-enter new password)"
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-2 flex justify-end border-t border-border pt-4">
            <button
              type="submit"
              disabled={changePasswordMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md hover:bg-primary/90 disabled:opacity-50"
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
      )}
    </div>
  );
}

export default ProfileSettingsPage;
