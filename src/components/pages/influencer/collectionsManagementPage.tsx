"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyCollections,
  createCollection,
  updateCollection,
  deleteCollection,
} from "@/lib/api/influencer";
import { Collection } from "@/lib/types";
import ConfirmModal from "@/components/common/ConfirmModal";
import { toast } from "sonner";
import {
  LuFolderKanban,
  LuPlus,
  LuPencil,
  LuTrash2,
  LuPackage,
  LuX,
  LuCheck,
  LuLoader,
} from "react-icons/lu";

function CollectionsManagementPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [deletingCollection, setDeletingCollection] = useState<Collection | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    is_active: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["my-collections"],
    queryFn: () => getMyCollections(1, 100),
  });

  const collectionsList: Collection[] = data?.data || [];

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => {
      if (editingCollection) {
        return updateCollection(editingCollection.id, payload);
      }
      return createCollection(payload);
    },
    onSuccess: (res) => {
      toast.success(res.message || "Collection saved successfully!");
      setIsModalOpen(false);
      setEditingCollection(null);
      queryClient.invalidateQueries({ queryKey: ["my-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to save collection.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteCollection(id),
    onSuccess: (res) => {
      toast.success(res.message || "Collection deleted successfully.");
      setDeletingCollection(null);
      queryClient.invalidateQueries({ queryKey: ["my-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete collection.");
      setDeletingCollection(null);
    },
  });

  const handleOpenAddModal = () => {
    setEditingCollection(null);
    setFormData({ name: "", description: "", is_active: true });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (col: Collection) => {
    setEditingCollection(col);
    setFormData({
      name: col.name,
      description: col.description || "",
      is_active: col.is_active,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Collection name is required.");
      return;
    }
    saveMutation.mutate(formData);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            My Product Collections
          </h1>
          <p className="text-xs text-muted-foreground">
            Group your recommended products into curated collections for your followers
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95 hover:bg-primary/90"
        >
          <LuPlus className="size-4" />
          <span>Create Collection</span>
        </button>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <LuLoader className="size-8 animate-spin text-primary" />
        </div>
      ) : collectionsList.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 mb-4">
            <LuFolderKanban className="size-8 text-primary" />
          </div>
          <h2 className="text-lg font-bold text-foreground">No collections yet</h2>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Group your favorite products into collections like "My Camera Setup" or "Daily Essentials"!
          </p>
          <button
            onClick={handleOpenAddModal}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all"
          >
            <LuPlus className="size-4" />
            <span>Create First Collection</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collectionsList.map((col) => (
            <div
              key={col.id}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <LuFolderKanban className="size-5" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      col.is_active
                        ? "bg-green-500/10 text-green-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {col.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <h3 className="text-base font-bold text-foreground">{col.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {col.description || "No description provided."}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <LuPackage className="size-3.5" />
                  {col.products?.length || 0} products
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(col)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    title="Edit Collection"
                  >
                    <LuPencil className="size-4" />
                  </button>
                  <button
                    onClick={() => setDeletingCollection(col)}
                    className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
                    title="Delete Collection"
                  >
                    <LuTrash2 className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-md flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-bold text-foreground">
                {editingCollection ? "Edit Collection" : "Create Collection"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
              >
                <LuX className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground">Collection Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. My Camera Setup"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What is this collection about?"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="rounded border-border text-primary focus:ring-primary cursor-pointer"
                />
                <span>Active (visible on storefront)</span>
              </label>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
                >
                  {saveMutation.isPending ? (
                    <>
                      <LuLoader className="size-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <LuCheck className="size-4" />
                      <span>Save Collection</span>
                    </>
                  )}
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
        title={`Delete Collection "${deletingCollection?.name}"?`}
        description="Are you sure you want to delete this collection? Products inside the collection will not be deleted."
        confirmText="Delete Collection"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

export default CollectionsManagementPage;
