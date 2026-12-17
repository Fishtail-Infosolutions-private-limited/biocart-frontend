"use client";

import { useState, useEffect, use } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  getAdminCollection,
  getAdminUserProducts,
  updateAdminCollection,
  deleteAdminCollection,
  addProductsToCollection,
  removeProductFromCollection,
  reorderCollectionProducts,
  AdminProduct,
} from "@/lib/api/admin/products";
import ConfirmModal from "@/components/common/ConfirmModal";
import ImageUpload from "@/components/common/ImageUpload";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  LuArrowLeft,
  LuCheck,
  LuExternalLink,
  LuGripVertical,
  LuLoader,
  LuPackage,
  LuPlus,
  LuSave,
  LuTrash2,
  LuUser,
} from "react-icons/lu";

function SortableCollectionProduct({
  product,
  index,
  onRemove,
  isRemoving,
}: {
  product: AdminProduct;
  index: number;
  onRemove: (productId: number) => void;
  isRemoving: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.id });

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
      className={`flex items-center justify-between gap-3 rounded-xl border bg-card p-3 shadow-2xs ${
        isDragging ? "border-primary ring-2 ring-primary/30 shadow-lg" : "border-border"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          <LuGripVertical className="size-4" />
        </button>
        <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-[10px] font-semibold text-muted-foreground">
          #{index + 1}
        </span>
        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <LuPackage className="size-4 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-foreground">
            {product.title}
          </p>
          <p className="text-[11px] text-muted-foreground font-mono">
            ${parseFloat(String(product.price)).toFixed(2)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onRemove(product.id)}
        disabled={isRemoving}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10 transition-colors cursor-pointer disabled:opacity-50"
        title="Remove from collection"
      >
        <LuTrash2 className="size-4" />
      </button>
    </div>
  );
}

export default function AdminCollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const collectionId = Number(id);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [orderedProducts, setOrderedProducts] = useState<AdminProduct[]>([]);
  const [selectedToAdd, setSelectedToAdd] = useState<number[]>([]);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    slug: "",
    description: "",
    avatar: "",
    cover_image: "",
    is_active: true,
  });

  const toSlug = (val: string) =>
    val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const { data, isLoading } = useQuery({
    queryKey: ["admin-collection-detail", collectionId],
    queryFn: () => getAdminCollection(collectionId),
    enabled: Boolean(collectionId),
  });

  const collection = data?.data;

  useEffect(() => {
    if (collection) {
      setOrderedProducts(collection.products || []);
      setEditForm({
        name: collection.name || "",
        slug: collection.slug || "",
        description: collection.description || "",
        avatar: collection.avatar || "",
        cover_image: collection.cover_image || "",
        is_active: collection.is_active ?? true,
      });
    }
  }, [collection]);

  const { data: influencerProductsData } = useQuery({
    queryKey: ["admin-user-products-for-collection", collection?.influencer?.id],
    queryFn: () =>
      getAdminUserProducts(collection!.influencer!.id, { per_page: 100 }),
    enabled: Boolean(collection?.influencer?.id),
  });

  const influencerProducts: AdminProduct[] = (() => {
    const raw = influencerProductsData?.data;
    if (Array.isArray(raw)) return raw;
    if (raw && typeof raw === "object" && "data" in raw && Array.isArray((raw as { data: AdminProduct[] }).data)) {
      return (raw as { data: AdminProduct[] }).data;
    }
    return [];
  })();

  const existingIds = new Set(orderedProducts.map((p) => p.id));
  const availableToAdd = influencerProducts.filter(
    (p) => !existingIds.has(p.id),
  );

  const updateMutation = useMutation({
    mutationFn: () =>
      updateAdminCollection(collectionId, {
        name: editForm.name,
        slug: editForm.slug || undefined,
        description: editForm.description,
        avatar: editForm.avatar || null,
        cover_image: editForm.cover_image || null,
        is_active: editForm.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Collection updated.");
      queryClient.invalidateQueries({
        queryKey: ["admin-collection-detail", collectionId],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update collection.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAdminCollection(collectionId),
    onSuccess: () => {
      toast.success("Collection deleted.");
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
      router.push("/admin/collections");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete collection.");
    },
  });

  const addProductsMutation = useMutation({
    mutationFn: (productIds: number[]) =>
      addProductsToCollection(collectionId, productIds),
    onSuccess: (res) => {
      toast.success(res.message || "Products added to collection.");
      setSelectedToAdd([]);
      queryClient.invalidateQueries({
        queryKey: ["admin-collection-detail", collectionId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to add products.");
    },
  });

  const removeProductMutation = useMutation({
    mutationFn: (productId: number) =>
      removeProductFromCollection(collectionId, productId),
    onSuccess: (res) => {
      toast.success(res.message || "Product removed from collection.");
      queryClient.invalidateQueries({
        queryKey: ["admin-collection-detail", collectionId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove product.");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orders: { product_id: number; display_order: number }[]) =>
      reorderCollectionProducts(collectionId, orders),
    onSuccess: (res) => {
      toast.success(res.message || "Products reordered.");
      queryClient.invalidateQueries({
        queryKey: ["admin-collection-detail", collectionId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to reorder products.");
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = orderedProducts.findIndex((p) => p.id === active.id);
    const newIndex = orderedProducts.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(orderedProducts, oldIndex, newIndex);
    setOrderedProducts(reordered);

    reorderMutation.mutate(
      reordered.map((p, idx) => ({
        product_id: p.id,
        display_order: idx,
      })),
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LuLoader className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/collections"
          className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
        >
          <LuArrowLeft className="size-4" /> Back to Collections
        </Link>
        <p className="text-sm text-muted-foreground">Collection not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/collections"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <LuArrowLeft className="size-4" />
            <span>Back</span>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {collection.name}
            </h1>
            {collection.influencer && (
              <Link
                href={`/admin/users/${collection.influencer.id}`}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
              >
                <LuUser className="size-3.5" />@{collection.influencer.username}
              </Link>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Anchor tag to go to public collection route */}
          <a
            href={`/collection/${encodeURIComponent(collection.slug)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-all"
          >
            <LuExternalLink className="size-4" />
            <span>Go to Collection</span>
          </a>

          <button
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer"
          >
            <LuTrash2 className="size-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Edit Collection Details */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMutation.mutate();
        }}
        className="rounded-2xl border border-border bg-card p-5 space-y-4"
      >
        <h2 className="text-sm font-semibold text-foreground">
          Collection Details
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Name
            </label>
            <Input
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, name: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Collection Slug *
            </label>
            <Input
              required
              value={editForm.slug}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, slug: toSlug(e.target.value) }))
              }
              className="font-mono"
            />
            <p className="text-[11px] text-muted-foreground font-mono truncate">
              URL: /collection/{editForm.slug || collection.slug}
            </p>
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-foreground">
            Description
          </label>
          <textarea
            rows={2}
            value={editForm.description}
            onChange={(e) =>
              setEditForm((p) => ({ ...p, description: e.target.value }))
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ImageUpload
            label="Profile Image"
            value={editForm.avatar}
            onChange={(url) => setEditForm((p) => ({ ...p, avatar: url }))}
          />
          <ImageUpload
            label="Cover Image"
            value={editForm.cover_image}
            onChange={(url) => setEditForm((p) => ({ ...p, cover_image: url }))}
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={editForm.is_active}
              onChange={(e) =>
                setEditForm((p) => ({ ...p, is_active: e.target.checked }))
              }
              className="size-4 accent-primary"
            />
            <span>Active</span>
          </label>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
          >
            <LuSave className="size-3.5" />
            <span>{updateMutation.isPending ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </form>

      {/* Add Products to Collection */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            Add Products to Collection
          </h2>
          {selectedToAdd.length > 0 && (
            <button
              onClick={() => addProductsMutation.mutate(selectedToAdd)}
              disabled={addProductsMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
            >
              <LuPlus className="size-3.5" />
              <span>Add Selected ({selectedToAdd.length})</span>
            </button>
          )}
        </div>

        {availableToAdd.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            All products from this influencer are already in this collection.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 max-h-72 overflow-y-auto pr-1">
            {availableToAdd.map((prod) => {
              const checked = selectedToAdd.includes(prod.id);
              const displayPrice =
                prod.discount_price && parseFloat(String(prod.discount_price)) < parseFloat(String(prod.price))
                  ? prod.discount_price
                  : prod.price;
              return (
                <label
                  key={prod.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 text-xs cursor-pointer transition-all ${
                    checked
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "border-border bg-background hover:bg-muted/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedToAdd((prev) =>
                          prev.includes(prod.id)
                            ? prev.filter((x) => x !== prod.id)
                            : [...prev, prod.id],
                        )
                      }
                      className="sr-only"
                    />
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-transparent"
                      }`}
                    >
                      <LuCheck className="size-3.5" />
                    </span>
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
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {prod.title}
                      </p>
                      <p className="text-[11px] font-mono text-muted-foreground">
                        ${parseFloat(String(displayPrice)).toFixed(2)}
                      </p>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Products in Collection (Drag & Drop Reorder) */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Products in Collection ({orderedProducts.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Drag and drop products using the grip handle to reorder them
            </p>
          </div>
          {reorderMutation.isPending && (
            <span className="inline-flex items-center gap-1.5 text-xs text-primary font-medium">
              <LuLoader className="size-3.5 animate-spin" /> Saving order...
            </span>
          )}
        </div>

        {orderedProducts.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No products in this collection yet.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={orderedProducts.map((p) => p.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col gap-2">
                {orderedProducts.map((prod, idx) => (
                  <SortableCollectionProduct
                    key={prod.id}
                    product={prod}
                    index={idx}
                    onRemove={(pid) => removeProductMutation.mutate(pid)}
                    isRemoving={removeProductMutation.isPending}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete Collection"
        description={`Are you sure you want to delete "${collection.name}"?`}
        confirmText="Delete Collection"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
