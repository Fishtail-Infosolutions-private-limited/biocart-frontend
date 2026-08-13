"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  reorderProducts,
  toggleActive,
  toggleFeatured,
  toggleTrending,
} from "@/lib/api/influencer";
import { getPublicCategories } from "@/lib/api/public";
import { Product } from "@/lib/types";
import ImageUpload from "@/components/common/ImageUpload";
import MultiImageUpload from "@/components/common/MultiImageUpload";
import ConfirmModal from "@/components/common/ConfirmModal";
import { CardGridSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  LuPlus,
  LuSearch,
  LuEye,
  LuEyeOff,
  LuStar,
  LuFlame,
  LuPencil,
  LuTrash2,
  LuTag,
  LuShoppingCart,
  LuArrowUpDown,
  LuX,
  LuGripVertical,
  LuSave,
  LuRotateCcw,
} from "react-icons/lu";

// DnD Kit Imports for Drag and Drop Reordering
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
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Sub-component for individual Sortable Product Card
interface SortableProductCardProps {
  product: Product;
  idx: number;
  isReordering: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleFeatured: (id: number) => void;
  onToggleTrending: (id: number) => void;
  onToggleActive: (id: number) => void;
  isFeaturedPending: boolean;
  isTrendingPending: boolean;
  isActivePending: boolean;
}

function SortableProductCard({
  product,
  idx,
  isReordering,
  onEdit,
  onDelete,
  onToggleFeatured,
  onToggleTrending,
  onToggleActive,
  isFeaturedPending,
  isTrendingPending,
  isActivePending,
}: SortableProductCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  const price = parseFloat(product.price);
  const discountPrice = product.discount_price ? parseFloat(product.discount_price) : null;
  const hasDiscount = discountPrice !== null && discountPrice < price;
  const mainImage = product.images?.[0] || null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-4 shadow-xs transition-all duration-200 hover:shadow-md ${
        isDragging
          ? "border-primary ring-2 ring-primary/40 shadow-xl"
          : product.is_active === false
          ? "border-border/80 bg-muted/20 opacity-75"
          : "border-border hover:border-primary/40"
      }`}
    >
      {/* Top Section: Image & Quick Badges */}
      <div className="flex flex-col gap-3">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <LuShoppingCart className="size-8" />
            </div>
          )}

          {/* Drag Handle Bar when Reordering Mode active */}
          {isReordering ? (
            <div
              {...attributes}
              {...listeners}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/60 backdrop-blur-xs cursor-grab active:cursor-grabbing text-white"
            >
              <div className="flex items-center gap-1.5 rounded-xl bg-white/20 px-3.5 py-2 backdrop-blur-md text-xs font-bold text-white shadow-lg border border-white/30 hover:bg-white/30 transition-all">
                <LuGripVertical className="size-4 text-amber-400" />
                <span>Drag to Reorder</span>
              </div>
            </div>
          ) : (
            /* Quick Drag Handle Overlay on hover when not in explicit reorder mode */
            <div
              {...attributes}
              {...listeners}
              className="absolute top-2 right-10 z-10 flex size-7 items-center justify-center rounded-lg bg-background/90 text-muted-foreground shadow-xs backdrop-blur-md hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
              title="Drag to reorder"
            >
              <LuGripVertical className="size-4" />
            </div>
          )}

          {/* Top Status Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {product.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs backdrop-blur-md">
                <LuStar className="size-3 fill-white" /> Featured
              </span>
            )}
            {product.is_trending && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow-xs backdrop-blur-md">
                <LuFlame className="size-3 fill-primary-foreground" /> Trending
              </span>
            )}
            {product.is_active === false && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 text-white px-2.5 py-0.5 text-[10px] font-bold shadow-xs backdrop-blur-md">
                <LuEyeOff className="size-3" /> Hidden
              </span>
            )}
          </div>

          {/* Quick Edit & Delete Actions (Top Right Overlay) */}
          {!isReordering && (
            <div className="absolute top-2 right-2 flex items-center gap-1 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => onEdit(product)}
                className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-xs backdrop-blur-md hover:bg-background hover:text-primary transition-all cursor-pointer"
                title="Edit Product"
              >
                <LuPencil className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(product)}
                className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-destructive shadow-xs backdrop-blur-md hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer"
                title="Delete Product"
              >
                <LuTrash2 className="size-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Info Header & Title */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            {product.category ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                <LuTag className="size-3" /> {product.category.name}
              </span>
            ) : (
              <span className="text-[10px] text-muted-foreground font-medium">Uncategorized</span>
            )}
            <span className="text-[10px] text-muted-foreground font-mono">
              #{product.display_order ?? idx}
            </span>
          </div>

          <h3 className="text-sm font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.title}
          </h3>

          {product.short_description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-base font-extrabold text-foreground">
              ${hasDiscount ? discountPrice!.toFixed(2) : price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                ${price.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Status Toggle Controls */}
      <div className="mt-4 border-t border-border/80 pt-3">
        <div className="grid grid-cols-3 gap-1.5">
          {/* Featured Toggle */}
          <button
            type="button"
            onClick={() => onToggleFeatured(product.id)}
            disabled={isFeaturedPending}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-[10px] font-bold transition-all border active:scale-95 cursor-pointer ${
              product.is_featured
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                : "bg-muted/40 text-muted-foreground border-border/80 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/30"
            }`}
            title={product.is_featured ? "Featured on storefront" : "Click to feature"}
          >
            <LuStar className={`size-3.5 ${product.is_featured ? "fill-amber-500 text-amber-500" : ""}`} />
            <span>{product.is_featured ? "Featured" : "Feature"}</span>
          </button>

          {/* Trending Toggle */}
          <button
            type="button"
            onClick={() => onToggleTrending(product.id)}
            disabled={isTrendingPending}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-[10px] font-bold transition-all border active:scale-95 cursor-pointer ${
              product.is_trending
                ? "bg-primary/15 text-primary border-primary/30"
                : "bg-muted/40 text-muted-foreground border-border/80 hover:bg-primary/10 hover:text-primary hover:border-primary/30"
            }`}
            title={product.is_trending ? "Trending product" : "Click to mark trending"}
          >
            <LuFlame className={`size-3.5 ${product.is_trending ? "fill-primary text-primary" : ""}`} />
            <span>{product.is_trending ? "Trending" : "Trend"}</span>
          </button>

          {/* Active / Hidden Toggle */}
          <button
            type="button"
            onClick={() => onToggleActive(product.id)}
            disabled={isActivePending}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-[10px] font-bold transition-all border active:scale-95 cursor-pointer ${
              product.is_active !== false
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
            }`}
            title={product.is_active !== false ? "Visible on storefront" : "Hidden from storefront"}
          >
            {product.is_active !== false ? (
              <>
                <LuEye className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Active</span>
              </>
            ) : (
              <>
                <LuEyeOff className="size-3.5 text-rose-600 dark:text-rose-400" />
                <span>Hidden</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProductManagementPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "hidden" | "featured" | "trending">("all");
  const [isReordering, setIsReordering] = useState(false);

  // Local state for products list to enable smooth local DnD before saving
  const [items, setItems] = useState<Product[]>([]);
  const [hasPendingOrderChanges, setHasPendingOrderChanges] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    category_id: "",
    title: "",
    short_description: "",
    description: "",
    price: "",
    discount_price: "",
    affiliate_url: "",
    store_name: "",
    brand: "",
    coupon_code: "",
    images: [] as string[],
    is_featured: false,
    is_trending: false,
    is_active: true,
  });

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Queries
  const { data: productsData, isLoading } = useQuery({
    queryKey: ["my-products"],
    queryFn: () => getMyProducts(1, 100),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["public-categories"],
    queryFn: getPublicCategories,
  });

  // Sync local items when server data updates (only if user has not made unsaved order edits)
  useEffect(() => {
    if (productsData && !hasPendingOrderChanges) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rawData: any = productsData.data;
      const list: Product[] = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
        ? rawData.data
        : [];
      setItems(list);
    }
  }, [productsData, hasPendingOrderChanges]);

  const categories = categoriesData?.data || [];

  // Mutations
  const toggleActiveMutation = useMutation({
    mutationFn: (id: number) => toggleActive(id),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update status");
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: (id: number) => toggleFeatured(id),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update featured status");
    },
  });

  const toggleTrendingMutation = useMutation({
    mutationFn: (id: number) => toggleTrending(id),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update trending status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: (res) => {
      toast.success(res.message || "Product deleted successfully");
      setDeletingProduct(null);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product");
      setDeletingProduct(null);
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => {
      if (editingProduct) {
        return updateProduct(editingProduct.id, payload);
      }
      return createProduct(payload);
    },
    onSuccess: (res) => {
      toast.success(res.message || "Product saved successfully!");
      setIsModalOpen(false);
      setEditingProduct(null);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to save product.");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orders: { id: number; display_order: number }[]) => reorderProducts(orders),
    onSuccess: (res) => {
      toast.success(res.message || "Product display order saved!");
      setHasPendingOrderChanges(false);
      setIsReordering(false);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to save product order.");
    },
  });

  // Modal Handlers
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      category_id: "",
      title: "",
      short_description: "",
      description: "",
      price: "",
      discount_price: "",
      affiliate_url: "",
      store_name: "",
      brand: "",
      coupon_code: "",
      images: [],
      is_featured: false,
      is_trending: false,
      is_active: true,
    });
    setIsModalOpen(true);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleOpenEditModal = (prod: any) => {
    setEditingProduct(prod);
    const primaryLink = prod.affiliate_links?.[0];
    const imageList = (prod.images || [])
      .filter((img: string | null): img is string => Boolean(img && img.trim()));

    setFormData({
      category_id: prod.category_id ? String(prod.category_id) : "",
      title: prod.title || "",
      short_description: prod.short_description || "",
      description: prod.full_description || prod.description || "",
      price: prod.price || "",
      discount_price: prod.discount_price || "",
      affiliate_url: primaryLink?.affiliate_url || prod.affiliate_url || "",
      store_name: primaryLink?.store_name || prod.store_name || "",
      brand: prod.brand || "",
      coupon_code: prod.coupon_code || "",
      images: imageList,
      is_featured: Boolean(prod.is_featured),
      is_trending: Boolean(prod.is_trending),
      is_active: prod.is_active !== false,
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Product title is required.");
      return;
    }
    if (!formData.price || isNaN(Number(formData.price))) {
      toast.error("Valid product price is required.");
      return;
    }
    if (!formData.affiliate_url.trim()) {
      toast.error("Affiliate link URL is required.");
      return;
    }

    const payload = {
      category_id: formData.category_id ? Number(formData.category_id) : null,
      title: formData.title.trim(),
      short_description: formData.short_description.trim() || null,
      description: formData.description.trim() || null,
      price: Number(formData.price),
      discount_price: formData.discount_price ? Number(formData.discount_price) : null,
      affiliate_url: formData.affiliate_url.trim(),
      store_name: formData.store_name.trim() || null,
      brand: formData.brand.trim() || null,
      coupon_code: formData.coupon_code.trim() || null,
      images: formData.images.filter((img) => Boolean(img && img.trim())),
      is_featured: formData.is_featured,
      is_trending: formData.is_trending,
      is_active: formData.is_active,
    };

    saveMutation.mutate(payload);
  };

  // Local Drag and Drop Handler (smooth immediate UI reorder without API call)
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItems((prevItems) => {
      const oldIndex = prevItems.findIndex((p) => p.id === active.id);
      const newIndex = prevItems.findIndex((p) => p.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const updated = arrayMove(prevItems, oldIndex, newIndex);
        setHasPendingOrderChanges(true);
        return updated;
      }
      return prevItems;
    });
  };

  // Explicitly Save Order to Backend API
  const handleSaveOrder = () => {
    const ordersPayload = items.map((prod, idx) => ({
      id: prod.id,
      display_order: idx,
    }));
    reorderMutation.mutate(ordersPayload);
  };

  // Reset / Discard local order changes back to server state
  const handleResetOrder = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawData: any = productsData?.data;
    const list: Product[] = Array.isArray(rawData)
      ? rawData
      : Array.isArray(rawData?.data)
      ? rawData.data
      : [];
    setItems(list);
    setHasPendingOrderChanges(false);
    setIsReordering(false);
    toast.info("Reordered changes discarded.");
  };

  // Filtering
  const filteredProducts = items.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.short_description?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (filterStatus === "active") return product.is_active !== false;
    if (filterStatus === "hidden") return product.is_active === false;
    if (filterStatus === "featured") return Boolean(product.is_featured);
    if (filterStatus === "trending") return Boolean(product.is_trending);

    return true;
  });

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            Product Management
          </h1>
          <p className="text-xs text-muted-foreground">
            Add, update, feature, and drag to reorder affiliate products on your storefront
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Main Action Bar for Drag Reordering */}
          {isReordering || hasPendingOrderChanges ? (
            <div className="flex items-center gap-2 animate-fadeIn">
              {hasPendingOrderChanges && (
                <button
                  type="button"
                  onClick={handleSaveOrder}
                  disabled={reorderMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <LuSave className="size-4" />
                  <span>{reorderMutation.isPending ? "Saving..." : "Save Order"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetOrder}
                disabled={reorderMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-all cursor-pointer"
              >
                <LuRotateCcw className="size-4 text-muted-foreground" />
                <span>{hasPendingOrderChanges ? "Discard" : "Done"}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsReordering(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-semibold text-foreground hover:bg-muted shadow-xs transition-all cursor-pointer"
            >
              <LuArrowUpDown className="size-4" />
              <span>Drag to Reorder</span>
            </button>
          )}

          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs transition-transform active:scale-95 hover:bg-primary/90 cursor-pointer"
          >
            <LuPlus className="size-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Banner Notice when Reordering mode active */}
      {(isReordering || hasPendingOrderChanges) && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between text-amber-700 dark:text-amber-300">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20">
              <LuGripVertical className="size-5" />
            </div>
            <div>
              <p className="text-xs font-bold">
                {hasPendingOrderChanges
                  ? "Unsaved order changes — click 'Save Order' to apply to your storefront."
                  : "Reorder Mode Active — Drag & drop cards to reorder."}
              </p>
              <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80">
                Arranging products locally is instantaneous. Click Save Order when done!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <LuSearch className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground z-10" />
          <Input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "all", label: "All Products" },
            { id: "active", label: "Active" },
            { id: "hidden", label: "Hidden" },
            { id: "featured", label: "Featured" },
            { id: "trending", label: "Trending" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as typeof filterStatus)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                filterStatus === tab.id
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Drag & Drop Grid */}
      {isLoading ? (
        <CardGridSkeleton count={8} />
      ) : filteredProducts.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-8 text-center bg-card">
          <LuShoppingCart className="size-12 text-muted-foreground/30" />
          <h3 className="text-base font-bold text-foreground">No Products Found</h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            {searchTerm
              ? "No products match your search query."
              : "You haven't added any products to your storefront yet."}
          </p>
          <button
            onClick={handleOpenAddModal}
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground cursor-pointer"
          >
            <LuPlus className="size-4" /> Add Your First Product
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredProducts.map((p) => p.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product, idx) => (
                <SortableProductCard
                  key={product.id}
                  product={product}
                  idx={idx}
                  isReordering={isReordering || hasPendingOrderChanges}
                  onEdit={handleOpenEditModal}
                  onDelete={(prod) => setDeletingProduct(prod)}
                  onToggleFeatured={(id) => toggleFeaturedMutation.mutate(id)}
                  onToggleTrending={(id) => toggleTrendingMutation.mutate(id)}
                  onToggleActive={(id) => toggleActiveMutation.mutate(id)}
                  isFeaturedPending={
                    toggleFeaturedMutation.isPending &&
                    toggleFeaturedMutation.variables === product.id
                  }
                  isTrendingPending={
                    toggleTrendingMutation.isPending &&
                    toggleTrendingMutation.variables === product.id
                  }
                  isActivePending={
                    toggleActiveMutation.isPending &&
                    toggleActiveMutation.variables === product.id
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Create / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-base font-bold text-foreground">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <LuX className="size-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmitForm} className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Product Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Product Title *
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Wireless Noise-Canceling Headphones"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              {/* Category Select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Category
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="">Select a Category (Optional)</option>
                  {categories.map((cat: { id: number; name: string }) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price & Discount Price */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Regular Price ($) *
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="99.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Discount Price ($)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="79.99"
                    value={formData.discount_price}
                    onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                  />
                </div>
              </div>

              {/* Affiliate Target URL */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Affiliate Link URL *
                </label>
                <Input
                  type="url"
                  placeholder="https://amazon.com/dp/B08N5WRWNW?tag=yourtag-20"
                  value={formData.affiliate_url}
                  onChange={(e) => setFormData({ ...formData, affiliate_url: e.target.value })}
                  required
                />
              </div>

              {/* Store & Brand */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Store Name
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Amazon, Walmart, Target"
                    value={formData.store_name}
                    onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Brand Name
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Sony, Apple, Nike"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  />
                </div>
              </div>

              {/* Coupon Code & Short Description */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Promo / Coupon Code
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. SAVE20"
                    value={formData.coupon_code}
                    onChange={(e) => setFormData({ ...formData, coupon_code: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Short Catchy Tagline
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Best noise cancellation of 2026!"
                    value={formData.short_description}
                    onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  />
                </div>
              </div>

              {/* Full Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Detailed Product Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Explain why you recommend this product to your followers..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Multi Image Uploader */}
              <MultiImageUpload
                images={formData.images}
                onChange={(urls) => setFormData({ ...formData, images: urls })}
                label="Product Images"
              />

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Feature on Hero Carousel</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.is_trending}
                    onChange={(e) => setFormData({ ...formData, is_trending: e.target.checked })}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Mark as Trending</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Active (Visible on Storefront)</span>
                </label>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  {saveMutation.isPending
                    ? "Saving..."
                    : editingProduct
                    ? "Save Changes"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => deletingProduct && deleteMutation.mutate(deletingProduct.id)}
        title="Delete Product?"
        description={`Are you sure you want to delete "${deletingProduct?.title}"? This action cannot be undone.`}
        confirmText="Delete Product"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

export default ProductManagementPage;
