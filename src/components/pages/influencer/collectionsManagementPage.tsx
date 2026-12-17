"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  getMyCollections,
  getCollection,
  createCollection,
  updateCollection,
  deleteCollection,
  addProductsToCollection,
  removeProductFromCollection,
  reorderCollectionProducts,
  getMyProducts,
} from "@/lib/api/influencer";
import { Collection, Product } from "@/lib/types";
import ConfirmModal from "@/components/common/ConfirmModal";
import ImageUpload from "@/components/common/ImageUpload";
import { CardGridSkeleton } from "@/components/common/SkeletonLoaders";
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
  LuArrowUp,
  LuArrowDown,
  LuListFilter,
  LuGripVertical,
  LuExternalLink,
} from "react-icons/lu";

function SortableCollectionItem({
  prod,
  idx,
  total,
  isPending,
  onMove,
  onRemove,
}: {
  prod: Product;
  idx: number;
  total: number;
  isPending: boolean;
  onMove: (idx: number, dir: "up" | "down") => void;
  onRemove: (productId: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prod.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between rounded-xl border bg-card p-3 shadow-xs ${
        isDragging ? "border-primary ring-2 ring-primary/30 shadow-lg" : "border-border"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          <LuGripVertical className="size-4" />
        </button>
        <span className="flex size-6 items-center justify-center rounded-lg bg-muted text-[10px] font-semibold text-muted-foreground">
          #{idx + 1}
        </span>
        {prod.images?.[0] && (
          <img
            src={prod.images[0]}
            alt={prod.title}
            className="size-8 rounded-lg object-cover bg-muted"
          />
        )}
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-foreground">
            {prod.title}
          </span>
          <span className="text-[10px] text-muted-foreground font-mono">
            ${parseFloat(String(prod.price)).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onMove(idx, "up")}
          disabled={idx === 0 || isPending}
          className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted disabled:opacity-20"
          title="Move Up"
        >
          <LuArrowUp className="size-3.5 font-semibold" />
        </button>
        <button
          onClick={() => onMove(idx, "down")}
          disabled={idx === total - 1 || isPending}
          className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted disabled:opacity-20"
          title="Move Down"
        >
          <LuArrowDown className="size-3.5 font-semibold" />
        </button>
        <button
          onClick={() => onRemove(prod.id)}
          disabled={isPending}
          className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
          title="Remove from collection"
        >
          <LuTrash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

function CollectionsManagementPage() {
  const queryClient = useQueryClient();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(
    null,
  );
  const [deletingCollection, setDeletingCollection] =
    useState<Collection | null>(null);
  const [managingCollectionId, setManagingCollectionId] = useState<
    number | null
  >(null);

  // Form State for Collection Create/Edit
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    avatar: "",
    cover_image: "",
    is_active: true,
  });
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [initialFormData, setInitialFormData] = useState<typeof formData | null>(
    null,
  );

  // Selected Products State for Adding to Collection
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);

  // Fetch Collections List
  const { data, isLoading } = useQuery({
    queryKey: ["my-collections"],
    queryFn: () => getMyCollections(1, 100),
  });

  const rawCollectionsData = data?.data;
  const collectionsList: Collection[] = Array.isArray(rawCollectionsData)
    ? rawCollectionsData
    : Array.isArray(
          (rawCollectionsData as unknown as { data?: Collection[] })?.data,
        )
      ? (rawCollectionsData as unknown as { data: Collection[] }).data || []
      : [];

  // Fetch Single Collection Detail (when managing products)
  const { data: collectionDetailData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["collection-detail", managingCollectionId],
    queryFn: () => getCollection(managingCollectionId!),
    enabled: Boolean(managingCollectionId),
  });

  const activeCollection: Collection | null =
    collectionDetailData?.data || null;

  // Fetch Creator Products (for adding to collection)
  const { data: productsData } = useQuery({
    queryKey: ["my-products"],
    queryFn: () => getMyProducts(1, 100),
    enabled: Boolean(managingCollectionId),
  });

  const rawProductsData = productsData?.data;
  const allProducts: Product[] = Array.isArray(rawProductsData)
    ? rawProductsData
    : Array.isArray((rawProductsData as unknown as { data?: Product[] })?.data)
      ? (rawProductsData as unknown as { data: Product[] }).data || []
      : [];

  // Collection CRUD Mutations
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
      toast.error(
        err.response?.data?.message || "Failed to delete collection.",
      );
      setDeletingCollection(null);
    },
  });

  const toggleCollectionActiveMutation = useMutation({
    mutationFn: (col: Collection) =>
      updateCollection(col.id, {
        name: col.name,
        description: col.description || "",
        is_active: !col.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Collection status updated.");
      queryClient.invalidateQueries({ queryKey: ["my-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to update collection status.",
      );
    },
  });

  // Collection Products Mutations
  const addProductsMutation = useMutation({
    mutationFn: ({
      collectionId,
      productIds,
    }: {
      collectionId: number;
      productIds: number[];
    }) => addProductsToCollection(collectionId, productIds),
    onSuccess: (res) => {
      toast.success(res.message || "Products added to collection!");
      setSelectedProductIds([]);
      if (managingCollectionId) {
        queryClient.invalidateQueries({
          queryKey: ["collection-detail", managingCollectionId],
        });
      }
      queryClient.invalidateQueries({ queryKey: ["my-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to add products.");
    },
  });

  const removeProductMutation = useMutation({
    mutationFn: ({
      collectionId,
      productId,
    }: {
      collectionId: number;
      productId: number;
    }) => removeProductFromCollection(collectionId, productId),
    onSuccess: (res) => {
      toast.success(res.message || "Product removed from collection.");
      if (managingCollectionId) {
        queryClient.invalidateQueries({
          queryKey: ["collection-detail", managingCollectionId],
        });
      }
      queryClient.invalidateQueries({ queryKey: ["my-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove product.");
    },
  });

  const reorderProductsMutation = useMutation({
    mutationFn: ({
      collectionId,
      orders,
    }: {
      collectionId: number;
      orders: { product_id: number; display_order: number }[];
    }) => reorderCollectionProducts(collectionId, orders),
    onSuccess: (res, variables) => {
      toast.success(res.message || "Products reordered successfully.");
      if (res.data) {
        queryClient.setQueryData(
          ["collection-detail", variables.collectionId],
          res,
        );
      }
      queryClient.invalidateQueries({
        queryKey: ["collection-detail", variables.collectionId],
      });
      queryClient.invalidateQueries({ queryKey: ["my-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to reorder products.");
    },
  });

  const toSlug = (val: string) =>
    val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const handleOpenAddModal = () => {
    setEditingCollection(null);
    setInitialFormData(null);
    setIsSlugEdited(false);
    setFormData({
      name: "",
      slug: "",
      description: "",
      avatar: "",
      cover_image: "",
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (col: Collection) => {
    setEditingCollection(col);
    setIsSlugEdited(true);
    const initialData = {
      name: col.name || "",
      slug: col.slug || "",
      description: col.description || "",
      avatar: col.avatar || "",
      cover_image: col.cover_image || "",
      is_active: col.is_active,
    };
    setInitialFormData(initialData);
    setFormData(initialData);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Collection name is required.");
      return;
    }

    if (editingCollection && initialFormData) {
      const isUnchanged =
        formData.name.trim() === initialFormData.name.trim() &&
        formData.slug.trim() === initialFormData.slug.trim() &&
        (formData.description.trim() || "") ===
          (initialFormData.description.trim() || "") &&
        (formData.avatar || "") === (initialFormData.avatar || "") &&
        (formData.cover_image || "") === (initialFormData.cover_image || "") &&
        formData.is_active === initialFormData.is_active;

      if (isUnchanged) {
        toast.info("No changes detected.");
        setIsModalOpen(false);
        setEditingCollection(null);
        setInitialFormData(null);
        return;
      }
    }

    saveMutation.mutate(formData);
  };

  const handleAddSelectedProducts = () => {
    if (!managingCollectionId || selectedProductIds.length === 0) return;
    addProductsMutation.mutate({
      collectionId: managingCollectionId,
      productIds: selectedProductIds,
    });
  };

  const handleMoveCollectionProduct = (
    index: number,
    direction: "up" | "down",
  ) => {
    if (!activeCollection || !activeCollection.products) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activeCollection.products.length)
      return;

    const updated = [...activeCollection.products];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const ordersPayload = updated.map((prod, idx) => ({
      product_id: prod.id,
      display_order: idx,
    }));

    reorderProductsMutation.mutate({
      collectionId: activeCollection.id,
      orders: ordersPayload,
    });
  };

  const handleCollectionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !activeCollection?.products) return;

    const oldIndex = activeCollection.products.findIndex(
      (p) => p.id === active.id,
    );
    const newIndex = activeCollection.products.findIndex(
      (p) => p.id === over.id,
    );
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(activeCollection.products, oldIndex, newIndex);
    reorderProductsMutation.mutate({
      collectionId: activeCollection.id,
      orders: reordered.map((prod, idx) => ({
        product_id: prod.id,
        display_order: idx,
      })),
    });
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            My Product Collections
          </h1>
          <p className="text-xs text-muted-foreground">
            Group your recommended products into curated collections for your
            followers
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
        <CardGridSkeleton count={6} />
      ) : collectionsList.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 mb-4">
            <LuFolderKanban className="size-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            No collections yet
          </h2>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Group your favorite products into collections like "My Camera Setup"
            or "Daily Essentials"!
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
                  <button
                    type="button"
                    onClick={() => toggleCollectionActiveMutation.mutate(col)}
                    disabled={toggleCollectionActiveMutation.isPending}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all cursor-pointer active:scale-95 border ${
                      col.is_active
                        ? "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30 hover:bg-green-500/25"
                        : "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30 hover:bg-red-500/25"
                    }`}
                    title={
                      col.is_active
                        ? "Click to set Inactive"
                        : "Click to set Active"
                    }
                  >
                    <span
                      className={`size-1.5 rounded-full ${col.is_active ? "bg-green-600" : "bg-red-600"}`}
                    />
                    <span>{col.is_active ? "Active" : "Inactive"}</span>
                  </button>
                </div>

                <h3 className="text-base font-semibold text-foreground">
                  {col.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {col.description || "No description provided."}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-border pt-3">
                <div className="flex items-center justify-between">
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

                <button
                  onClick={() => {
                    setManagingCollectionId(col.id);
                    setSelectedProductIds([]);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-muted/60 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  <LuListFilter className="size-4 text-primary" />
                  <span>Manage Products</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Collection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-md max-h-[90vh] flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-base font-semibold text-foreground">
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
                <label className="text-xs font-semibold text-foreground">
                  Collection Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      name,
                      slug: !isSlugEdited ? toSlug(name) : prev.slug,
                    }));
                  }}
                  placeholder="e.g. My Camera Setup"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">
                  Collection Slug *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => {
                    setIsSlugEdited(true);
                    setFormData((prev) => ({
                      ...prev,
                      slug: toSlug(e.target.value),
                    }));
                  }}
                  placeholder="e.g. my-camera-setup"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-muted-foreground font-mono truncate">
                  URL: /collection/{formData.slug || "collection-slug"}
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="What is this collection about?"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ImageUpload
                  label="Profile Image"
                  value={formData.avatar}
                  onChange={(url) => setFormData({ ...formData, avatar: url })}
                />
                <ImageUpload
                  label="Cover Image"
                  value={formData.cover_image}
                  onChange={(url) =>
                    setFormData({ ...formData, cover_image: url })
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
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

      {/* Manage Collection Products Modal */}
      {managingCollectionId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-2xl max-h-[90vh] flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Manage Products: {activeCollection?.name || "Collection"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Add, remove, and reorder products inside this collection
                </p>
              </div>
              <div className="flex items-center gap-2">
                {activeCollection?.slug && (
                  <a
                    href={`/collection/${encodeURIComponent(activeCollection.slug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                  >
                    <LuExternalLink className="size-3.5" />
                    <span>View Public</span>
                  </a>
                )}
                <button
                  onClick={() => setManagingCollectionId(null)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                >
                  <LuX className="size-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            {isLoadingDetail ? (
              <div className="flex min-h-[30vh] items-center justify-center p-6">
                <LuLoader className="size-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="flex flex-1 flex-col overflow-y-auto p-6 gap-6">
                {/* Section 1: Add New Products */}
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4">
                  <h3 className="text-xs font-semibold text-foreground">
                    Add Products to Collection
                  </h3>
                  {allProducts.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No products available to add.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="max-h-40 overflow-y-auto space-y-1.5 pr-2">
                        {allProducts
                          .filter(
                            (prod) =>
                              !activeCollection?.products?.some(
                                (cp) => cp.id === prod.id,
                              ),
                          )
                          .map((prod) => {
                            const isChecked = selectedProductIds.includes(
                              prod.id,
                            );
                            return (
                              <label
                                key={prod.id}
                                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition-all ${
                                  isChecked
                                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                                    : "border-border bg-card hover:border-primary/50"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setSelectedProductIds([
                                          ...selectedProductIds,
                                          prod.id,
                                        ]);
                                      } else {
                                        setSelectedProductIds(
                                          selectedProductIds.filter(
                                            (id) => id !== prod.id,
                                          ),
                                        );
                                      }
                                    }}
                                    className="sr-only"
                                  />
                                  <span
                                    className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                      isChecked
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-border bg-background text-transparent"
                                    }`}
                                  >
                                    <LuCheck className="size-3.5" />
                                  </span>
                                  <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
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
                                  <span className="truncate text-foreground font-semibold">
                                    {prod.title}
                                  </span>
                                </div>
                                <span className="shrink-0 text-muted-foreground font-mono text-[11px]">
                                  ${parseFloat(String(prod.price)).toFixed(2)}
                                </span>
                              </label>
                            );
                          })}
                      </div>

                      <div className="flex justify-end pt-2 border-t border-border">
                        <button
                          onClick={handleAddSelectedProducts}
                          disabled={
                            selectedProductIds.length === 0 ||
                            addProductsMutation.isPending
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-40"
                        >
                          {addProductsMutation.isPending ? (
                            <LuLoader className="size-4 animate-spin" />
                          ) : (
                            <LuPlus className="size-4" />
                          )}
                          <span>
                            Add ({selectedProductIds.length}) Products
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Existing Products List & Reorder */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-xs font-semibold text-foreground">
                    Current Products in Collection (
                    {activeCollection?.products?.length || 0})
                  </h3>

                  {!activeCollection?.products ||
                  activeCollection.products.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No products in this collection yet.
                    </p>
                  ) : (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleCollectionDragEnd}
                    >
                      <SortableContext
                        items={activeCollection.products.map((p) => p.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="flex flex-col gap-2">
                          {activeCollection.products.map((prod, idx) => (
                            <SortableCollectionItem
                              key={prod.id}
                              prod={prod}
                              idx={idx}
                              total={activeCollection.products!.length}
                              isPending={
                                reorderProductsMutation.isPending ||
                                removeProductMutation.isPending
                              }
                              onMove={handleMoveCollectionProduct}
                              onRemove={(productId) =>
                                removeProductMutation.mutate({
                                  collectionId: activeCollection.id,
                                  productId,
                                })
                              }
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  )}
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-border px-6 py-3 bg-muted/20">
              <button
                onClick={() => setManagingCollectionId(null)}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                Done
              </button>
            </div>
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
