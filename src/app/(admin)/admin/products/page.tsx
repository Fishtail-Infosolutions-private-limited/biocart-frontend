"use client";

import { useState, useEffect, Suspense } from "react";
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
  getAdminProducts,
  updateAdminProduct,
  deleteAdminProduct,
  bulkDeleteAdminProducts,
  deleteAllAdminProducts,
  reorderAdminProducts,
  toggleProductFeatured,
  toggleProductTrending,
  toggleProductActive,
  getProductAffiliateLinks,
  createAffiliateLink,
  deleteAffiliateLink,
  AdminProduct,
  AdminAffiliateLink,
} from "@/lib/api/admin";
import { getCategories, Category } from "@/lib/api/admin/categories";
import ConfirmModal from "@/components/common/ConfirmModal";
import { TableSkeleton } from "@/components/common/SkeletonLoaders";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getProductUrl } from "@/lib/utils";
import { ImageUpload } from "@/components/common/ImageUpload";
import { MultiImageUpload } from "@/components/common/MultiImageUpload";
import RichTextEditor from "@/components/common/RichTextEditor";
import ProductDetailPreviewModal from "@/components/common/ProductDetailPreviewModal";
import {
  LuSearch,
  LuLoader,
  LuPackage,
  LuTrash2,
  LuCircleCheck,
  LuCircleX,
  LuStar,
  LuTrendingUp,
  LuChevronLeft,
  LuChevronRight,
  LuFilter,
  LuX,
  LuUser,
  LuPencil,
  LuLink,
  LuExternalLink,
  LuCheck,
  LuEye,
  LuGripVertical,
  LuArrowUpDown,
  LuSave,
  LuRotateCcw,
} from "react-icons/lu";

function SortableAdminRow({
  product,
  isReordering,
  isSelected,
  children,
}: {
  product: AdminProduct;
  isReordering: boolean;
  isSelected: boolean;
  children: (dragHandleProps: {
    attributes: ReturnType<typeof useSortable>["attributes"];
    listeners: ReturnType<typeof useSortable>["listeners"];
  }) => React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.id, disabled: !isReordering });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-b border-border last:border-0 transition-colors hover:bg-muted/30 ${
        isSelected ? "bg-primary/5" : ""
      } ${isDragging ? "bg-card shadow-lg ring-1 ring-primary/40" : ""}`}
    >
      {children({ attributes, listeners })}
    </tr>
  );
}

function AdminProductsContent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const influencerIdParam = searchParams.get("influencer_id");
  const influencerId = influencerIdParam
    ? Number(influencerIdParam)
    : undefined;

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modals state
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(
    null,
  );
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);
  const [isDeleteAllConfirmOpen, setIsDeleteAllConfirmOpen] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [orderedProducts, setOrderedProducts] = useState<AdminProduct[]>([]);
  const [hasPendingOrderChanges, setHasPendingOrderChanges] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null,
  );
  const [managingAffiliateProduct, setManagingAffiliateProduct] =
    useState<AdminProduct | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewProductData, setPreviewProductData] =
    useState<AdminProduct | null>(null);

  // Product Form State for Edit
  const [productForm, setProductForm] = useState({
    title: "",
    category_id: "",
    price: "",
    discount_price: "",
    coupon_code: "",
    short_description: "",
    full_description: "",
    review: "",
    images: ["", ""],
    is_active: true,
    is_featured: false,
    is_trending: false,
  });
  const [initialProductForm, setInitialProductForm] = useState<
    typeof productForm | null
  >(null);

  // Affiliate Link Form State
  const [affiliateForm, setAffiliateForm] = useState({
    store_name: "Official Website",
    store_logo: "",
    affiliate_url: "",
    is_primary: false,
  });

  // 1. Fetch Categories
  const { data: categoriesData } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: getCategories,
  });
  const categoriesList: Category[] = categoriesData?.data || [];

  // 2. Fetch Admin Products
  const { data, isLoading } = useQuery({
    queryKey: ["admin-products", { search, page, influencerId }],
    queryFn: () =>
      getAdminProducts({
        search: search || undefined,
        influencer_id: influencerId,
        page,
        per_page: 20,
      }),
  });

  // 3. Fetch Affiliate Links for Selected Product
  const {
    data: affiliateLinksData,
    isLoading: isAffiliateLinksLoading,
    refetch: refetchAffiliateLinks,
  } = useQuery({
    queryKey: ["admin-product-affiliate-links", managingAffiliateProduct?.id],
    queryFn: () => getProductAffiliateLinks(managingAffiliateProduct!.id),
    enabled: Boolean(managingAffiliateProduct?.id),
  });

  let products: AdminProduct[] = [];
  if (data?.data) {
    if (Array.isArray(data.data)) {
      products = data.data;
    } else if (
      typeof data.data === "object" &&
      "data" in data.data &&
      Array.isArray((data.data as Record<string, unknown>).data)
    ) {
      products = (data.data as Record<string, unknown>).data as AdminProduct[];
    }
  }
  const meta =
    data?.meta ||
    (data?.data && typeof data.data === "object" && "meta" in data.data
      ? ((data.data as Record<string, unknown>).meta as typeof data.meta)
      : undefined);

  useEffect(() => {
    if (!hasPendingOrderChanges) {
      setOrderedProducts(products);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const displayedProducts =
    isReordering || hasPendingOrderChanges ? orderedProducts : products;

  const reorderMutation = useMutation({
    mutationFn: (orders: { id: number; display_order: number }[]) =>
      reorderAdminProducts(orders),
    onSuccess: (res) => {
      toast.success(res.message || "Products reordered successfully!");
      setHasPendingOrderChanges(false);
      setIsReordering(false);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to reorder products.");
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setOrderedProducts((items) => {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return items;
      setHasPendingOrderChanges(true);
      return arrayMove(items, oldIndex, newIndex);
    });
  };

  const handleSaveOrder = () => {
    const baseOffset = (page - 1) * 20;
    const orders = orderedProducts.map((p, idx) => ({
      id: p.id,
      display_order: baseOffset + idx + 1,
    }));
    reorderMutation.mutate(orders);
  };

  const handleDiscardOrder = () => {
    setOrderedProducts(products);
    setHasPendingOrderChanges(false);
    setIsReordering(false);
  };

  // ─── MUTATIONS ──────────────────────────────────────────────────

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<AdminProduct> }) =>
      updateAdminProduct(id, data),
    onSuccess: (res) => {
      toast.success(res.message || "Product updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setEditingProduct(null);
      setInitialProductForm(null);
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
      toast.error(err.response?.data?.message || "Failed to update product.");
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: toggleProductFeatured,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to toggle featured status.",
      );
    },
  });

  const toggleTrendingMutation = useMutation({
    mutationFn: toggleProductTrending,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to toggle trending status.",
      );
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: toggleProductActive,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to toggle active status.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: (res, deletedId) => {
      toast.success(res.message || "Product deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setSelectedIds((prev) => prev.filter((id) => id !== deletedId));
      setDeletingProduct(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product.");
      setDeletingProduct(null);
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: number[]) => bulkDeleteAdminProducts(ids),
    onSuccess: (res) => {
      toast.success(res.message || "Selected products deleted successfully.");
      setSelectedIds([]);
      setIsBulkDeleteConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete selected products.",
      );
      setIsBulkDeleteConfirmOpen(false);
    },
  });

  const deleteAllMutation = useMutation({
    mutationFn: () => deleteAllAdminProducts(influencerId),
    onSuccess: (res) => {
      toast.success(res.message || "All products deleted successfully.");
      setSelectedIds([]);
      setIsDeleteAllConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete all products.",
      );
      setIsDeleteAllConfirmOpen(false);
    },
  });

  const createAffiliateLinkMutation = useMutation({
    mutationFn: (formData: typeof affiliateForm) =>
      createAffiliateLink(managingAffiliateProduct!.id, formData),
    onSuccess: (res) => {
      toast.success(res.message || "Affiliate link created!");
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

  const deleteAffiliateLinkMutation = useMutation({
    mutationFn: deleteAffiliateLink,
    onSuccess: (res) => {
      toast.success(res.message || "Link removed.");
      refetchAffiliateLinks();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove link.");
    },
  });

  const openEditModal = (prod: AdminProduct) => {
    setEditingProduct(prod);
    const initialData = {
      title: prod.title || "",
      category_id: prod.category_id
        ? String(prod.category_id)
        : prod.category?.id
          ? String(prod.category.id)
          : "",
      price: prod.price ? String(prod.price) : "",
      discount_price: prod.discount_price ? String(prod.discount_price) : "",
      coupon_code: prod.coupon_code || "",
      short_description: prod.short_description || "",
      full_description: prod.full_description || prod.description || "",
      review: prod.review || "",
      images: prod.images?.length
        ? [prod.images[0] || "", prod.images[1] || ""]
        : ["", ""],
      is_active: prod.is_active,
      is_featured: prod.is_featured,
      is_trending: prod.is_trending,
    };
    setInitialProductForm(initialData);
    setProductForm(initialData);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !productForm.title.trim() || !productForm.price) {
      toast.error("Please fill in required fields (Title and Price).");
      return;
    }

    const priceNum = parseFloat(productForm.price);
    if (isNaN(priceNum) || priceNum < 0) {
      toast.error("Regular price must be 0 or greater.");
      return;
    }

    if (productForm.discount_price !== "") {
      const discountNum = parseFloat(productForm.discount_price);
      if (isNaN(discountNum) || discountNum < 0) {
        toast.error("Discount price must be 0 or greater.");
        return;
      }
      if (discountNum >= priceNum) {
        toast.error("Discount price must be less than regular price.");
        return;
      }
    }

    const validImages = productForm.images.filter((img) =>
      Boolean(img && img.trim()),
    );
    if (validImages.length === 0) {
      toast.error("At least one product image is required.");
      return;
    }

    // BC-TC-021: Verify changes were made when editing
    if (initialProductForm) {
      const isUnchanged =
        productForm.title.trim() === initialProductForm.title.trim() &&
        String(productForm.category_id) ===
          String(initialProductForm.category_id) &&
        Number(productForm.price) === Number(initialProductForm.price) &&
        Number(productForm.discount_price || 0) ===
          Number(initialProductForm.discount_price || 0) &&
        productForm.coupon_code.trim() ===
          initialProductForm.coupon_code.trim() &&
        productForm.short_description.trim() ===
          initialProductForm.short_description.trim() &&
        productForm.full_description.trim() ===
          initialProductForm.full_description.trim() &&
        productForm.review.trim() === initialProductForm.review.trim() &&
        productForm.is_active === initialProductForm.is_active &&
        productForm.is_featured === initialProductForm.is_featured &&
        productForm.is_trending === initialProductForm.is_trending &&
        JSON.stringify(validImages) ===
          JSON.stringify(initialProductForm.images.filter(Boolean));

      if (isUnchanged) {
        toast.info("No changes detected.");
        setEditingProduct(null);
        setInitialProductForm(null);
        return;
      }
    }

    updateProductMutation.mutate({
      id: editingProduct.id,
      data: {
        title: productForm.title.trim(),
        category_id: productForm.category_id
          ? Number(productForm.category_id)
          : undefined,
        price: String(priceNum),
        discount_price: productForm.discount_price || undefined,
        coupon_code: productForm.coupon_code || undefined,
        short_description: productForm.short_description || undefined,
        full_description: productForm.full_description || undefined,
        review: productForm.review || undefined,
        images: validImages,
        is_active: productForm.is_active,
        is_featured: productForm.is_featured,
        is_trending: productForm.is_trending,
      },
    });
  };

  const clearInfluencerFilter = () => {
    router.push("/admin/products");
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Product Management
          </h1>
          <p className="text-xs text-muted-foreground">
            View, edit, toggle flags, and manage affiliate links for platform
            products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedIds.length > 0 && (
            <button
              onClick={() => setIsBulkDeleteConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2 text-xs font-semibold text-destructive-foreground shadow-xs hover:bg-destructive/90 transition-all cursor-pointer"
            >
              <LuTrash2 className="size-4" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
          {products.length > 0 && (
            <button
              onClick={() => setIsReordering(!isReordering)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isReordering || hasPendingOrderChanges
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40"
                  : "border border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              <LuArrowUpDown className="size-4 text-amber-500" />
              <span>{isReordering ? "Exit Reordering" : "Reorder Products"}</span>
            </button>
          )}
          {products.length > 0 && (
            <button
              onClick={() => setIsDeleteAllConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer"
            >
              <LuTrash2 className="size-4" />
              <span>{influencerId ? "Delete All (Influencer)" : "Delete All"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Influencer Filter Banner */}
      {influencerId && (
        <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-primary/10 p-3.5 text-xs font-semibold text-primary">
          <div className="flex items-center gap-2">
            <LuFilter className="size-4" />
            <span>
              Filtered by Influencer ID:{" "}
              <span className="font-semibold">#{influencerId}</span>
            </span>
          </div>
          <button
            onClick={clearInfluencerFilter}
            className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90 cursor-pointer"
          >
            <LuX className="size-3.5" />
            <span>Show All Products</span>
          </button>
        </div>
      )}

      {/* Reordering Save Bar */}
      {hasPendingOrderChanges && (
        <div className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 backdrop-blur-md p-4 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500 text-white font-semibold">
              <LuArrowUpDown className="size-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">
                You have unsaved product order changes!
              </p>
              <p className="text-[11px] text-muted-foreground">
                Drag rows using the grip handle and save when done.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDiscardOrder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
            >
              <LuRotateCcw className="size-3.5" /> Discard
            </button>
            <button
              onClick={handleSaveOrder}
              disabled={reorderMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
            >
              <LuSave className="size-3.5" />
              <span>{reorderMutation.isPending ? "Saving..." : "Save Order"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <LuSearch className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground z-10" />
        <Input
          type="text"
          placeholder="Search products by title..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-9"
        />
      </div>

      {/* Loading */}
      {isLoading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : products.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
          <LuPackage className="size-10 text-muted-foreground/50" />
          <p className="text-sm font-semibold text-muted-foreground">
            No products found
          </p>
          {influencerId && (
            <button
              onClick={clearInfluencerFilter}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Clear influencer filter
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Products Table (Desktop) */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="w-10 px-4 py-3 text-left">
                    {isReordering ? (
                      <LuGripVertical className="size-4 text-muted-foreground" />
                    ) : (
                      <input
                        type="checkbox"
                        aria-label="Select all products"
                        checked={
                          products.length > 0 &&
                          products.every((p) => selectedIds.includes(p.id))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds((prev) =>
                              Array.from(
                                new Set([...prev, ...products.map((p) => p.id)]),
                              ),
                            );
                          } else {
                            const visibleIds = new Set(products.map((p) => p.id));
                            setSelectedIds((prev) =>
                              prev.filter((id) => !visibleIds.has(id)),
                            );
                          }
                        }}
                        className="size-3.5 accent-primary cursor-pointer"
                      />
                    )}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Influencer
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                    Price
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-muted-foreground">
                    Featured
                  </th>
                  <th className="px-4 py-3 text-center font-semibold text-muted-foreground">
                    Trending
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={displayedProducts.map((p) => p.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <tbody>
                    {displayedProducts.map((product) => (
                      <SortableAdminRow
                        key={product.id}
                        product={product}
                        isReordering={isReordering}
                        isSelected={selectedIds.includes(product.id)}
                      >
                        {({ attributes, listeners }) => (
                          <>
                            <td className="w-10 px-4 py-3">
                              {isReordering ? (
                                <button
                                  type="button"
                                  {...attributes}
                                  {...listeners}
                                  className="flex size-7 items-center justify-center rounded-lg text-amber-500 hover:bg-amber-500/10 cursor-grab active:cursor-grabbing"
                                  title="Drag to reorder"
                                >
                                  <LuGripVertical className="size-4" />
                                </button>
                              ) : (
                                <input
                                  type="checkbox"
                                  aria-label={`Select ${product.title}`}
                                  checked={selectedIds.includes(product.id)}
                                  onChange={() =>
                                    setSelectedIds((prev) =>
                                      prev.includes(product.id)
                                        ? prev.filter((id) => id !== product.id)
                                        : [...prev, product.id],
                                    )
                                  }
                                  className="size-3.5 accent-primary cursor-pointer"
                                />
                              )}
                            </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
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
                        <div className="overflow-hidden">
                          <p className="truncate font-semibold text-foreground max-w-[200px]">
                            {product.title}
                          </p>
                          {product.category && (
                            <p className="text-muted-foreground font-medium text-[11px]">
                              {product.category.name}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {product.influencer ? (
                        <Link
                          href={`/admin/users/${product.influencer.id}`}
                          className="flex items-center gap-1.5 font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          <LuUser className="size-3.5 text-muted-foreground" />
                          <span>@{product.influencer.username}</span>
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      ${product.price}
                    </td>

                    {/* Active Status Toggle */}
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleActiveMutation.mutate(product.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer transition-transform active:scale-95 ${
                          product.is_active
                            ? "bg-green-500/10 text-green-600 hover:bg-green-500/20"
                            : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
                        }`}
                      >
                        {product.is_active ? (
                          <>
                            <LuCircleCheck className="size-3" /> Active
                          </>
                        ) : (
                          <>
                            <LuCircleX className="size-3" /> Inactive
                          </>
                        )}
                      </button>
                    </td>

                    {/* Featured Toggle */}
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          toggleFeaturedMutation.mutate(product.id)
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer transition-transform active:scale-95 ${
                          product.is_featured
                            ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        <LuStar
                          className={`size-3 ${product.is_featured ? "fill-amber-600" : ""}`}
                        />
                        {product.is_featured ? "Featured" : "No"}
                      </button>
                    </td>

                    {/* Trending Toggle */}
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          toggleTrendingMutation.mutate(product.id)
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold cursor-pointer transition-transform active:scale-95 ${
                          product.is_trending
                            ? "bg-primary/10 text-primary hover:bg-primary/20"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        <LuTrendingUp className="size-3" />
                        {product.is_trending ? "Trending" : "No"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewProductData(product);
                            setIsPreviewOpen(true);
                          }}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                          title="Preview Product Details Page"
                        >
                          <LuEye className="size-3.5 text-primary" />
                        </button>
                        <a
                          href={getProductUrl(product)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                          title="View Public Product Page"
                        >
                          <LuExternalLink className="size-3.5" />
                        </a>
                        <button
                          onClick={() => openEditModal(product)}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                          title="Edit Product"
                        >
                          <LuPencil className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setManagingAffiliateProduct(product)}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary/10 hover:text-secondary cursor-pointer"
                          title="Affiliate Links"
                        >
                          <LuLink className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingProduct(product)}
                          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                          title="Delete Product"
                        >
                          <LuTrash2 className="size-3.5" />
                        </button>
                        </div>
                      </td>
                    </>
                        )}
                      </SortableAdminRow>
                    ))}
                  </tbody>
                </SortableContext>
              </DndContext>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {products.map((product) => (
              <div
                key={product.id}
                className={`flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm ${
                  selectedIds.includes(product.id)
                    ? "border-primary ring-1 ring-primary/30"
                    : "border-border"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${product.title}`}
                    checked={selectedIds.includes(product.id)}
                    onChange={() =>
                      setSelectedIds((prev) =>
                        prev.includes(product.id)
                          ? prev.filter((id) => id !== product.id)
                          : [...prev, product.id],
                      )
                    }
                    className="size-4 shrink-0 accent-primary cursor-pointer"
                  />
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <LuPackage className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden flex-1">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {product.title}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      ${product.price} ·{" "}
                      {product.influencer
                        ? `@${product.influencer.username}`
                        : "No owner"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/80 pt-2 text-[11px]">
                  <a
                    href={getProductUrl(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    <span>View Product</span>
                    <LuExternalLink className="size-3" />
                  </a>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setPreviewProductData(product);
                        setIsPreviewOpen(true);
                      }}
                      className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                      title="Preview Product"
                    >
                      <LuEye className="size-3.5 text-primary" />
                    </button>
                    <button
                      onClick={() => openEditModal(product)}
                      className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                    >
                      <LuPencil className="size-3.5" />
                    </button>
                    <button
                      onClick={() => setManagingAffiliateProduct(product)}
                      className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary/10 hover:text-secondary cursor-pointer"
                    >
                      <LuLink className="size-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingProduct(product)}
                      className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                    >
                      <LuTrash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  <LuChevronLeft className="size-3.5" /> Prev
                </button>
                <button
                  onClick={() => setPage(Math.min(meta.last_page, page + 1))}
                  disabled={page >= meta.last_page}
                  className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  Next <LuChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* EDIT PRODUCT MODAL */}
      {Boolean(editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-3xl lg:max-w-4xl rounded-2xl border border-border bg-card p-6 shadow-xl my-8">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuPencil className="size-4 text-primary" />
                Edit Product: {editingProduct?.title}
              </h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <LuX className="size-4" />
              </button>
            </div>

            <form
              onSubmit={handleEditSubmit}
              className="flex flex-col gap-4 max-h-[75vh] overflow-y-auto pr-1"
            >
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={productForm.title}
                  onChange={(e) =>
                    setProductForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.category_id}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        category_id: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  >
                    <option value="">Select Category</option>
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.price}
                    onKeyDown={(e) => {
                      if (["-", "e", "E", "+"].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || Number(val) >= 0) {
                        setProductForm((p) => ({ ...p, price: val }));
                      }
                    }}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    required
                  />
                  {productForm.price !== "" && Number(productForm.price) < 0 && (
                    <span className="text-[11px] font-medium text-destructive mt-1 block">
                      Price must be 0 or greater.
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Sales after Discount ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={productForm.discount_price}
                    onKeyDown={(e) => {
                      if (["-", "e", "E", "+"].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || Number(val) >= 0) {
                        setProductForm((p) => ({
                          ...p,
                          discount_price: val,
                        }));
                      }
                    }}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                  {productForm.discount_price !== "" &&
                    Number(productForm.discount_price) < 0 && (
                      <span className="text-[11px] font-medium text-destructive mt-1 block">
                        Discount price must be 0 or greater.
                      </span>
                    )}
                  {productForm.price !== "" &&
                    productForm.discount_price !== "" &&
                    Number(productForm.discount_price) >=
                      Number(productForm.price) && (
                      <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 mt-1 block">
                        Discount price should be less than regular price.
                      </span>
                    )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Coupon Code
                  </label>
                  <input
                    type="text"
                    value={productForm.coupon_code}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        coupon_code: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Premium sound with 30-hour battery"
                  value={productForm.short_description}
                  onChange={(e) =>
                    setProductForm((p) => ({
                      ...p,
                      short_description: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Influencer's Honest Review
                </label>
                <RichTextEditor
                  value={productForm.review}
                  onChange={(val) =>
                    setProductForm((p) => ({ ...p, review: val }))
                  }
                  placeholder="e.g. These are my top pick for gaming and music! Super comfortable..."
                  minHeight="110px"
                  compact={true}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">
                  Full Product Details & Specifications
                </label>
                <RichTextEditor
                  value={productForm.full_description}
                  onChange={(val) =>
                    setProductForm((p) => ({
                      ...p,
                      full_description: val,
                    }))
                  }
                  placeholder="Add product specifications, bullet points, headings, details..."
                  minHeight="180px"
                />
              </div>

              <MultiImageUpload
                images={productForm.images.filter(Boolean)}
                onChange={(urls) =>
                  setProductForm((p) => ({ ...p, images: urls }))
                }
                label="Product Images (Upload or Paste URL)"
                required={true}
              />

              <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        is_active: e.target.checked,
                      }))
                    }
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Is Active</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        is_featured: e.target.checked,
                      }))
                    }
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Is Featured</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.is_trending}
                    onChange={(e) =>
                      setProductForm((p) => ({
                        ...p,
                        is_trending: e.target.checked,
                      }))
                    }
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  <span>Is Trending</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewProductData(null);
                    setIsPreviewOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted active:scale-95 transition-all cursor-pointer"
                  title="Preview product details page"
                >
                  <LuEye className="size-4 text-primary" />
                  <span>Preview</span>
                </button>
                <button
                  type="submit"
                  disabled={updateProductMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-2xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  <LuCheck className="size-4" />
                  <span>
                    {updateProductMutation.isPending
                      ? "Updating..."
                      : "Update Product"}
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
                review: previewProductData.review,
                images: previewProductData.images || [],
                influencer: previewProductData.influencer
                  ? {
                      name: previewProductData.influencer.name,
                      username: previewProductData.influencer.username,
                      avatar: (previewProductData.influencer as any)?.avatar,
                    }
                  : undefined,
              }
            : {
                title: productForm.title || "Untitled Product",
                categoryName: categoriesList.find(
                  (c: Category) =>
                    String(c.id) === String(productForm.category_id),
                )?.name,
                price: productForm.price,
                discount_price: productForm.discount_price,
                coupon_code: productForm.coupon_code,
                short_description: productForm.short_description,
                full_description: productForm.full_description,
                review: productForm.review,
                images: productForm.images.filter(Boolean),
                influencer: editingProduct?.influencer
                  ? {
                      name: editingProduct.influencer.name,
                      username: editingProduct.influencer.username,
                      avatar: (editingProduct.influencer as any)?.avatar,
                    }
                  : undefined,
              }
        }
      />

      {/* AFFILIATE LINKS MODAL */}
      {Boolean(managingAffiliateProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl my-6">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <LuLink className="size-4 text-primary" />
                Affiliate Links for {managingAffiliateProduct?.title}
              </h3>
              <button
                onClick={() => setManagingAffiliateProduct(null)}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <LuX className="size-4" />
              </button>
            </div>

            {/* Create New Affiliate Link Form with store_logo support */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!affiliateForm.store_name || !affiliateForm.affiliate_url) {
                  toast.error("Store name and URL are required.");
                  return;
                }
                createAffiliateLinkMutation.mutate(affiliateForm);
              }}
              className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-3 mb-4"
            >
              <h4 className="text-xs font-semibold text-foreground">
                + Add New Affiliate Link
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Store Name (e.g. Amazon)"
                  value={affiliateForm.store_name}
                  onChange={(e) =>
                    setAffiliateForm((a) => ({
                      ...a,
                      store_name: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  required
                />
                <input
                  type="url"
                  placeholder="Affiliate URL..."
                  value={affiliateForm.affiliate_url}
                  onChange={(e) =>
                    setAffiliateForm((a) => ({
                      ...a,
                      affiliate_url: e.target.value,
                    }))
                  }
                  className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <ImageUpload
                value={affiliateForm.store_logo}
                onChange={(url) =>
                  setAffiliateForm((a) => ({ ...a, store_logo: url }))
                }
                label="Store Logo (Upload or Paste URL)"
                placeholder="https://example.com/logo.png"
              />

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={affiliateForm.is_primary}
                    onChange={(e) =>
                      setAffiliateForm((a) => ({
                        ...a,
                        is_primary: e.target.checked,
                      }))
                    }
                    className="rounded border-border text-primary"
                  />
                  <span>Primary Link</span>
                </label>
                <button
                  type="submit"
                  disabled={createAffiliateLinkMutation.isPending}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  {createAffiliateLinkMutation.isPending
                    ? "Adding..."
                    : "Add Link"}
                </button>
              </div>
            </form>

            {/* List Existing Links */}
            {isAffiliateLinksLoading ? (
              <div className="flex py-6 justify-center">
                <LuLoader className="size-6 animate-spin text-primary" />
              </div>
            ) : !affiliateLinksData?.data ||
              affiliateLinksData.data.length === 0 ? (
              <div className="py-4 text-center text-xs text-muted-foreground">
                No affiliate links added for this product yet.
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[45vh] overflow-y-auto pr-1">
                {affiliateLinksData.data.map((link: AdminAffiliateLink) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {link.store_logo ? (
                        <img
                          src={link.store_logo}
                          alt={link.store_name}
                          className="size-7 object-contain rounded shrink-0 border border-border p-0.5 bg-card"
                        />
                      ) : (
                        <div className="flex size-7 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-semibold text-muted-foreground">
                          {link.store_name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {link.store_name}
                          </span>
                          {link.is_primary && (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-semibold text-primary">
                              Primary
                            </span>
                          )}
                        </div>
                        <a
                          href={link.affiliate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-[10px] text-muted-foreground hover:underline block mt-0.5"
                        >
                          {link.affiliate_url}
                        </a>
                        <span className="text-[10px] font-semibold text-muted-foreground mt-0.5 block">
                          Clicks: {link.clicks_count}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        deleteAffiliateLinkMutation.mutate(link.id)
                      }
                      disabled={deleteAffiliateLinkMutation.isPending}
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                      title="Delete Link"
                    >
                      <LuTrash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-border pt-3 flex justify-end">
              <button
                onClick={() => setManagingAffiliateProduct(null)}
                className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Product Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) deleteMutation.mutate(deletingProduct.id);
        }}
        title={`Delete Product "${deletingProduct?.title}"?`}
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete Product"
        isLoading={deleteMutation.isPending}
      />

      {/* Bulk Delete Products Modal */}
      <ConfirmModal
        isOpen={isBulkDeleteConfirmOpen}
        onClose={() => setIsBulkDeleteConfirmOpen(false)}
        onConfirm={() => bulkDeleteMutation.mutate(selectedIds)}
        title="Delete Selected Products"
        description={`Are you sure you want to permanently delete ${selectedIds.length} selected product(s)? This action cannot be undone.`}
        confirmText={`Delete ${selectedIds.length} Product(s)`}
        isLoading={bulkDeleteMutation.isPending}
      />

      {/* Delete All Products Modal */}
      <ConfirmModal
        isOpen={isDeleteAllConfirmOpen}
        onClose={() => setIsDeleteAllConfirmOpen(false)}
        onConfirm={() => deleteAllMutation.mutate()}
        title="Delete All Products"
        description={
          influencerId
            ? `Are you sure you want to permanently delete ALL products for influencer #${influencerId}? This action cannot be undone.`
            : "Are you sure you want to permanently delete ALL products on the platform? This action cannot be undone."
        }
        confirmText="Delete All Products"
        isLoading={deleteAllMutation.isPending}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <LuLoader className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
