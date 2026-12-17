"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkDeleteProducts,
  deleteAllProducts,
  reorderProducts,
  toggleActive,
  toggleFeatured,
  toggleTrending,
  getAffiliateLinks,
  createAffiliateLink,
  deleteAffiliateLink,
} from "@/lib/api/influencer";
import { getPublicCategories } from "@/lib/api/public";
import { Product, AffiliateLink } from "@/lib/types";
import ImageUpload from "@/components/common/ImageUpload";
import MultiImageUpload from "@/components/common/MultiImageUpload";
import RichTextEditor from "@/components/common/RichTextEditor";
import ProductDetailPreviewModal from "@/components/common/ProductDetailPreviewModal";
import ConfirmModal from "@/components/common/ConfirmModal";
import { CardGridSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/lib/store";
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
  LuLink,
  LuExternalLink,
  LuCheck,
  LuQuote,
  LuFileText,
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
  onPreview: (product: Product) => void;
  onDelete: (product: Product) => void;
  onManageAffiliates: (product: Product) => void;
  onToggleFeatured: (id: number) => void;
  onToggleTrending: (id: number) => void;
  onToggleActive: (id: number) => void;
  isFeaturedPending: boolean;
  isTrendingPending: boolean;
  isActivePending: boolean;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
}

function SortableProductCard({
  product,
  idx,
  isReordering,
  onEdit,
  onPreview,
  onDelete,
  onManageAffiliates,
  onToggleFeatured,
  onToggleTrending,
  onToggleActive,
  isFeaturedPending,
  isTrendingPending,
  isActivePending,
  isSelected,
  onToggleSelect,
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
  const discountPrice = product.discount_price
    ? parseFloat(product.discount_price)
    : null;
  const hasDiscount = discountPrice !== null && discountPrice < price;
  const mainImage = product.images?.[0] || null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-4 shadow-xs transition-all duration-200 hover:shadow-md ${
        isDragging
          ? "border-primary ring-2 ring-primary/40 shadow-xl"
          : isSelected
            ? "border-primary ring-2 ring-primary/25"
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
              <div className="flex items-center gap-1.5 rounded-xl bg-white/20 px-3.5 py-2 backdrop-blur-md text-xs font-semibold text-white shadow-lg border border-white/30 hover:bg-white/30 transition-all">
                <LuGripVertical className="size-4 text-amber-400" />
                <span>Drag to Reorder</span>
              </div>
            </div>
          ) : (
            /* Quick Drag Handle Overlay on hover when not in explicit reorder mode */
            <div
              {...attributes}
              {...listeners}
              className="absolute top-2 right-20 z-10 flex size-7 items-center justify-center rounded-lg bg-background/90 text-muted-foreground shadow-xs backdrop-blur-md hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
              title="Drag to reorder"
            >
              <LuGripVertical className="size-4" />
            </div>
          )}

          {/* Selection Checkbox */}
          {!isReordering && (
            <label
              onClick={(e) => e.stopPropagation()}
              className="absolute top-2 left-2 z-20 flex items-center justify-center size-6 rounded-md bg-background/90 border border-border shadow-xs backdrop-blur-md cursor-pointer hover:border-primary"
              title={isSelected ? "Deselect product" : "Select product"}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleSelect(product.id)}
                className="size-3.5 accent-primary cursor-pointer"
              />
            </label>
          )}

          {/* Top Status Badges (Hidden indicator if inactive) */}
          {product.is_active === false && (
            <div className="absolute top-2 left-10 flex flex-col gap-1 z-10">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 text-white px-2.5 py-0.5 text-[10px] font-semibold shadow-xs backdrop-blur-md">
                <LuEyeOff className="size-3" /> Hidden
              </span>
            </div>
          )}

          {/* Quick Actions (Top Right Overlay) */}
          {!isReordering && (
            <div className="absolute top-2 right-2 flex items-center gap-1 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => onPreview(product)}
                className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-xs backdrop-blur-md hover:bg-background hover:text-primary transition-all cursor-pointer"
                title="Preview Product Details Page"
              >
                <LuEye className="size-3.5 text-primary" />
              </button>
              <button
                type="button"
                onClick={() => onManageAffiliates(product)}
                className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-xs backdrop-blur-md hover:bg-background hover:text-blue-600 transition-all cursor-pointer"
                title="Manage Affiliate Links"
              >
                <LuLink className="size-3.5" />
              </button>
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
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                <LuTag className="size-3" /> {product.category.name}
              </span>
            ) : (
              <span className="text-[10px] text-muted-foreground font-medium">
                Uncategorized
              </span>
            )}
            <span className="text-[10px] text-muted-foreground font-mono">
              #{product.display_order ?? idx}
            </span>
          </div>

          <h3 className="text-sm font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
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
      <div className="mt-4 border-t border-border/80 pt-3 flex flex-col gap-2">
        <div className="grid grid-cols-3 gap-1.5">
          {/* Featured Toggle */}
          <button
            type="button"
            onClick={() => onToggleFeatured(product.id)}
            disabled={isFeaturedPending}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-[10px] font-semibold transition-all border active:scale-95 cursor-pointer ${
              product.is_featured
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                : "bg-muted/40 text-muted-foreground border-border/80 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/30"
            }`}
            title={
              product.is_featured
                ? "Featured on storefront"
                : "Click to feature"
            }
          >
            <LuStar
              className={`size-3.5 ${product.is_featured ? "fill-amber-500 text-amber-500" : ""}`}
            />
            <span>{product.is_featured ? "Featured" : "Feature"}</span>
          </button>

          {/* Trending Toggle */}
          <button
            type="button"
            onClick={() => onToggleTrending(product.id)}
            disabled={isTrendingPending}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-[10px] font-semibold transition-all border active:scale-95 cursor-pointer ${
              product.is_trending
                ? "bg-primary/15 text-primary border-primary/30"
                : "bg-muted/40 text-muted-foreground border-border/80 hover:bg-primary/10 hover:text-primary hover:border-primary/30"
            }`}
            title={
              product.is_trending
                ? "Trending product"
                : "Click to mark trending"
            }
          >
            <LuFlame
              className={`size-3.5 ${product.is_trending ? "fill-primary text-primary" : ""}`}
            />
            <span>{product.is_trending ? "Trending" : "Trend"}</span>
          </button>

          {/* Active / Hidden Toggle */}
          <button
            type="button"
            onClick={() => onToggleActive(product.id)}
            disabled={isActivePending}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl p-2 text-[10px] font-semibold transition-all border active:scale-95 cursor-pointer ${
              product.is_active !== false
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30"
            }`}
            title={
              product.is_active !== false
                ? "Visible on storefront"
                : "Hidden from storefront"
            }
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

        {/* Affiliate Links Management Button */}
        <button
          type="button"
          onClick={() => onManageAffiliates(product)}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background py-1.5 text-xs font-semibold text-muted-foreground hover:border-blue-600 hover:text-blue-600 transition-colors cursor-pointer"
        >
          <LuLink className="size-3.5" />
          <span>Manage Affiliate Links</span>
        </button>
      </div>
    </div>
  );
}

export function ProductManagementPage() {
  const queryClient = useQueryClient();
  const loggedInUser = useAuthStore((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "hidden" | "featured" | "trending"
  >("all");
  const [isReordering, setIsReordering] = useState(false);

  // Local state for products list to enable smooth local DnD before saving
  const [items, setItems] = useState<Product[]>([]);
  const [hasPendingOrderChanges, setHasPendingOrderChanges] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [managingAffiliateProduct, setManagingAffiliateProduct] =
    useState<Product | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewProductData, setPreviewProductData] = useState<Product | null>(
    null,
  );

  // Product Form State (Cleaned - without affiliate link inputs)
  const [formData, setFormData] = useState({
    title: "",
    category_id: "",
    short_description: "",
    full_description: "",
    review: "",
    price: "",
    discount_price: "",
    coupon_code: "",
    images: [] as string[],
    is_featured: false,
    is_trending: false,
    is_active: true,
  });
  const [initialFormData, setInitialFormData] = useState<typeof formData | null>(
    null,
  );
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);
  const [isDeleteAllConfirmOpen, setIsDeleteAllConfirmOpen] = useState(false);

  // Affiliate Link Form State
  const [affiliateForm, setAffiliateForm] = useState({
    store_name: "Official Website",
    store_logo: "",
    affiliate_url: "",
    is_primary: false,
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
    }),
  );

  // Fetch Categories
  const { data: categoriesData } = useQuery({
    queryKey: ["public-categories"],
    queryFn: getPublicCategories,
  });
  const categories = categoriesData?.data || [];

  // Fetch Influencer's Products
  const { data, isLoading } = useQuery({
    queryKey: ["my-products"],
    queryFn: () => getMyProducts(),
  });

  const productsList: Product[] = Array.isArray(data?.data)
    ? data.data
    : Array.isArray((data?.data as unknown as { data: Product[] })?.data)
      ? (data?.data as unknown as { data: Product[] }).data
      : [];

  // Synchronize items when productsList changes (unless user is actively dragging/modifying order)
  useEffect(() => {
    if (!hasPendingOrderChanges) {
      setItems(productsList);
    }
  }, [productsList, hasPendingOrderChanges]);

  // Affiliate Links Query for the currently selected product modal
  const {
    data: affiliateLinksData,
    isLoading: isAffiliateLinksLoading,
    refetch: refetchAffiliateLinks,
  } = useQuery({
    queryKey: ["product-affiliate-links", managingAffiliateProduct?.id],
    queryFn: () => getAffiliateLinks(managingAffiliateProduct!.id),
    enabled: Boolean(managingAffiliateProduct),
  });
  const affiliateLinksList: AffiliateLink[] = affiliateLinksData?.data || [];

  // Affiliate Link Mutations
  const createAffiliateMutation = useMutation({
    mutationFn: (payload: typeof affiliateForm) =>
      createAffiliateLink(managingAffiliateProduct!.id, payload),
    onSuccess: (res) => {
      toast.success(res.message || "Affiliate link added successfully!");
      refetchAffiliateLinks();
      setAffiliateForm({
        store_name: "Official Website",
        store_logo: "",
        affiliate_url: "",
        is_primary: false,
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to add affiliate link.",
      );
    },
  });

  const deleteAffiliateMutation = useMutation({
    mutationFn: (linkId: number) => deleteAffiliateLink(linkId),
    onSuccess: (res) => {
      toast.success(res.message || "Affiliate link removed.");
      refetchAffiliateLinks();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove link.");
    },
  });

  // Product Mutations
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
      toast.error(
        err.response?.data?.message || "Failed to update featured status",
      );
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
      toast.error(
        err.response?.data?.message || "Failed to update trending status",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: (res, deletedId) => {
      toast.success(res.message || "Product deleted successfully");
      setDeletingProduct(null);
      setSelectedIds((prev) => prev.filter((id) => id !== deletedId));
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product");
      setDeletingProduct(null);
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: number[]) => bulkDeleteProducts(ids),
    onSuccess: (res) => {
      toast.success(res.message || "Selected products deleted successfully");
      setSelectedIds([]);
      setIsBulkDeleteConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete selected products");
      setIsBulkDeleteConfirmOpen(false);
    },
  });

  const deleteAllMutation = useMutation({
    mutationFn: () => deleteAllProducts(),
    onSuccess: (res) => {
      toast.success(res.message || "All products deleted successfully");
      setSelectedIds([]);
      setIsDeleteAllConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete all products");
      setIsDeleteAllConfirmOpen(false);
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
      setInitialFormData(null);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      if (err.response?.data?.errors) {
        const errorList: string[] = Object.values(
          err.response.data.errors,
        ).flat() as string[];
        if (errorList.length > 0) {
          errorList.forEach((msg) => toast.error(msg));
          return;
        }
      }
      toast.error(err.response?.data?.message || "Failed to save product.");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orders: { id: number; display_order: number }[]) =>
      reorderProducts(orders),
    onSuccess: (res) => {
      toast.success(res.message || "Product display order saved!");
      setHasPendingOrderChanges(false);
      setIsReordering(false);
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to save product order.",
      );
    },
  });

  // Modal Handlers
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setInitialFormData(null);
    setFormData({
      title: "",
      category_id: "",
      short_description: "",
      full_description: "",
      review: "",
      price: "",
      discount_price: "",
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
    const imageList = (prod.images || []).filter(
      (img: string | null): img is string => Boolean(img && img.trim()),
    );

    const initialData = {
      title: prod.title || "",
      category_id: prod.category_id
        ? String(prod.category_id)
        : prod.category?.id
          ? String(prod.category.id)
          : "",
      short_description: prod.short_description || "",
      full_description: prod.full_description || prod.description || "",
      review: prod.review || "",
      price: prod.price ? String(prod.price) : "",
      discount_price: prod.discount_price ? String(prod.discount_price) : "",
      coupon_code: prod.coupon_code || "",
      images: imageList,
      is_featured: Boolean(prod.is_featured),
      is_trending: Boolean(prod.is_trending),
      is_active: prod.is_active !== false,
    };
    setInitialFormData(initialData);
    setFormData(initialData);
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Product title is required.");
      return;
    }

    const priceNum = parseFloat(formData.price);
    if (!formData.price || isNaN(priceNum) || priceNum < 0) {
      toast.error("Regular price must be 0 or greater.");
      return;
    }

    if (formData.discount_price !== "") {
      const discountNum = parseFloat(formData.discount_price);
      if (isNaN(discountNum) || discountNum < 0) {
        toast.error("Discount price must be 0 or greater.");
        return;
      }
      if (discountNum >= priceNum) {
        toast.error("Discount price must be less than regular price.");
        return;
      }
    }

    const validImages = formData.images.filter((img) =>
      Boolean(img && img.trim()),
    );
    if (validImages.length === 0) {
      toast.error("At least one product image is required.");
      return;
    }

    // BC-TC-021: Verify changes were made when editing
    if (editingProduct && initialFormData) {
      const isUnchanged =
        formData.title.trim() === initialFormData.title.trim() &&
        String(formData.category_id) === String(initialFormData.category_id) &&
        formData.short_description.trim() ===
          initialFormData.short_description.trim() &&
        formData.full_description.trim() ===
          initialFormData.full_description.trim() &&
        formData.review.trim() === initialFormData.review.trim() &&
        Number(formData.price) === Number(initialFormData.price) &&
        Number(formData.discount_price || 0) ===
          Number(initialFormData.discount_price || 0) &&
        formData.coupon_code.trim() === initialFormData.coupon_code.trim() &&
        formData.is_featured === initialFormData.is_featured &&
        formData.is_trending === initialFormData.is_trending &&
        formData.is_active === initialFormData.is_active &&
        JSON.stringify(validImages) === JSON.stringify(initialFormData.images);

      if (isUnchanged) {
        toast.info("No changes detected.");
        setIsModalOpen(false);
        setEditingProduct(null);
        setInitialFormData(null);
        return;
      }
    }

    const payload = {
      title: formData.title.trim(),
      category_id: formData.category_id ? Number(formData.category_id) : null,
      short_description: formData.short_description.trim() || null,
      full_description: formData.full_description.trim() || null,
      review: formData.review.trim() || null,
      images: validImages,
      price: priceNum,
      discount_price: formData.discount_price
        ? parseFloat(formData.discount_price)
        : null,
      coupon_code: formData.coupon_code.trim() || null,
      is_featured: formData.is_featured,
      is_trending: formData.is_trending,
      is_active: formData.is_active,
    };

    saveMutation.mutate(payload);
  };

  // Local Drag and Drop Handler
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

  const handleDiscardOrderChanges = () => {
    setItems(productsList);
    setHasPendingOrderChanges(false);
    setIsReordering(false);
  };

  // Filter Products
  const filteredProducts = items.filter((prod) => {
    const matchesSearch =
      prod.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.category?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.short_description?.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (filterStatus === "active") return prod.is_active !== false;
    if (filterStatus === "hidden") return prod.is_active === false;
    if (filterStatus === "featured") return prod.is_featured === true;
    if (filterStatus === "trending") return prod.is_trending === true;

    return true;
  });

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            My Products Catalog
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage your curated products, prices, reviews, descriptions, and
            storefront display order
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedIds.length > 0 && (
            <button
              onClick={() => setIsBulkDeleteConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-xs font-semibold text-destructive-foreground shadow-xs hover:bg-destructive/90 transition-all cursor-pointer"
            >
              <LuTrash2 className="size-4" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}

          {items.length > 0 && (
            <button
              onClick={() => setIsDeleteAllConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer"
            >
              <LuTrash2 className="size-4" />
              <span>Delete All</span>
            </button>
          )}

          {/* Toggle Reordering Mode Button */}
          <button
            onClick={() => setIsReordering(!isReordering)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
              isReordering || hasPendingOrderChanges
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40"
                : "border border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            <LuArrowUpDown className="size-4 text-amber-500" />
            <span>{isReordering ? "Exit Reordering" : "Reorder Products"}</span>
          </button>

          {/* Add Product Button */}
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-all cursor-pointer"
          >
            <LuPlus className="size-4" />
            <span>Add New Product</span>
          </button>
        </div>
      </div>

      {/* Reordering Floating / Active Bar */}
      {hasPendingOrderChanges && (
        <div className="sticky top-4 z-30 flex items-center justify-between rounded-2xl border border-amber-500/40 bg-amber-500/10 backdrop-blur-md p-4 shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500 text-white font-semibold">
              <LuArrowUpDown className="size-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">
                You have unsaved display order changes!
              </p>
              <p className="text-[11px] text-muted-foreground">
                Click save order to apply changes to your live storefront.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDiscardOrderChanges}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
            >
              <LuRotateCcw className="size-3.5" /> Discard
            </button>
            <button
              onClick={handleSaveOrder}
              disabled={reorderMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <LuSave className="size-3.5" />
              <span>
                {reorderMutation.isPending ? "Saving..." : "Save Order"}
              </span>
            </button>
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

        {/* Filter Pills & Select All */}
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {filteredProducts.length > 0 && (
            <label className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground cursor-pointer hover:bg-muted">
              <input
                type="checkbox"
                checked={
                  filteredProducts.length > 0 &&
                  filteredProducts.every((p) => selectedIds.includes(p.id))
                }
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedIds((prev) =>
                      Array.from(new Set([...prev, ...filteredProducts.map((p) => p.id)]))
                    );
                  } else {
                    const visibleIds = new Set(filteredProducts.map((p) => p.id));
                    setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
                  }
                }}
                className="size-3.5 accent-primary cursor-pointer"
              />
              <span>Select All</span>
            </label>
          )}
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
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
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
          <h3 className="text-base font-semibold text-foreground">
            No Products Found
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            {searchTerm
              ? "No products match your search query."
              : "You haven't added any products to your storefront yet."}
          </p>
          <button
            onClick={handleOpenAddModal}
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground cursor-pointer"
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
                  onPreview={(prod) => {
                    setPreviewProductData(prod);
                    setIsPreviewOpen(true);
                  }}
                  onDelete={(prod) => setDeletingProduct(prod)}
                  onManageAffiliates={(prod) =>
                    setManagingAffiliateProduct(prod)
                  }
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
                  isSelected={selectedIds.includes(product.id)}
                  onToggleSelect={(id) =>
                    setSelectedIds((prev) =>
                      prev.includes(id)
                        ? prev.filter((item) => item !== id)
                        : [...prev, id]
                    )
                  }
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* ─────────────────────────────────────────────────────────────
          1. CREATE / EDIT PRODUCT MODAL (Clean - Matches API Docs)
         ───────────────────────────────────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl lg:max-w-4xl flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-base font-semibold text-foreground">
                {editingProduct
                  ? `Edit Product: ${editingProduct.title}`
                  : "Add New Product"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex size-8 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <LuX className="size-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form
              onSubmit={handleSubmitForm}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              {/* Product Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Product Title *
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Wireless Headphones Pro"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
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
                  onChange={(e) =>
                    setFormData({ ...formData, category_id: e.target.value })
                  }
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
                    min="0"
                    step="0.01"
                    placeholder="99.99"
                    value={formData.price}
                    onKeyDown={(e) => {
                      if (["-", "e", "E", "+"].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || Number(val) >= 0) {
                        setFormData({ ...formData, price: val });
                      }
                    }}
                    required
                  />
                  {formData.price !== "" && Number(formData.price) < 0 && (
                    <span className="text-[11px] font-medium text-destructive">
                      Price must be 0 or greater.
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Sales after Discount ($)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="79.99 (Optional)"
                    value={formData.discount_price}
                    onKeyDown={(e) => {
                      if (["-", "e", "E", "+"].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || Number(val) >= 0) {
                        setFormData({
                          ...formData,
                          discount_price: val,
                        });
                      }
                    }}
                  />
                  {formData.discount_price !== "" &&
                    Number(formData.discount_price) < 0 && (
                      <span className="text-[11px] font-medium text-destructive">
                        Discount price must be 0 or greater.
                      </span>
                    )}
                  {formData.price !== "" &&
                    formData.discount_price !== "" &&
                    Number(formData.discount_price) >=
                      Number(formData.price) && (
                      <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                        Discount price should be less than regular price ($
                        {formData.price}).
                      </span>
                    )}
                </div>
              </div>

              {/* Coupon Code & Short Tagline */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Promo / Coupon Code
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. SAVE20"
                    value={formData.coupon_code}
                    onChange={(e) =>
                      setFormData({ ...formData, coupon_code: e.target.value })
                    }
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Short Catchy Tagline
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Premium sound with 30-hour battery"
                    value={formData.short_description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        short_description: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* Influencer's Honest Review */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <LuQuote className="size-3.5 text-primary" />
                  <span>Influencer's Honest Review</span>
                </label>
                <RichTextEditor
                  value={formData.review}
                  onChange={(val) =>
                    setFormData({ ...formData, review: val })
                  }
                  placeholder="e.g. These are my top pick for gaming and music! Super comfortable..."
                  minHeight="110px"
                  compact={true}
                />
              </div>

              {/* Full Detailed Description */}
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <LuFileText className="size-3.5 text-muted-foreground" />
                  <span>Full Product Details & Specifications</span>
                </label>
                <RichTextEditor
                  value={formData.full_description}
                  onChange={(val) =>
                    setFormData({
                      ...formData,
                      full_description: val,
                    })
                  }
                  placeholder="Noise cancelling, comfortable fit, long battery life, premium sound..."
                  minHeight="180px"
                />
              </div>

              {/* Multi Image Uploader */}
              <MultiImageUpload
                images={formData.images}
                onChange={(urls) => setFormData({ ...formData, images: urls })}
                label="Product Images (Upload or Paste URL)"
                required={true}
              />

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-border">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) =>
                      setFormData({ ...formData, is_active: e.target.checked })
                    }
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Active (Visible on Storefront)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        is_featured: e.target.checked,
                      })
                    }
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Feature Product</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.is_trending}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        is_trending: e.target.checked,
                      })
                    }
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Mark as Trending</span>
                </label>
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer"
                  title="Preview product page"
                >
                  <LuEye className="size-4 text-primary" />
                  <span>Preview</span>
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  <LuCheck className="size-4" />
                  <span>
                    {saveMutation.isPending
                      ? "Saving..."
                      : editingProduct
                        ? "Update Product"
                        : "Create Product"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT PREVIEW MODAL */}
      <ProductDetailPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewProductData(null);
        }}
        product={
          previewProductData
            ? {
                title: previewProductData.title || "Untitled Product",
                categoryName: previewProductData.category?.name,
                price: previewProductData.price,
                discount_price: previewProductData.discount_price,
                coupon_code: previewProductData.coupon_code,
                short_description: previewProductData.short_description,
                full_description: previewProductData.full_description || "",
                review: previewProductData.review || "",
                images: previewProductData.images || [],
                influencer: loggedInUser
                  ? {
                      name: loggedInUser.name,
                      username: loggedInUser.username,
                      avatar:
                        (loggedInUser as any)?.avatar ||
                        (loggedInUser as any)?.profile?.avatar,
                    }
                  : undefined,
              }
            : {
                title: formData.title || "Untitled Product",
                categoryName: categories.find(
                  (c) => String(c.id) === String(formData.category_id),
                )?.name,
                price: formData.price,
                discount_price: formData.discount_price,
                coupon_code: formData.coupon_code,
                short_description: formData.short_description,
                full_description: formData.full_description,
                review: formData.review,
                images: formData.images.filter(Boolean),
                influencer: loggedInUser
                  ? {
                      name: loggedInUser.name,
                      username: loggedInUser.username,
                      avatar:
                        (loggedInUser as any)?.avatar ||
                        (loggedInUser as any)?.profile?.avatar,
                    }
                  : undefined,
              }
        }
      />

      {/* ─────────────────────────────────────────────────────────────
          2. DEDICATED MANAGE AFFILIATE LINKS MODAL FOR INFLUENCER
         ───────────────────────────────────────────────────────────── */}
      {managingAffiliateProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Manage Affiliate Links
                </h3>
                <p className="text-xs text-muted-foreground truncate max-w-sm">
                  {managingAffiliateProduct.title}
                </p>
              </div>
              <button
                onClick={() => setManagingAffiliateProduct(null)}
                className="flex size-8 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <LuX className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Existing Links List */}
              <div>
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                  Current Stores & Links ({affiliateLinksList.length})
                </h4>

                {isAffiliateLinksLoading ? (
                  <div className="py-4 text-center text-xs text-muted-foreground">
                    Loading links...
                  </div>
                ) : affiliateLinksList.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                    No affiliate links added yet. Add your primary store link
                    below!
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {affiliateLinksList.map((link) => (
                      <div
                        key={link.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 shadow-2xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {link.store_logo ? (
                            <img
                              src={link.store_logo}
                              alt={link.store_name}
                              className="size-7 rounded-lg object-contain border border-border p-0.5"
                            />
                          ) : (
                            <div className="flex size-7 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                              <LuLink className="size-3.5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-foreground truncate">
                                {link.store_name}
                              </span>
                              {link.is_primary && (
                                <span className="rounded-full bg-blue-600 px-2 py-0.2 text-[9px] font-extrabold text-white">
                                  Primary
                                </span>
                              )}
                            </div>
                            <a
                              href={link.affiliate_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-muted-foreground hover:text-primary truncate block max-w-xs"
                            >
                              {link.affiliate_url}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={link.affiliate_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                            title="Test URL"
                          >
                            <LuExternalLink className="size-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              deleteAffiliateMutation.mutate(link.id)
                            }
                            disabled={deleteAffiliateMutation.isPending}
                            className="flex size-7 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10 cursor-pointer disabled:opacity-50"
                            title="Delete Link"
                          >
                            <LuTrash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add New Affiliate Link Form */}
              <div className="rounded-2xl border border-border bg-muted/20 p-4 space-y-3">
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  Add New Store Link
                </h4>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (
                      !affiliateForm.store_name.trim() ||
                      !affiliateForm.affiliate_url.trim()
                    ) {
                      toast.error("Store name and affiliate URL are required.");
                      return;
                    }
                    createAffiliateMutation.mutate(affiliateForm);
                  }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-foreground">
                        Store Name *
                      </label>
                      <Input
                        type="text"
                        placeholder="e.g. Amazon, BestBuy"
                        value={affiliateForm.store_name}
                        onChange={(e) =>
                          setAffiliateForm({
                            ...affiliateForm,
                            store_name: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-foreground">
                        Store Logo (URL or Upload)
                      </label>
                      <ImageUpload
                        value={affiliateForm.store_logo}
                        onChange={(url) =>
                          setAffiliateForm({
                            ...affiliateForm,
                            store_logo: url,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-foreground">
                      Affiliate Link URL *
                    </label>
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={affiliateForm.affiliate_url}
                      onChange={(e) =>
                        setAffiliateForm({
                          ...affiliateForm,
                          affiliate_url: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={affiliateForm.is_primary}
                        onChange={(e) =>
                          setAffiliateForm({
                            ...affiliateForm,
                            is_primary: e.target.checked,
                          })
                        }
                        className="rounded border-border text-primary focus:ring-primary"
                      />
                      <span>Make Primary Link (Official Store CTA)</span>
                    </label>

                    <button
                      type="submit"
                      disabled={createAffiliateMutation.isPending}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                    >
                      <LuPlus className="size-3.5" />
                      <span>
                        {createAffiliateMutation.isPending
                          ? "Adding..."
                          : "Add Link"}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deletingProduct && (
        <ConfirmModal
          isOpen={Boolean(deletingProduct)}
          onClose={() => setDeletingProduct(null)}
          onConfirm={() => deleteMutation.mutate(deletingProduct.id)}
          title="Delete Product"
          description={`Are you sure you want to permanently delete "${deletingProduct.title}"? This action cannot be undone.`}
          confirmText="Delete Product"
          variant="destructive"
          isLoading={deleteMutation.isPending}
        />
      )}

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isBulkDeleteConfirmOpen}
        onClose={() => setIsBulkDeleteConfirmOpen(false)}
        onConfirm={() => bulkDeleteMutation.mutate(selectedIds)}
        title="Delete Selected Products"
        description={`Are you sure you want to permanently delete ${selectedIds.length} selected product(s)? This action cannot be undone.`}
        confirmText={`Delete ${selectedIds.length} Product(s)`}
        variant="destructive"
        isLoading={bulkDeleteMutation.isPending}
      />

      {/* Delete All Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteAllConfirmOpen}
        onClose={() => setIsDeleteAllConfirmOpen(false)}
        onConfirm={() => deleteAllMutation.mutate()}
        title="Delete All Products"
        description={`Are you sure you want to permanently delete all ${items.length} of your products? This action cannot be undone.`}
        confirmText="Delete All Products"
        variant="destructive"
        isLoading={deleteAllMutation.isPending}
      />
    </div>
  );
}

export default ProductManagementPage;
