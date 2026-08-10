"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUser, suspendUser, deleteUser, getAdminProducts, deleteAdminProduct } from "@/lib/api/admin";
import type { AdminProduct } from "@/lib/api/admin";
import ConfirmModal from "@/components/common/ConfirmModal";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LuArrowLeft,
  LuLoader,
  LuUsers,
  LuShieldCheck,
  LuSparkles,
  LuCircleCheck,
  LuCircleX,
  LuMail,
  LuCalendar,
  LuBan,
  LuTrash2,
  LuGlobe,
  LuPackage,
  LuStar,
  LuTrendingUp,
  LuArrowRight,
  LuExternalLink,
} from "react-icons/lu";

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const resolvedParams = use(params);
  const userId = Number(resolvedParams.id);
  const router = useRouter();
  const queryClient = useQueryClient();

  // Modal Confirmations
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(null);

  // User Query
  const { data: userData, isLoading: isUserLoading } = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: () => getUser(userId),
    enabled: !isNaN(userId),
  });

  // User's Products Query
  const { data: productsData, isLoading: isProductsLoading } = useQuery({
    queryKey: ["admin-user-products", userId],
    queryFn: () => getAdminProducts({ influencer_id: userId, per_page: 50 }),
    enabled: !isNaN(userId),
  });

  const user = userData?.data;
  const userProducts: AdminProduct[] = productsData?.data || user?.products || [];

  // Suspend Mutation
  const suspendMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => suspendUser(id, isActive),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-user", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update user status.");
    },
  });

  // Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: (res) => {
      toast.success(res.message || "User deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      router.push("/admin/users");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete user.");
      setIsDeletingUser(false);
    },
  });

  // Delete Product Mutation
  const deleteProductMutation = useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: (res) => {
      toast.success(res.message || "Product deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-user-products", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setDeletingProduct(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product.");
      setDeletingProduct(null);
    },
  });

  if (isUserLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LuLoader className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <LuUsers className="size-10 text-muted-foreground/50" />
        <p className="text-sm font-semibold text-muted-foreground">User not found</p>
        <Link href="/admin/users" className="text-xs font-semibold text-primary hover:underline">
          ← Back to Users
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Back Link */}
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <LuArrowLeft className="size-3.5" /> Back to Users
      </Link>

      {/* SECTION 1: User Profile Card */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
          {/* Avatar */}
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              <LuUsers className="size-8 text-muted-foreground" />
            )}
          </div>

          {/* User Info */}
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-foreground">{user.name}</h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  user.role === "admin"
                    ? "bg-blue-500/10 text-blue-600"
                    : "bg-purple-500/10 text-purple-600"
                }`}
              >
                {user.role === "admin" ? (
                  <LuShieldCheck className="size-3" />
                ) : (
                  <LuSparkles className="size-3" />
                )}
                {user.role}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  user.is_active !== false
                    ? "bg-green-500/10 text-green-600"
                    : "bg-red-500/10 text-red-600"
                }`}
              >
                {user.is_active !== false ? (
                  <>
                    <LuCircleCheck className="size-3" /> Active
                  </>
                ) : (
                  <>
                    <LuCircleX className="size-3" /> Suspended
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold text-foreground">@{user.username}</span>
              <a
                href={`/${user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                <span>View Public Storefront</span>
                <LuExternalLink className="size-3" />
              </a>
            </div>

            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <LuMail className="size-3.5" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <LuCalendar className="size-3.5" />
                <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                {user.email_verified_at ? (
                  <>
                    <LuCircleCheck className="size-3.5 text-green-600" />
                    <span className="text-green-600 font-semibold">Email Verified</span>
                  </>
                ) : (
                  <>
                    <LuCircleX className="size-3.5 text-amber-600" />
                    <span className="text-amber-600 font-semibold">Email Not Verified</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Profile Bio & Social Links */}
        {user.profile && (
          <div className="mt-6 border-t border-border pt-5">
            <h3 className="text-xs font-bold text-foreground mb-3">Profile & Social Info</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              {user.profile.bio && (
                <div className="sm:col-span-2">
                  <span className="text-muted-foreground font-semibold">Bio:</span>
                  <p className="mt-0.5 text-foreground">{user.profile.bio}</p>
                </div>
              )}
              {user.profile.category && (
                <div>
                  <span className="text-muted-foreground font-semibold">Category:</span>
                  <p className="mt-0.5 text-foreground">{user.profile.category}</p>
                </div>
              )}
              {user.profile.contact_email && (
                <div>
                  <span className="text-muted-foreground font-semibold">Contact Email:</span>
                  <p className="mt-0.5 text-foreground">{user.profile.contact_email}</p>
                </div>
              )}
              {user.profile.social_links &&
                Object.keys(user.profile.social_links).length > 0 && (
                  <div className="sm:col-span-2">
                    <span className="text-muted-foreground font-semibold">Social Links:</span>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {Object.entries(user.profile.social_links).map(
                        ([platform, url]) =>
                          url && (
                            <a
                              key={platform}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-[10px] font-semibold text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                              <LuGlobe className="size-3" />
                              {platform}
                            </a>
                          )
                      )}
                    </div>
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Account Management Actions */}
        {user.role !== "admin" && (
          <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
            <button
              onClick={() =>
                suspendMutation.mutate({ id: user.id, isActive: user.is_active === false })
              }
              disabled={suspendMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-500/10 px-4 py-2 text-xs font-bold text-amber-700 hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-400"
            >
              <LuBan className="size-3.5" />
              {user.is_active !== false ? "Suspend User" : "Activate User"}
            </button>

            <button
              onClick={() => setIsDeletingUser(true)}
              disabled={deleteUserMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2 text-xs font-bold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
            >
              <LuTrash2 className="size-3.5" />
              Delete User Account
            </button>
          </div>
        )}
      </div>

      {/* SECTION 2: User Products List */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <LuPackage className="size-5 text-primary" />
              Products Belonging to {user.name}
            </h2>
            <p className="text-xs text-muted-foreground">
              Total {userProducts.length} product(s) created by @{user.username}
            </p>
          </div>

          <Link
            href={`/admin/products?influencer_id=${user.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
          >
            <span>Manage in Full Product Panel</span>
            <LuArrowRight className="size-4" />
          </Link>
        </div>

        {/* Products Loading / Table */}
        {isProductsLoading ? (
          <div className="flex py-12 justify-center">
            <LuLoader className="size-6 animate-spin text-primary" />
          </div>
        ) : userProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <LuPackage className="size-10 text-muted-foreground/40" />
            <p className="mt-2 text-xs font-semibold text-muted-foreground">
              This user has not added any products yet.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-bold text-muted-foreground">
                    Badges
                  </th>
                  <th className="px-4 py-3 text-right font-bold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {userProducts.map((prod) => (
                  <tr
                    key={prod.id}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    {/* Image & Title */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                          {prod.images?.[0] ? (
                            <img
                              src={prod.images[0]}
                              alt={prod.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <LuPackage className="size-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <p className="truncate font-bold text-foreground max-w-[220px]">
                            {prod.title}
                          </p>
                          <p className="truncate text-[10px] text-muted-foreground">
                            slug: {prod.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3 text-muted-foreground font-medium">
                      {prod.category?.name || "—"}
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3 font-bold text-foreground">
                      Rs. {prod.price}
                    </td>

                    {/* Active Status */}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          prod.is_active
                            ? "bg-green-500/10 text-green-600"
                            : "bg-red-500/10 text-red-600"
                        }`}
                      >
                        {prod.is_active ? (
                          <>
                            <LuCircleCheck className="size-3" /> Active
                          </>
                        ) : (
                          <>
                            <LuCircleX className="size-3" /> Inactive
                          </>
                        )}
                      </span>
                    </td>

                    {/* Badges */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {prod.is_featured && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-600">
                            <LuStar className="size-2.5" /> Featured
                          </span>
                        )}
                        {prod.is_trending && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary">
                            <LuTrendingUp className="size-2.5" /> Trending
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Product Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={`/products/${prod.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                          title="View Product Details"
                        >
                          <LuExternalLink className="size-3.5" />
                        </a>
                        <button
                          onClick={() => setDeletingProduct(prod)}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                          title="Delete Product"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete User Modal */}
      <ConfirmModal
        isOpen={isDeletingUser}
        onClose={() => setIsDeletingUser(false)}
        onConfirm={() => deleteUserMutation.mutate(user.id)}
        title={`Delete User Account "${user.name}"?`}
        description="This will permanently remove the user account, profile settings, and storefront link."
        confirmText="Delete Account"
        isLoading={deleteUserMutation.isPending}
      />

      {/* Delete Product Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) deleteProductMutation.mutate(deletingProduct.id);
        }}
        title={`Delete Product "${deletingProduct?.title}"?`}
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete Product"
        isLoading={deleteProductMutation.isPending}
      />
    </div>
  );
}
