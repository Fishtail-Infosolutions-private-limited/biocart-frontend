"use client";

import { useState } from "react";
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
import { getClickTrackingUrl } from "@/lib/api/public";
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
  LuTrash2,
  LuPencil,
  LuShoppingCart,
  LuX,
  LuCheck,
  LuLoader,
  LuArrowUp,
  LuArrowDown,
  LuArrowUpDown,
  LuExternalLink,
  LuTag,
} from "react-icons/lu";

function ProductManagementPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "hidden" | "featured" | "trending">("all");

  // Reorder Mode State
  const [isReordering, setIsReordering] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    category_id: 1,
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

  // Fetch Categories for Dropdown
  const { data: categoriesData } = useQuery({
    queryKey: ["public-categories"],
    queryFn: getPublicCategories,
  });
  const categoriesList = categoriesData?.data || [];

  // Fetch Products
  const { data, isLoading } = useQuery({
    queryKey: ["my-products"],
    queryFn: () => getMyProducts(1, 100),
  });

  const rawData = data?.data;
  const productsList: Product[] = Array.isArray(rawData)
    ? rawData
    : Array.isArray((rawData as { data?: Product[] })?.data)
    ? ((rawData as { data: Product[] }).data || [])
    : [];

  // Mutations
  const toggleActiveMutation = useMutation({
    mutationFn: (id: number) => toggleActive(id),
    onSuccess: (res) => {
      toast.success(res.message || "Product visibility updated");
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update product status");
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: (id: number) => toggleFeatured(id),
    onSuccess: (res) => {
      toast.success(res.message || "Featured status updated");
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
      toast.success(res.message || "Trending status updated");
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
    onSuccess: () => {
      toast.success("Products reordered successfully!");
      queryClient.invalidateQueries({ queryKey: ["my-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to reorder products.");
    },
  });

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      title: "",
      category_id: categoriesList[0]?.id || 1,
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

  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      category_id: product.category?.id || 1,
      short_description: product.short_description || "",
      full_description: product.full_description || "",
      review: product.review || "",
      price: product.price ? String(product.price) : "",
      discount_price: product.discount_price ? String(product.discount_price) : "",
      coupon_code: product.coupon_code || "",
      images: Array.isArray(product.images)
        ? product.images.filter((img): img is string => Boolean(img))
        : [],
      is_featured: Boolean(product.is_featured),
      is_trending: Boolean(product.is_trending),
      is_active: Boolean(product.is_active),
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.price) {
      toast.error("Product Title and Price are required.");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      category_id: Number(formData.category_id),
      short_description: formData.short_description.trim() || null,
      full_description: formData.full_description.trim() || null,
      review: formData.review.trim() || null,
      price: Number(formData.price),
      discount_price: formData.discount_price ? Number(formData.discount_price) : null,
      coupon_code: formData.coupon_code.trim() || null,
      images: formData.images.filter((img) => Boolean(img && img.trim())),
      is_featured: formData.is_featured,
      is_trending: formData.is_trending,
      is_active: formData.is_active,
    };

    saveMutation.mutate(payload);
  };

  const handleMoveProduct = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredProducts.length) return;

    const updated = [...filteredProducts];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const ordersPayload = updated.map((prod, idx) => ({
      id: prod.id,
      display_order: idx,
    }));

    reorderMutation.mutate(ordersPayload);
  };

  // Filtering
  const filteredProducts = productsList.filter((product) => {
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
            Add, update, feature, and reorder affiliate products on your storefront
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsReordering(!isReordering)}
            className={`inline-flex items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-xs font-semibold shadow-sm transition-all ${
              isReordering
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-card text-foreground hover:bg-muted"
            }`}
          >
            <LuArrowUpDown className="size-4" />
            <span>{isReordering ? "Done Reordering" : "Reorder Products"}</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-transform active:scale-95 hover:bg-primary/90"
          >
            <LuPlus className="size-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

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
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                filterStatus === tab.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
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
            className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
          >
            <LuPlus className="size-4" /> Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product, idx) => {
            const price = parseFloat(product.price);
            const discountPrice = product.discount_price ? parseFloat(product.discount_price) : null;
            const hasDiscount = discountPrice !== null && discountPrice < price;

            return (
              <div
                key={product.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-all duration-200 hover:shadow-lg ${
                  product.is_active === false
                    ? "border-border/80 bg-muted/20 opacity-75"
                    : "border-border hover:border-primary/40"
                }`}
              >
                {/* Top Section: Image & Quick Badges */}
                <div className="flex flex-col gap-3">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <LuShoppingCart className="size-8" />
                      </div>
                    )}

                    {/* Top Badges */}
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
                    <div className="absolute top-2 right-2 flex items-center gap-1 z-10 opacity-90 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(product)}
                        className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-foreground shadow-xs backdrop-blur-md hover:bg-background hover:text-primary transition-all cursor-pointer"
                        title="Edit Product"
                      >
                        <LuPencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProduct(product)}
                        className="flex size-7 items-center justify-center rounded-lg bg-background/90 text-destructive shadow-xs backdrop-blur-md hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer"
                        title="Delete Product"
                      >
                        <LuTrash2 className="size-3.5" />
                      </button>
                    </div>

                    {/* Reorder Up/Down Actions Overlay */}
                    {isReordering && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 bg-black/60 backdrop-blur-xs">
                        <button
                          onClick={() => handleMoveProduct(idx, "up")}
                          disabled={idx === 0 || reorderMutation.isPending}
                          className="flex size-9 items-center justify-center rounded-xl bg-white text-gray-900 shadow-md hover:bg-gray-100 disabled:opacity-30"
                          title="Move Up"
                        >
                          <LuArrowUp className="size-4 font-bold" />
                        </button>
                        <button
                          onClick={() => handleMoveProduct(idx, "down")}
                          disabled={idx === filteredProducts.length - 1 || reorderMutation.isPending}
                          className="flex size-9 items-center justify-center rounded-xl bg-white text-gray-900 shadow-md hover:bg-gray-100 disabled:opacity-30"
                          title="Move Down"
                        >
                          <LuArrowDown className="size-4 font-bold" />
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
                      onClick={() => toggleFeaturedMutation.mutate(product.id)}
                      disabled={toggleFeaturedMutation.isPending && toggleFeaturedMutation.variables === product.id}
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
                      onClick={() => toggleTrendingMutation.mutate(product.id)}
                      disabled={toggleTrendingMutation.isPending && toggleTrendingMutation.variables === product.id}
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
                      onClick={() => toggleActiveMutation.mutate(product.id)}
                      disabled={toggleActiveMutation.isPending && toggleActiveMutation.variables === product.id}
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
          })}
        </div>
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
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <LuX className="size-4" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSubmitForm} className="flex flex-1 flex-col overflow-y-auto p-6 gap-4">
              {/* Product Multi-Image Uploader */}
              <MultiImageUpload
                images={formData.images}
                onChange={(urls) => setFormData((prev) => ({ ...prev, images: urls }))}
              />

              {/* Title & Category */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wireless Headphones Pro"
                    value={formData.title}
                    onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category_id: Number(e.target.value) }))}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price & Sale Price */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Regular Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="99.99"
                    value={formData.price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Sale Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="79.99"
                    value={formData.discount_price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, discount_price: e.target.value }))}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-foreground">Coupon Code</label>
                  <input
                    type="text"
                    placeholder="SAVE20"
                    value={formData.coupon_code}
                    onChange={(e) => setFormData((prev) => ({ ...prev, coupon_code: e.target.value }))}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">Short Description</label>
                <input
                  type="text"
                  placeholder="Brief summary line (max 500 chars)"
                  value={formData.short_description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, short_description: e.target.value }))}
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">Personal Review / Recommendation</label>
                <textarea
                  rows={2}
                  placeholder="Share your personal review or thoughts with your followers..."
                  value={formData.review}
                  onChange={(e) => setFormData((prev) => ({ ...prev, review: e.target.value }))}
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">Full Description</label>
                <textarea
                  rows={3}
                  placeholder="Detailed specifications, features, and info..."
                  value={formData.full_description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, full_description: e.target.value }))}
                  className="rounded-xl border border-border bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>

              {/* Status Toggles Checkboxes */}
              <div className="flex flex-wrap items-center gap-6 border-t border-border pt-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData((prev) => ({ ...prev, is_featured: e.target.checked }))}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  Featured Product
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_trending}
                    onChange={(e) => setFormData((prev) => ({ ...prev, is_trending: e.target.checked }))}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  Trending Product
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                  Active (Visible on Storefront)
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="mt-4 flex items-center justify-end gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
                >
                  {saveMutation.isPending ? (
                    <LuLoader className="size-4 animate-spin" />
                  ) : (
                    <LuCheck className="size-4" />
                  )}
                  <span>{editingProduct ? "Update Product" : "Create Product"}</span>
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
        description={`Are you sure you want to delete "${deletingProduct?.title}"? This will permanently remove the product and its affiliate links.`}
        confirmText="Delete Product"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}

export default ProductManagementPage;
