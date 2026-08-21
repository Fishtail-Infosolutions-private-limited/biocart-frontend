"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  Category,
} from "@/lib/api/admin";
import ImageUpload from "@/components/common/ImageUpload";
import ConfirmModal from "@/components/common/ConfirmModal";
import { TableSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  LuLayers,
  LuPlus,
  LuSearch,
  LuLoader,
  LuPencil,
  LuTrash2,
  LuX,
  LuCheck,
  LuFolderKanban,
} from "react-icons/lu";

// Helper function to extract exact error message from Laravel response
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractErrorMessage(err: any, fallback: string): string {
  if (err?.response?.data?.errors) {
    const firstKey = Object.keys(err.response.data.errors)[0];
    if (
      firstKey &&
      Array.isArray(err.response.data.errors[firstKey]) &&
      err.response.data.errors[firstKey][0]
    ) {
      return err.response.data.errors[firstKey][0];
    }
  }
  return err?.response?.data?.message || fallback;
}

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [initialCategoryData, setInitialCategoryData] = useState<{
    name: string;
    description: string;
    icon: string;
    isActive: boolean;
  } | null>(null);

  // Fetch Categories Query
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: getCategories,
  });

  const rawCategories = data?.data;
  const categories: Category[] = Array.isArray(rawCategories)
    ? rawCategories
    : Array.isArray((rawCategories as unknown as { data: Category[] })?.data)
      ? (rawCategories as unknown as { data: Category[] }).data
      : Array.isArray(data)
        ? (data as unknown as Category[])
        : [];

  // Filtered categories
  const filteredCategories = categories.filter(
    (cat) =>
      cat?.name?.toLowerCase().includes(search.toLowerCase()) ||
      cat?.slug?.toLowerCase().includes(search.toLowerCase()) ||
      (cat?.description &&
        cat.description.toLowerCase().includes(search.toLowerCase())),
  );

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: (res) => {
      toast.success(res.message || "Category created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      closeModal();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = extractErrorMessage(err, "Failed to create category.");
      toast.error(msg);
    },
  });

  // Update Mutation
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Parameters<typeof updateCategory>[1];
    }) => updateCategory(id, data),
    onSuccess: (res) => {
      toast.success(res.message || "Category updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      closeModal();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = extractErrorMessage(err, "Failed to update category.");
      toast.error(msg);
    },
  });

  // Quick Toggle Active/Inactive Mutation
  const toggleActiveMutation = useMutation({
    mutationFn: (cat: Category) =>
      updateCategory(cat.id, {
        name: cat.name,
        is_active: !cat.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Category status updated.");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = extractErrorMessage(err, "Failed to update category status.");
      toast.error(msg);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: (res) => {
      toast.success(res.message || "Category deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setDeletingCategory(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg = extractErrorMessage(
        err,
        "Cannot delete category because it has associated products.",
      );
      toast.error(msg);
      setDeletingCategory(null);
    },
  });

  const openCreateModal = () => {
    setEditingCategory(null);
    setInitialCategoryData(null);
    setName("");
    setDescription("");
    setIcon("");
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = async (cat: Category) => {
    setEditingCategory(cat);
    const initData = {
      name: cat.name || "",
      description: cat.description || "",
      icon: cat.icon || "",
      isActive: cat.is_active ?? true,
    };
    setInitialCategoryData(initData);
    setName(initData.name);
    setDescription(initData.description);
    setIcon(initData.icon);
    setIsActive(initData.isActive);
    setIsModalOpen(true);
    setIsLoadingDetails(true);

    try {
      const res = await getCategory(cat.id);
      if (res?.data) {
        setEditingCategory(res.data);
        const detailedData = {
          name: res.data.name || cat.name || "",
          description: res.data.description || "",
          icon: res.data.icon || "",
          isActive: res.data.is_active ?? true,
        };
        setInitialCategoryData(detailedData);
        setName(detailedData.name);
        setDescription(detailedData.description);
        setIcon(detailedData.icon);
        setIsActive(detailedData.isActive);
      }
    } catch {
      // Fallback to initial values if request fails
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
    setInitialCategoryData(null);
    setIsLoadingDetails(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    const trimmedIcon = icon.trim();
    const finalIcon = trimmedIcon ? trimmedIcon : null;

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      icon: finalIcon,
      is_active: isActive,
    };

    if (editingCategory) {
      if (initialCategoryData) {
        const isUnchanged =
          name.trim() === initialCategoryData.name.trim() &&
          (description.trim() || null) ===
            (initialCategoryData.description.trim() || null) &&
          finalIcon === (initialCategoryData.icon.trim() || null) &&
          isActive === initialCategoryData.isActive;

        if (isUnchanged) {
          toast.info("No changes detected.");
          closeModal();
          return;
        }
      }

      updateMutation.mutate({
        id: editingCategory.id,
        data: payload,
      });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Category Management
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Create, update, and manage global product categories across the
            BioCart platform
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
        >
          <LuPlus className="size-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <LuSearch className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground z-10" />
        <Input
          type="text"
          placeholder="Search categories by name, slug, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Error State */}
      {isError && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-8 text-center">
          <p className="text-sm font-semibold text-destructive">
            Failed to load categories:{" "}
            {(error as any)?.response?.data?.message ||
              (error as any)?.message ||
              "Network Error"}
          </p>
          <button
            onClick={() => refetch()}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 cursor-pointer"
          >
            Retry Loading Categories
          </button>
        </div>
      )}

      {/* Categories Table / List */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : filteredCategories.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center rounded-2xl border border-dashed border-border bg-card p-8">
          <LuLayers className="size-10 text-muted-foreground/50" />
          <p className="text-sm font-semibold text-muted-foreground">
            {search
              ? "No categories matching your search query."
              : "No categories found."}
          </p>
          <button
            onClick={openCreateModal}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            + Create First Category
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Icon & Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Slug
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Description
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Status (Click to Toggle)
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-muted/30"
                  >
                    {/* Icon & Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                          {cat.icon ? (
                            <img
                              src={cat.icon}
                              alt={cat.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <LuFolderKanban className="size-4 text-primary" />
                          )}
                        </div>
                        <span className="font-semibold text-foreground">
                          {cat.name}
                        </span>
                      </div>
                    </td>

                    {/* Slug */}
                    <td className="px-4 py-3">
                      <code className="rounded bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground">
                        {cat.slug}
                      </code>
                    </td>

                    {/* Description */}
                    <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">
                      {cat.description || "—"}
                    </td>

                    {/* Active / Inactive Toggle Button */}
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActiveMutation.mutate(cat)}
                        disabled={
                          toggleActiveMutation.isPending &&
                          toggleActiveMutation.variables?.id === cat.id
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all cursor-pointer active:scale-95 border ${
                          cat.is_active !== false
                            ? "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30 hover:bg-green-500/25"
                            : "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30 hover:bg-red-500/25"
                        }`}
                        title={
                          cat.is_active !== false
                            ? "Click to set Inactive"
                            : "Click to set Active"
                        }
                      >
                        <span
                          className={`size-1.5 rounded-full ${cat.is_active !== false ? "bg-green-600" : "bg-red-600"}`}
                        />
                        <span>
                          {cat.is_active !== false ? "Active" : "Inactive"}
                        </span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(cat)}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                          title="Edit Category"
                        >
                          <LuPencil className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingCategory(cat)}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                          title="Delete Category"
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

          {/* Mobile Grid Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
                    {cat.icon ? (
                      <img
                        src={cat.icon}
                        alt={cat.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <LuFolderKanban className="size-5 text-primary" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {cat.name}
                    </span>
                    <span className="truncate text-[10px] text-muted-foreground font-mono">
                      slug: {cat.slug}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Toggle Active Button */}
                  <button
                    type="button"
                    onClick={() => toggleActiveMutation.mutate(cat)}
                    disabled={
                      toggleActiveMutation.isPending &&
                      toggleActiveMutation.variables?.id === cat.id
                    }
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold transition-all cursor-pointer active:scale-95 border ${
                      cat.is_active !== false
                        ? "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30"
                        : "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30"
                    }`}
                  >
                    <span
                      className={`size-1 rounded-full ${cat.is_active !== false ? "bg-green-600" : "bg-red-600"}`}
                    />
                    <span>
                      {cat.is_active !== false ? "Active" : "Inactive"}
                    </span>
                  </button>

                  <button
                    onClick={() => openEditModal(cat)}
                    className="flex size-8 items-center justify-center rounded-xl bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Edit"
                  >
                    <LuPencil className="size-4" />
                  </button>
                  <button
                    onClick={() => setDeletingCategory(cat)}
                    className="flex size-8 items-center justify-center rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 cursor-pointer"
                    title="Delete"
                  >
                    <LuTrash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* CREATE / EDIT CATEGORY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex w-full max-w-lg flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-foreground">
                  {editingCategory
                    ? `Edit Category: ${editingCategory.name}`
                    : "Create New Category"}
                </h2>
                {isLoadingDetails && (
                  <LuLoader className="size-4 animate-spin text-primary" />
                )}
              </div>
              <button
                onClick={closeModal}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <LuX className="size-4" />
              </button>
            </div>

            {/* Modal Content / Form */}
            {isLoadingDetails ? (
              <div className="flex flex-col gap-4 animate-pulse py-2">
                <div className="space-y-2">
                  <div className="h-3.5 w-28 rounded bg-muted" />
                  <div className="h-10 w-full rounded-xl bg-muted" />
                </div>
                <div className="space-y-2">
                  <div className="h-3.5 w-20 rounded bg-muted" />
                  <div className="h-20 w-full rounded-xl bg-muted" />
                </div>
                <div className="space-y-2">
                  <div className="h-3.5 w-36 rounded bg-muted" />
                  <div className="h-10 w-full rounded-xl bg-muted" />
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <div className="size-4 rounded bg-muted" />
                  <div className="h-3.5 w-48 rounded bg-muted" />
                </div>
                <div className="mt-4 flex justify-end gap-3 border-t border-border pt-4">
                  <div className="h-9 w-20 rounded-xl bg-muted" />
                  <div className="h-9 w-28 rounded-xl bg-muted" />
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Category Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Electronics & Gadgets"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Gadgets, devices, and tech accessories..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                {/* Icon Image Upload */}
                <ImageUpload
                  value={icon}
                  onChange={(url) => setIcon(url)}
                  label="Category Icon / Cover Image"
                  placeholder="https://cdn.example.com/icon.png"
                />

                {/* Modal Actions */}
                <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      createMutation.isPending || updateMutation.isPending
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-md transition-all hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                  >
                    {createMutation.isPending || updateMutation.isPending ? (
                      <>
                        <LuLoader className="size-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <LuCheck className="size-4" />
                        <span>
                          {editingCategory ? "Save Changes" : "Create Category"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delete Category Modal */}
      {deletingCategory && (
        <ConfirmModal
          isOpen={Boolean(deletingCategory)}
          onClose={() => setDeletingCategory(null)}
          onConfirm={() => {
            if (deletingCategory) deleteMutation.mutate(deletingCategory.id);
          }}
          title={`Delete Category "${deletingCategory.name}"?`}
          description="Are you sure you want to delete this category? Note: Categories with associated products cannot be deleted."
          confirmText="Delete Category"
          variant="destructive"
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
