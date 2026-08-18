"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUsers, suspendUser, deleteUser } from "@/lib/api/admin";
import type { AdminUser } from "@/lib/api/admin";
import ConfirmModal from "@/components/common/ConfirmModal";
import { TableSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { toast } from "sonner";
import Link from "next/link";
import {
  LuUsers,
  LuSearch,
  LuLoader,
  LuShieldCheck,
  LuSparkles,
  LuCircleCheck,
  LuCircleX,
  LuEye,
  LuBan,
  LuTrash2,
  LuChevronLeft,
  LuChevronRight,
  LuUserPlus,
} from "react-icons/lu";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);

  // Confirm Modal State
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", { search, role: roleFilter, page }],
    queryFn: () =>
      getUsers({
        search: search || undefined,
        role: roleFilter || undefined,
        page,
        per_page: 20,
      }),
  });

  const users: AdminUser[] = data?.data || [];
  const meta = data?.meta;

  // Suspend/Activate mutation
  const suspendMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      suspendUser(id, isActive),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to update user status.",
      );
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: (res) => {
      toast.success(res.message || "User deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setDeletingUser(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete user.");
      setDeletingUser(null);
    },
  });

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            User Management
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage all platform users and influencers
          </p>
        </div>
        <Link
          href="/admin/users/new"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.98]"
        >
          <LuUserPlus className="size-4" />
          <span>Create Influencer</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <LuSearch className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground z-10" />
          <Input
            type="text"
            placeholder="Search by name, email, or username..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Roles</option>
            <option value="admin">Admin</option>
            <option value="influencer">Influencer</option>
          </Select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : users.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
          <LuUsers className="size-10 text-muted-foreground/50" />
          <p className="text-sm font-semibold text-muted-foreground">
            No users found
          </p>
          <p className="text-xs text-muted-foreground">
            Try adjusting your search or filter.
          </p>
        </div>
      ) : (
        <>
          {/* Users Table (Desktop) */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    User
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Email Verified
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Joined
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isAdmin = user.role === "admin";
                  return (
                    <tr
                      key={user.id}
                      className={`border-b border-border last:border-0 transition-colors ${
                        isAdmin ? "bg-muted/10 opacity-75" : "hover:bg-muted/30"
                      }`}
                    >
                      <td className="px-4 py-3">
                        {isAdmin ? (
                          <div
                            className="flex items-center gap-3 cursor-not-allowed"
                            title="Admin users cannot be managed"
                          >
                            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                              {user.avatar ? (
                                <img
                                  src={user.avatar}
                                  alt={user.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <LuUsers className="size-3.5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">
                                {user.name}
                              </p>
                              <p className="text-muted-foreground">
                                @{user.username} · {user.email}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <Link
                            href={`/admin/users/${user.id}`}
                            className="flex items-center gap-3 hover:underline"
                          >
                            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                              {user.avatar ? (
                                <img
                                  src={user.avatar}
                                  alt={user.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <LuUsers className="size-3.5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">
                                {user.name}
                              </p>
                              <p className="text-muted-foreground">
                                @{user.username} · {user.email}
                              </p>
                            </div>
                          </Link>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isAdmin
                              ? "bg-blue-500/10 text-blue-600"
                              : "bg-purple-500/10 text-purple-600"
                          }`}
                        >
                          {isAdmin ? (
                            <LuShieldCheck className="size-3" />
                          ) : (
                            <LuSparkles className="size-3" />
                          )}
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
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
                      </td>
                      <td className="px-4 py-3">
                        {user.email_verified_at ? (
                          <span className="text-green-600 font-semibold">
                            Verified
                          </span>
                        ) : (
                          <span className="text-amber-600 font-semibold">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {isAdmin ? (
                            <span
                              className="flex size-7 items-center justify-center rounded-lg text-muted-foreground opacity-30 cursor-not-allowed"
                              title="Admin users cannot be managed"
                            >
                              <LuEye className="size-3.5" />
                            </span>
                          ) : (
                            <Link
                              href={`/admin/users/${user.id}`}
                              className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                              title="View Details"
                            >
                              <LuEye className="size-3.5" />
                            </Link>
                          )}
                          <button
                            disabled={isAdmin}
                            onClick={() => setDeletingUser(user)}
                            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
                            title={
                              isAdmin
                                ? "Admin accounts cannot be deleted"
                                : "Delete"
                            }
                          >
                            <LuTrash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Users Cards (Mobile) */}
          <div className="flex flex-col gap-3 md:hidden">
            {users.map((user) => {
              const isAdmin = user.role === "admin";
              if (isAdmin) {
                return (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm opacity-60 cursor-not-allowed"
                    title="Admin users cannot be managed"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <LuUsers className="size-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="truncate text-xs font-semibold text-foreground">
                        {user.name}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        @{user.username}
                      </span>
                    </div>
                    <div className="ml-auto flex flex-col items-end gap-1">
                      <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-blue-500/10 text-blue-600">
                        {user.role}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${user.is_active !== false ? "text-green-600" : "text-red-600"}`}
                      >
                        {user.is_active !== false ? "Active" : "Suspended"}
                      </span>
                    </div>
                  </div>
                );
              }
              return (
                <Link
                  key={user.id}
                  href={`/admin/users/${user.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <LuUsers className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      @{user.username}
                    </span>
                  </div>
                  <div className="ml-auto flex flex-col items-end gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        user.role === "admin"
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-purple-500/10 text-purple-600"
                      }`}
                    >
                      {user.role}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${user.is_active !== false ? "text-green-600" : "text-red-600"}`}
                    >
                      {user.is_active !== false ? "Active" : "Suspended"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Page {meta.current_page} of {meta.last_page} · {meta.total}{" "}
                total
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40"
                >
                  <LuChevronLeft className="size-3.5" /> Prev
                </button>
                <button
                  onClick={() => setPage(Math.min(meta.last_page, page + 1))}
                  disabled={page >= meta.last_page}
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40"
                >
                  Next <LuChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Delete User Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => {
          if (deletingUser) deleteMutation.mutate(deletingUser.id);
        }}
        title={`Delete "${deletingUser?.name}"?`}
        description="Are you sure you want to permanently delete this user account and their associated storefront link? This action cannot be undone."
        confirmText="Delete User"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
