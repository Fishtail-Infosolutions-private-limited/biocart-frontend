"use client";

import { useState, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getAdminCollections,
  createAdminUserCollection,
  deleteAdminCollection,
  AdminCollection,
} from "@/lib/api/admin/products";
import { getUsers, AdminUser } from "@/lib/api/admin/users";
import ConfirmModal from "@/components/common/ConfirmModal";
import ImageUpload from "@/components/common/ImageUpload";
import { CardGridSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  LuFolderKanban,
  LuPlus,
  LuSearch,
  LuTrash2,
  LuExternalLink,
  LuChevronRight,
  LuUser,
  LuX,
  LuLoader,
  LuPackage,
} from "react-icons/lu";

function AdminCollectionsContent() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedInfluencerId, setSelectedInfluencerId] = useState<string>("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deletingCollection, setDeletingCollection] =
    useState<AdminCollection | null>(null);

  const [createForm, setCreateForm] = useState({
    influencer_id: "",
    name: "",
    slug: "",
    description: "",
    avatar: "",
    cover_image: "",
    is_active: true,
  });
  const [isSlugEdited, setIsSlugEdited] = useState(false);

  const toSlug = (val: string) =>
    val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const { data: usersData } = useQuery({
    queryKey: ["admin-influencers-select"],
    queryFn: () => getUsers({ role: "influencer", per_page: 100 }),
  });

  const influencers: AdminUser[] = (() => {
    const raw = usersData?.data;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === "object" && "data" in raw && Array.isArray((raw as { data: AdminUser[] }).data)) {
      return (raw as { data: AdminUser[] }).data;
    }
    return [];
  })();

  const { data, isLoading } = useQuery({
    queryKey: [
      "admin-collections",
      { search, influencer_id: selectedInfluencerId },
    ],
    queryFn: () =>
      getAdminCollections({
        search: search || undefined,
        influencer_id: selectedInfluencerId
          ? Number(selectedInfluencerId)
          : undefined,
        per_page: 50,
      }),
  });

  const collections: (AdminCollection & {
    influencer?: { id: number; name: string; username: string; avatar: string | null };
  })[] = (() => {
    const raw = data?.data;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === "object" && "data" in raw && Array.isArray((raw as { data: AdminCollection[] }).data)) {
      return (raw as { data: AdminCollection[] }).data;
    }
    return [];
  })();

  const createMutation = useMutation({
    mutationFn: () =>
      createAdminUserCollection(Number(createForm.influencer_id), {
        name: createForm.name,
        slug: createForm.slug || undefined,
        description: createForm.description || undefined,
        avatar: createForm.avatar || null,
        cover_image: createForm.cover_image || null,
        is_active: createForm.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Collection created successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
      setIsCreateOpen(false);
      setCreateForm({
        influencer_id: "",
        name: "",
        slug: "",
        description: "",
        avatar: "",
        cover_image: "",
        is_active: true,
      });
      setIsSlugEdited(false);
      if (res.data?.id) {
        router.push(`/admin/collections/${res.data.id}`);
      }
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to create collection.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminCollection,
    onSuccess: (res) => {
      toast.success(res.message || "Collection deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
      setDeletingCollection(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete collection.",
      );
      setDeletingCollection(null);
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Collections
          </h1>
          <p className="text-sm text-muted-foreground">
            Create and manage collections, open a collection to manage &amp;
            reorder its products
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-all cursor-pointer"
        >
          <LuPlus className="size-4" />
          <span>Create Collection</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm">
          <LuSearch className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground z-10" />
          <Input
            type="text"
            placeholder="Search collections..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <select
          value={selectedInfluencerId}
          onChange={(e) => setSelectedInfluencerId(e.target.value)}
          className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground"
        >
          <option value="">All Influencers</option>
          {influencers.map((inf) => (
            <option key={inf.id} value={inf.id}>
              {inf.name} (@{inf.username})
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : collections.length === 0 ? (
        <div className="flex min-h-[35vh] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <LuFolderKanban className="size-10 text-muted-foreground/40" />
          <p className="text-sm font-semibold text-foreground">
            No collections found
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground cursor-pointer"
          >
            <LuPlus className="size-4" /> Create First Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <div
              key={collection.id}
              onClick={() => router.push(`/admin/collections/${collection.id}`)}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/50 hover:shadow-md cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <LuFolderKanban className="size-4.5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {collection.name}
                      </h3>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          collection.is_active
                            ? "bg-green-500/10 text-green-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {collection.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                  <LuChevronRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>

                {collection.description && (
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {collection.description}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-3">
                  {collection.influencer && (
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <LuUser className="size-3.5 text-muted-foreground" />
                      @{collection.influencer.username}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <LuPackage className="size-3.5" />
                    {collection.products_count ?? collection.products?.length ?? 0}
                  </span>
                </div>

                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={`/collection/${encodeURIComponent(collection.slug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                    title="Open public collection page"
                  >
                    <LuExternalLink className="size-3.5" />
                  </a>
                  <button
                    onClick={() => setDeletingCollection(collection)}
                    className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                    title="Delete collection"
                  >
                    <LuTrash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Collection Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                Create Collection
              </h2>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
              >
                <LuX className="size-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!createForm.influencer_id) {
                  toast.error("Please select an influencer.");
                  return;
                }
                createMutation.mutate();
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Influencer *
                </label>
                <select
                  required
                  value={createForm.influencer_id}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      influencer_id: e.target.value,
                    }))
                  }
                  className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-foreground"
                >
                  <option value="">Select an influencer...</option>
                  {influencers.map((inf) => (
                    <option key={inf.id} value={inf.id}>
                      {inf.name} (@{inf.username})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Collection Name *
                </label>
                <Input
                  required
                  value={createForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setCreateForm((p) => ({
                      ...p,
                      name,
                      slug: !isSlugEdited ? toSlug(name) : p.slug,
                    }));
                  }}
                  placeholder="e.g. Summer Essentials"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Collection Slug *
                </label>
                <Input
                  required
                  value={createForm.slug}
                  onChange={(e) => {
                    setIsSlugEdited(true);
                    setCreateForm((p) => ({
                      ...p,
                      slug: toSlug(e.target.value),
                    }));
                  }}
                  placeholder="e.g. summer-essentials"
                  className="font-mono"
                />
                <p className="text-[11px] text-muted-foreground font-mono truncate">
                  URL: /collection/{createForm.slug || "collection-slug"}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Short description..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ImageUpload
                  label="Profile Image"
                  value={createForm.avatar}
                  onChange={(url) =>
                    setCreateForm((p) => ({ ...p, avatar: url }))
                  }
                />
                <ImageUpload
                  label="Cover Image"
                  value={createForm.cover_image}
                  onChange={(url) =>
                    setCreateForm((p) => ({ ...p, cover_image: url }))
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={createForm.is_active}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      is_active: e.target.checked,
                    }))
                  }
                  className="size-4 accent-primary"
                />
                <span>Active (visible on storefront)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {createMutation.isPending && (
                    <LuLoader className="size-3.5 animate-spin" />
                  )}
                  <span>Create &amp; Open</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingCollection)}
        onClose={() => setDeletingCollection(null)}
        onConfirm={() => {
          if (deletingCollection) deleteMutation.mutate(deletingCollection.id);
        }}
        title="Delete Collection"
        description={`Are you sure you want to delete "${deletingCollection?.name}"? Products will not be deleted.`}
        confirmText="Delete Collection"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

export default function AdminCollectionsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <LuLoader className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <AdminCollectionsContent />
    </Suspense>
  );
}
