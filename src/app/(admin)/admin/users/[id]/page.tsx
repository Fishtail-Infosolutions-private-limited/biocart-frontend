"use client";

import { use, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUser,
  updateUser,
  updateUserRole,
  suspendUser,
  deleteUser,
  getInfluencerProfile,
  updateInfluencerProfile,
  resetInfluencerPassword,
  getAdminUserProducts,
  createAdminUserProduct,
  updateAdminProduct,
  deleteAdminProduct,
  bulkDeleteAdminProducts,
  deleteAllAdminProducts,
  toggleProductFeatured,
  toggleProductTrending,
  toggleProductActive,
  getProductAffiliateLinks,
  createAffiliateLink,
  deleteAffiliateLink,
  getAdminUserCollections,
  createAdminUserCollection,
  updateAdminCollection,
  deleteAdminCollection,
  addProductsToCollection,
  removeProductFromCollection,
  reorderCollectionProducts,
  getAdminCollectionDetail,
  reorderAdminUserProducts,
  AdminProduct,
  AdminAffiliateLink,
  AdminCollection,
} from "@/lib/api/admin";
import { getCategories, Category } from "@/lib/api/admin/categories";
import { Pagination } from "@/components/ui/pagination";
import ConfirmModal from "@/components/common/ConfirmModal";
import ImageUpload from "@/components/common/ImageUpload";
import MultiImageUpload from "@/components/common/MultiImageUpload";
import RichTextEditor from "@/components/common/RichTextEditor";
import ProductDetailPreviewModal from "@/components/common/ProductDetailPreviewModal";
import { useAuthStore } from "@/lib/store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getProductUrl } from "@/lib/utils";
import {
  LuArrowLeft,
  LuLoader,
  LuUsers,
  LuShieldCheck,
  LuSparkles,
  LuCircleCheck,
  LuCircleX,
  LuMail,
  LuCalendar,
  LuBan,
  LuTrash2,
  LuPackage,
  LuStar,
  LuTrendingUp,
  LuExternalLink,
  LuPlus,
  LuSearch,
  LuFilter,
  LuPencil,
  LuLink,
  LuLayers,
  LuUser,
  LuSave,
  LuCheck,
  LuX,
  LuUserCheck,
  LuKey,
  LuLock,
  LuInstagram,
  LuYoutube,
  LuTwitter,
  LuShare2,
  LuGripVertical,
  LuEye,
} from "react-icons/lu";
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

// ─── DnD Sortable Components ────────────────────────────────────────

interface SortableUserProductRowProps {
  prod: AdminProduct;
  idx: number;
  onToggleActive: (id: number) => void;
  onToggleFeatured: (id: number) => void;
  onToggleTrending: (id: number) => void;
  onEdit: (product: AdminProduct) => void;
  onPreview: (product: AdminProduct) => void;
  onManageAffiliates: (product: AdminProduct) => void;
  onDelete: (product: AdminProduct) => void;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
}

function SortableUserProductRow({
  prod,
  idx,
  onToggleActive,
  onToggleFeatured,
  onToggleTrending,
  onEdit,
  onPreview,
  onManageAffiliates,
  onDelete,
  isSelected,
  onToggleSelect,
}: SortableUserProductRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prod.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${
        isSelected ? "bg-primary/5" : ""
      } ${isDragging ? "bg-muted/60 ring-1 ring-primary/40 shadow-md" : ""}`}
    >
      {/* Selection Checkbox */}
      <td className="w-10 px-4 py-3">
        <input
          type="checkbox"
          aria-label={`Select ${prod.title}`}
          checked={isSelected}
          onChange={() => onToggleSelect(prod.id)}
          className="size-3.5 accent-primary cursor-pointer"
        />
      </td>
      {/* Product Thumbnail & Title + Drag Handle */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            {...attributes}
            {...listeners}
            type="button"
            className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing cursor-grab transition-colors"
            title="Drag to reorder"
            aria-label="Drag to reorder"
          >
            <LuGripVertical className="size-4" />
          </button>
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
            {idx + 1}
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
          <div className="overflow-hidden">
            <p className="truncate font-semibold text-foreground max-w-[180px] sm:max-w-[240px]">
              {prod.title}
            </p>
            <p className="truncate text-[10px] text-muted-foreground">
              slug: {prod.slug}
            </p>
          </div>
        </div>
      </td>

      {/* Category */}
      <td className="px-4 py-3 text-muted-foreground font-medium">
        {prod.category?.name || "—"}
      </td>

      {/* Price */}
      <td className="px-4 py-3 font-semibold text-foreground">
        ${prod.price}
      </td>

      {/* Active Status Toggle */}
      <td className="px-4 py-3 text-center">
        <button
          type="button"
          onClick={() => onToggleActive(prod.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-transform active:scale-95 cursor-pointer ${
            prod.is_active
              ? "bg-green-500/10 text-green-600 hover:bg-green-500/20"
              : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
          }`}
        >
          {prod.is_active ? (
            <LuCircleCheck className="size-3" />
          ) : (
            <LuCircleX className="size-3" />
          )}
          {prod.is_active ? "Active" : "Inactive"}
        </button>
      </td>

      {/* Featured Toggle */}
      <td className="px-4 py-3 text-center">
        <button
          type="button"
          onClick={() => onToggleFeatured(prod.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-transform active:scale-95 cursor-pointer ${
            prod.is_featured
              ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          <LuStar
            className={`size-3 ${prod.is_featured ? "fill-amber-600" : ""}`}
          />
          {prod.is_featured ? "Featured" : "No"}
        </button>
      </td>

      {/* Trending Toggle */}
      <td className="px-4 py-3 text-center">
        <button
          type="button"
          onClick={() => onToggleTrending(prod.id)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-transform active:scale-95 cursor-pointer ${
            prod.is_trending
              ? "bg-primary/10 text-primary hover:bg-primary/20"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          <LuTrendingUp className="size-3" />
          {prod.is_trending ? "Trending" : "No"}
        </button>
      </td>

      {/* Actions */}
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onPreview(prod)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
            title="Preview Product Details Page"
          >
            <LuEye className="size-3.5 text-primary" />
          </button>
          <a
            href={getProductUrl(prod)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            title="View Public Product Page"
          >
            <LuExternalLink className="size-3.5" />
          </a>
          <button
            type="button"
            onClick={() => onEdit(prod)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
            title="Edit Product"
          >
            <LuPencil className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onManageAffiliates(prod)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary/10 hover:text-secondary transition-colors cursor-pointer"
            title="Affiliate Links"
          >
            <LuLink className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(prod)}
            className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
            title="Delete Product"
          >
            <LuTrash2 className="size-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}

interface SortableCollectionProductItemProps {
  prod: AdminProduct;
  idx: number;
  onRemove: (productId: number) => void;
  isRemovingPending: boolean;
}

function SortableCollectionProductItem({
  prod,
  idx,
  onRemove,
  isRemovingPending,
}: SortableCollectionProductItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: prod.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-2.5 text-xs transition-colors ${
        isDragging ? "bg-muted/60 ring-1 ring-primary/40 shadow-md" : ""
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          {...attributes}
          {...listeners}
          type="button"
          className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing cursor-grab"
          title="Drag to reorder"
          aria-label="Drag to reorder"
        >
          <LuGripVertical className="size-3.5" />
        </button>
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
          {idx + 1}
        </span>
        <span className="font-semibold text-foreground truncate">
          {prod.title}
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onRemove(prod.id)}
          disabled={isRemovingPending}
          className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50 cursor-pointer"
          title="Remove from Collection"
        >
          <LuTrash2 className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

type ActiveTab = "profile" | "products" | "collections" | "analytics";

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const resolvedParams = use(params);
  const userId = Number(resolvedParams.id);
  const router = useRouter();
  const queryClient = useQueryClient();
  const loggedInUser = useAuthStore((state) => state.user);

  // Active Horizontal Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>("products");

  // Pagination & Search state for Products Tab
  const [productPage, setProductPage] = useState(1);
  const [productSearch, setProductSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [featuredFilter, setFeaturedFilter] = useState<string>("all");
  const [trendingFilter, setTrendingFilter] = useState<string>("all");

  // Modals state
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(
    null,
  );
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [isBulkDeleteProductsOpen, setIsBulkDeleteProductsOpen] = useState(false);
  const [isDeleteAllProductsOpen, setIsDeleteAllProductsOpen] = useState(false);
  const [isCreateProductModalOpen, setIsCreateProductModalOpen] =
    useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null,
  );
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [managingAffiliateProduct, setManagingAffiliateProduct] =
    useState<AdminProduct | null>(null);

  const [previewProductData, setPreviewProductData] =
    useState<AdminProduct | null>(null);

  // Collection Modals state
  const [isCreateCollectionModalOpen, setIsCreateCollectionModalOpen] =
    useState(false);
  const [editingCollection, setEditingCollection] =
    useState<AdminCollection | null>(null);
  const [deletingCollection, setDeletingCollection] =
    useState<AdminCollection | null>(null);
  const [managingCollectionProducts, setManagingCollectionProducts] =
    useState<AdminCollection | null>(null);
  const [selectedProductIdsToAdd, setSelectedProductIdsToAdd] = useState<
    number[]
  >([]);

  // Edit Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: "",
    username: "",
    avatar: "",
    cover_image: "",
    bio: "",
    category: "",
    contact_email: "",
    social_links: {
      instagram: "",
      youtube: "",
      twitter: "",
      tiktok: "",
      facebook: "",
    },
  });
  const [isProfileFormInitialized, setIsProfileFormInitialized] =
    useState(false);

  // Admin Password Reset Form State
  const [passwordForm, setPasswordForm] = useState({
    password: "",
    password_confirmation: "",
  });

  // Product Form State (Used for both Create & Edit)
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

  // Collection Form State
  const [collectionForm, setCollectionForm] = useState({
    name: "",
    slug: "",
    description: "",
    avatar: "",
    cover_image: "",
    is_active: true,
  });
  const [initialCollectionForm, setInitialCollectionForm] = useState<
    typeof collectionForm | null
  >(null);
  const [isCollectionSlugEdited, setIsCollectionSlugEdited] = useState(false);

  const toCollectionSlug = (val: string) =>
    val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  // 1. User Query
  const { data: userData, isLoading: isUserLoading } = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: async () => {
      const res = await getUser(userId);
      if (res.data && !isProfileFormInitialized) {
        setProfileForm({
          name: res.data.name || "",
          username: res.data.username || "",
          avatar: res.data.avatar || "",
          cover_image: res.data.profile?.cover_image || "",
          bio: res.data.profile?.bio || "",
          category: res.data.profile?.category || "",
          contact_email: res.data.profile?.contact_email || "",
          social_links: {
            instagram: res.data.profile?.social_links?.instagram || "",
            youtube: res.data.profile?.social_links?.youtube || "",
            twitter: res.data.profile?.social_links?.twitter || "",
            tiktok: res.data.profile?.social_links?.tiktok || "",
            facebook: res.data.profile?.social_links?.facebook || "",
          },
        });
        setIsProfileFormInitialized(true);
      }
      return res;
    },
    enabled: !isNaN(userId),
  });

  // 2. Categories Query (for product dropdown)
  const { data: categoriesData } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: getCategories,
  });
  const categoriesList: Category[] = categoriesData?.data || [];

  // 3. User Products Query
  const {
    data: productsData,
    isLoading: isProductsLoading,
    refetch: refetchProducts,
  } = useQuery({
    queryKey: [
      "admin-user-products",
      userId,
      productPage,
      productSearch,
      activeFilter,
      featuredFilter,
      trendingFilter,
    ],
    queryFn: () =>
      getAdminUserProducts(userId, {
        page: productPage,
        per_page: 10000,
        search: productSearch || undefined,
        is_active: activeFilter === "all" ? undefined : activeFilter === "true",
        is_featured:
          featuredFilter === "all" ? undefined : featuredFilter === "true",
        is_trending:
          trendingFilter === "all" ? undefined : trendingFilter === "true",
      }),
    enabled: !isNaN(userId),
  });

  // 4. User Collections Query
  const {
    data: collectionsData,
    isLoading: isCollectionsLoading,
    refetch: refetchCollections,
  } = useQuery({
    queryKey: ["admin-user-collections", userId],
    queryFn: () => getAdminUserCollections(userId),
    enabled: !isNaN(userId) && activeTab === "collections",
  });

  // 5. Affiliate Links Query (for modal)
  const {
    data: affiliateLinksData,
    isLoading: isAffiliateLinksLoading,
    refetch: refetchAffiliateLinks,
  } = useQuery({
    queryKey: ["admin-product-affiliate-links", managingAffiliateProduct?.id],
    queryFn: () => getProductAffiliateLinks(managingAffiliateProduct!.id),
    enabled: Boolean(managingAffiliateProduct?.id),
  });

  // 6. Single Collection Detail Query (for managing collection products modal)
  const {
    data: collectionDetailData,
    isLoading: isCollectionDetailLoading,
    refetch: refetchCollectionDetail,
  } = useQuery({
    queryKey: ["admin-collection-detail", managingCollectionProducts?.id],
    queryFn: () => getAdminCollectionDetail(managingCollectionProducts!.id),
    enabled: Boolean(managingCollectionProducts?.id),
  });

  const collectionProducts: AdminProduct[] =
    collectionDetailData?.data?.products ||
    managingCollectionProducts?.products ||
    [];

  const user = userData?.data;

  // Extract products & pagination meta
  let userProducts: AdminProduct[] = [];
  let meta:
    | { current_page: number; last_page: number; total: number }
    | undefined = undefined;

  if (productsData?.data) {
    if (Array.isArray(productsData.data)) {
      userProducts = productsData.data;
      if (productsData.meta) meta = productsData.meta;
    } else if (typeof productsData.data === "object") {
      const rawData = productsData.data as {
        data: AdminProduct[];
        meta?: { current_page: number; last_page: number; total: number };
      };
      userProducts = Array.isArray(rawData.data) ? rawData.data : [];
      if (rawData.meta) meta = rawData.meta;
    }
  }

  // ─── MUTATIONS ──────────────────────────────────────────────────

  // Update User Role Mutation
  const updateRoleMutation = useMutation({
    mutationFn: (newRole: "admin" | "influencer") =>
      updateUserRole(userId, newRole),
    onSuccess: (res) => {
      toast.success(res.message || "User role updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-user", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update user role.");
    },
  });

  // Update Influencer Profile Mutation (PUT /api/admin/users/{user}/profile)
  const updateProfileMutation = useMutation({
    mutationFn: (data: typeof profileForm) =>
      updateInfluencerProfile(userId, {
        name: data.name.trim() || undefined,
        username: data.username.trim() || undefined,
        avatar: data.avatar.trim() || null,
        cover_image: data.cover_image.trim() || null,
        bio: data.bio.trim() || null,
        category: data.category.trim() || null,
        contact_email: data.contact_email.trim() || null,
        social_links: {
          instagram: data.social_links.instagram.trim() || null,
          youtube: data.social_links.youtube.trim() || null,
          twitter: data.social_links.twitter.trim() || null,
          tiktok: data.social_links.tiktok.trim() || null,
          facebook: data.social_links.facebook.trim() || null,
        },
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Influencer profile updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-user", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      let msg =
        err.response?.data?.message || "Failed to update influencer profile.";
      if (err.response?.data?.errors) {
        const firstKey = Object.keys(err.response.data.errors)[0];
        if (firstKey && err.response.data.errors[firstKey]?.[0]) {
          msg = err.response.data.errors[firstKey][0];
        }
      }
      toast.error(msg);
    },
  });

  // Reset Influencer Password Mutation (POST /api/admin/users/{user}/reset-password)
  const resetPasswordMutation = useMutation({
    mutationFn: (data: typeof passwordForm) =>
      resetInfluencerPassword(userId, data),
    onSuccess: (res) => {
      toast.success(res.message || "Password reset successfully!");
      setPasswordForm({ password: "", password_confirmation: "" });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      let msg = err.response?.data?.message || "Failed to reset password.";
      if (err.response?.data?.errors) {
        const firstKey = Object.keys(err.response.data.errors)[0];
        if (firstKey && err.response.data.errors[firstKey]?.[0]) {
          msg = err.response.data.errors[firstKey][0];
        }
      }
      toast.error(msg);
    },
  });

  // Suspend Mutation
  const suspendMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      suspendUser(id, isActive),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-user", userId] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update status.");
    },
  });

  // Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: (res) => {
      toast.success(res.message || "User deleted successfully.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      router.push("/admin/users");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete user.");
      setIsDeletingUser(false);
    },
  });

  // Create Product Mutation
  const createProductMutation = useMutation({
    mutationFn: (data: Partial<AdminProduct>) =>
      createAdminUserProduct(userId, data),
    onSuccess: (res) => {
      toast.success(res.message || "Product created successfully!");
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setIsCreateProductModalOpen(false);
      resetProductForm();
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
      toast.error(err.response?.data?.message || "Failed to create product.");
    },
  });

  // Update Product Mutation
  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<AdminProduct> }) =>
      updateAdminProduct(id, data),
    onSuccess: (res) => {
      toast.success(res.message || "Product updated successfully!");
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setEditingProduct(null);
      setInitialProductForm(null);
      resetProductForm();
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

  // Toggle Featured Mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: toggleProductFeatured,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to toggle featured status.",
      );
    },
  });

  // Toggle Trending Mutation
  const toggleTrendingMutation = useMutation({
    mutationFn: toggleProductTrending,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to toggle trending status.",
      );
    },
  });

  // Toggle Active Mutation
  const toggleActiveMutation = useMutation({
    mutationFn: toggleProductActive,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to toggle active status.",
      );
    },
  });

  // Delete Product Mutation
  const deleteProductMutation = useMutation({
    mutationFn: deleteAdminProduct,
    onSuccess: (res, deletedId) => {
      toast.success(res.message || "Product deleted successfully.");
      setSelectedProductIds((prev) => prev.filter((id) => id !== deletedId));
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      setDeletingProduct(null);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to delete product.");
      setDeletingProduct(null);
    },
  });

  const bulkDeleteProductsMutation = useMutation({
    mutationFn: (ids: number[]) => bulkDeleteAdminProducts(ids),
    onSuccess: (res) => {
      toast.success(res.message || "Selected products deleted successfully.");
      setSelectedProductIds([]);
      setIsBulkDeleteProductsOpen(false);
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete selected products.",
      );
      setIsBulkDeleteProductsOpen(false);
    },
  });

  const deleteAllProductsMutation = useMutation({
    mutationFn: () => deleteAllAdminProducts(userId),
    onSuccess: (res) => {
      toast.success(res.message || "All products deleted successfully.");
      setSelectedProductIds([]);
      setIsDeleteAllProductsOpen(false);
      queryClient.invalidateQueries({
        queryKey: ["admin-user-products", userId],
      });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete all products.",
      );
      setIsDeleteAllProductsOpen(false);
    },
  });

  // Create Affiliate Link Mutation
  const createAffiliateLinkMutation = useMutation({
    mutationFn: (data: typeof affiliateForm) =>
      createAffiliateLink(managingAffiliateProduct!.id, data),
    onSuccess: (res) => {
      toast.success(res.message || "Affiliate link added!");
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

  // Delete Affiliate Link Mutation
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

  // Collection Mutations
  const createCollectionMutation = useMutation({
    mutationFn: (data: typeof collectionForm) =>
      createAdminUserCollection(userId, {
        name: data.name,
        slug: data.slug || undefined,
        description: data.description || undefined,
        avatar: data.avatar || null,
        cover_image: data.cover_image || null,
        is_active: data.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Collection created!");
      setIsCreateCollectionModalOpen(false);
      setIsCollectionSlugEdited(false);
      setCollectionForm({
        name: "",
        slug: "",
        description: "",
        avatar: "",
        cover_image: "",
        is_active: true,
      });
      refetchCollections();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const slugErr = err.response?.data?.errors?.slug?.[0];
      toast.error(
        slugErr ||
          err.response?.data?.message ||
          "Failed to create collection.",
      );
    },
  });

  const updateCollectionMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof collectionForm }) =>
      updateAdminCollection(id, {
        name: data.name,
        slug: data.slug || undefined,
        description: data.description,
        avatar: data.avatar || null,
        cover_image: data.cover_image || null,
        is_active: data.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Collection updated!");
      setEditingCollection(null);
      setIsCollectionSlugEdited(false);
      setCollectionForm({
        name: "",
        slug: "",
        description: "",
        avatar: "",
        cover_image: "",
        is_active: true,
      });
      refetchCollections();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const slugErr = err.response?.data?.errors?.slug?.[0];
      toast.error(
        slugErr ||
          err.response?.data?.message ||
          "Failed to update collection.",
      );
    },
  });

  const deleteCollectionMutation = useMutation({
    mutationFn: deleteAdminCollection,
    onSuccess: (res) => {
      toast.success(res.message || "Collection deleted!");
      setDeletingCollection(null);
      refetchCollections();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to delete collection.",
      );
    },
  });

  const toggleAdminCollectionActiveMutation = useMutation({
    mutationFn: (col: AdminCollection) =>
      updateAdminCollection(col.id, {
        name: col.name,
        description: col.description || "",
        is_active: !col.is_active,
      }),
    onSuccess: (res) => {
      toast.success(res.message || "Collection status updated.");
      refetchCollections();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(
        err.response?.data?.message || "Failed to update collection status.",
      );
    },
  });

  const addProductsToCollectionMutation = useMutation({
    mutationFn: ({
      collectionId,
      productIds,
    }: {
      collectionId: number;
      productIds: number[];
    }) => addProductsToCollection(collectionId, productIds),
    onSuccess: (res) => {
      toast.success(res.message || "Products added to collection!");
      setSelectedProductIdsToAdd([]);
      refetchCollectionDetail();
      refetchCollections();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to add products.");
    },
  });

  const removeProductFromCollectionMutation = useMutation({
    mutationFn: ({
      collectionId,
      productId,
    }: {
      collectionId: number;
      productId: number;
    }) => removeProductFromCollection(collectionId, productId),
    onSuccess: (res) => {
      toast.success(res.message || "Product removed from collection!");
      refetchCollectionDetail();
      refetchCollections();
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
    onSuccess: (res) => {
      toast.success(res.message || "Products reordered successfully.");
      refetchCollectionDetail();
      refetchCollections();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to reorder products.");
    },
  });

  const reorderGlobalProductsMutation = useMutation({
    mutationFn: ({
      userId,
      orders,
    }: {
      userId: number;
      orders: { id: number; display_order: number }[];
    }) => reorderAdminUserProducts(userId, orders),
    onSuccess: (res) => {
      toast.success(
        res.message || "Influencer products reordered successfully.",
      );
      refetchProducts();
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to reorder products.");
    },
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

  const handleDragEndGlobalProduct = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !userProducts || userProducts.length === 0) return;

    const oldIndex = userProducts.findIndex((p) => p.id === active.id);
    const newIndex = userProducts.findIndex((p) => p.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(userProducts, oldIndex, newIndex);

    // Optimistic cache update
    queryClient.setQueryData(
      [
        "admin-user-products",
        userId,
        productPage,
        productSearch,
        activeFilter,
        featuredFilter,
        trendingFilter,
      ],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (old: any) => {
        if (!old) return old;
        if (Array.isArray(old.data)) {
          return { ...old, data: reordered };
        } else if (old.data && Array.isArray(old.data.data)) {
          return { ...old, data: { ...old.data, data: reordered } };
        }
        return old;
      }
    );

    const ordersPayload = reordered.map((prod, idx) => ({
      id: prod.id,
      display_order: idx,
    }));

    reorderGlobalProductsMutation.mutate({
      userId,
      orders: ordersPayload,
    });
  };

  const handleDragEndCollectionProduct = (event: DragEndEvent) => {
    const { active, over } = event;
    if (
      !over ||
      active.id === over.id ||
      !managingCollectionProducts ||
      !collectionProducts ||
      collectionProducts.length === 0
    )
      return;

    const oldIndex = collectionProducts.findIndex((p) => p.id === active.id);
    const newIndex = collectionProducts.findIndex((p) => p.id === over.id);

    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(collectionProducts, oldIndex, newIndex);

    // Optimistic cache update
    queryClient.setQueryData(
      ["admin-collection-detail", managingCollectionProducts.id],
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (old: any) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: {
            ...old.data,
            products: reordered,
          },
        };
      }
    );

    const ordersPayload = reordered.map((prod, idx) => ({
      product_id: prod.id,
      display_order: idx,
    }));

    reorderProductsMutation.mutate({
      collectionId: managingCollectionProducts.id,
      orders: ordersPayload,
    });
  };

  // ─── HELPERS ─────────────────────────────────────────────────────

  const resetProductForm = () => {
    setProductForm({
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
  };

  const openEditProductModal = (prod: AdminProduct) => {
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

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title.trim() || !productForm.price) {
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

    // BC-TC-021: Check for unchanged product upon editing
    if (editingProduct && initialProductForm) {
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

    const payload = {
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
    };

    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, data: payload });
    } else {
      createProductMutation.mutate(payload);
    }
  };

  const handleRoleChange = (newRole: "admin" | "influencer") => {
    if (loggedInUser?.id === userId) {
      toast.error("You cannot change your own role.");
      return;
    }
    updateRoleMutation.mutate(newRole);
  };

  if (isUserLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LuLoader className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <LuUsers className="size-10 text-muted-foreground/50" />
        <p className="text-sm font-semibold text-muted-foreground">
          User not found
        </p>
        <Link
          href="/admin/users"
          className="text-xs font-semibold text-primary hover:underline"
        >
          ← Back to Users
        </Link>
      </div>
    );
  }

  if (user.role === "admin") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
          <LuShieldCheck className="size-8" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          Admin Account Management Disabled
        </h2>
        <p className="max-w-md text-xs text-muted-foreground">
          Admin accounts cannot be managed or modified from this panel. Only
          influencer accounts can be managed here.
        </p>
        <Link
          href="/admin/users"
          className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          <LuArrowLeft className="size-4" />
          <span>Back to Users List</span>
        </Link>
      </div>
    );
  }

  const isSelf = loggedInUser?.id === user.id;

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Top Navigation */}
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground w-fit"
      >
        <LuArrowLeft className="size-3.5" /> Back to All Users
      </Link>

      {/* SECTION 1: User Profile Overview Header */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex size-16 sm:size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <LuUsers className="size-8 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-semibold text-foreground truncate">
                  {user.name}
                </h1>

                {/* Role Badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    user.role === "admin"
                      ? "bg-blue-500/10 text-blue-600"
                      : "bg-purple-500/10 text-purple-600"
                  }`}
                >
                  {user.role === "admin" ? (
                    <LuShieldCheck className="size-3" />
                  ) : (
                    <LuSparkles className="size-3" />
                  )}
                  <span className="capitalize">{user.role}</span>
                </span>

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
              </div>

              <div className="flex items-center gap-3 text-xs mt-1">
                <span className="font-semibold text-muted-foreground">
                  @{user.username}
                </span>
                <a
                  href={`/${user.username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                >
                  <span>View Storefront</span>
                  <LuExternalLink className="size-3" />
                </a>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                <span className="flex items-center gap-1">
                  <LuMail className="size-3.5" /> {user.email}
                </span>
                <span className="hidden sm:flex items-center gap-1">
                  <LuCalendar className="size-3.5" /> Joined{" "}
                  {new Date(user.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Horizontal Tabs Bar */}
      <div className="border-b border-border bg-card rounded-xl p-1.5 shadow-2xs">
        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setActiveTab("products")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "products"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <LuPackage className="size-4" />
            <span>Products</span>
            {meta?.total !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${activeTab === "products" ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground"}`}
              >
                {meta.total}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "profile"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <LuUser className="size-4" />
            <span>Profile</span>
          </button>

          <button
            onClick={() => setActiveTab("collections")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "collections"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <LuLayers className="size-4" />
            <span>Collections</span>
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "analytics"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <LuTrendingUp className="size-4" />
            <span>Analytics</span>
          </button>
        </nav>
      </div>

      {/* TAB 1: PRODUCTS MANAGEMENT */}
      {activeTab === "products" && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          {/* Header & Add Button */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuPackage className="size-5 text-primary" />
                Products Catalog
              </h2>
              <p className="text-xs text-muted-foreground">
                Manage all products created by @{user.username}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedProductIds.length > 0 && (
                <button
                  onClick={() => setIsBulkDeleteProductsOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-destructive px-4 py-2.5 text-xs font-semibold text-destructive-foreground shadow-2xs transition-all hover:bg-destructive/90 active:scale-95 cursor-pointer"
                >
                  <LuTrash2 className="size-4" />
                  <span>Delete Selected ({selectedProductIds.length})</span>
                </button>
              )}

              {userProducts.length > 0 && (
                <button
                  onClick={() => setIsDeleteAllProductsOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive transition-all hover:bg-destructive hover:text-destructive-foreground active:scale-95 cursor-pointer"
                >
                  <LuTrash2 className="size-4" />
                  <span>Delete All</span>
                </button>
              )}

              <button
                onClick={() => {
                  resetProductForm();
                  setEditingProduct(null);
                  setIsCreateProductModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-2xs transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
              >
                <LuPlus className="size-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            {/* Search Input */}
            <div className="relative sm:col-span-1">
              <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                value={productSearch}
                onChange={(e) => {
                  setProductSearch(e.target.value);
                  setProductPage(1);
                }}
                className="w-full rounded-xl border border-border bg-background pl-9 pr-3 py-2 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Active Filter */}
            <div className="flex items-center gap-2">
              <LuFilter className="size-3.5 text-muted-foreground shrink-0" />
              <select
                value={activeFilter}
                onChange={(e) => {
                  setActiveFilter(e.target.value);
                  setProductPage(1);
                }}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="true">Active Only</option>
                <option value="false">Inactive Only</option>
              </select>
            </div>

            {/* Featured Filter */}
            <div>
              <select
                value={featuredFilter}
                onChange={(e) => {
                  setFeaturedFilter(e.target.value);
                  setProductPage(1);
                }}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
              >
                <option value="all">All Featured</option>
                <option value="true">Featured Only</option>
                <option value="false">Non-Featured</option>
              </select>
            </div>

            {/* Trending Filter */}
            <div>
              <select
                value={trendingFilter}
                onChange={(e) => {
                  setTrendingFilter(e.target.value);
                  setProductPage(1);
                }}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
              >
                <option value="all">All Trending</option>
                <option value="true">Trending Only</option>
                <option value="false">Non-Trending</option>
              </select>
            </div>
          </div>

          {/* Products Table */}
          {isProductsLoading ? (
            <div className="flex py-12 justify-center">
              <LuLoader className="size-6 animate-spin text-primary" />
            </div>
          ) : userProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center rounded-xl border border-dashed border-border bg-card">
              <LuPackage className="size-10 text-muted-foreground/40" />
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                No matching products found.
              </p>
              <button
                onClick={() => {
                  resetProductForm();
                  setEditingProduct(null);
                  setIsCreateProductModalOpen(true);
                }}
                className="mt-3 text-xs font-semibold text-primary hover:underline"
              >
                + Create Product Now
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEndGlobalProduct}
              >
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="w-10 px-4 py-3 text-left">
                        <input
                          type="checkbox"
                          aria-label="Select all products"
                          checked={
                            userProducts.length > 0 &&
                            userProducts.every((p) =>
                              selectedProductIds.includes(p.id),
                            )
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProductIds((prev) =>
                                Array.from(
                                  new Set([
                                    ...prev,
                                    ...userProducts.map((p) => p.id),
                                  ]),
                                ),
                              );
                            } else {
                              const visibleIds = new Set(
                                userProducts.map((p) => p.id),
                              );
                              setSelectedProductIds((prev) =>
                                prev.filter((id) => !visibleIds.has(id)),
                              );
                            }
                          }}
                          className="size-3.5 accent-primary cursor-pointer"
                        />
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                        Product
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                        Category
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground">
                        Price
                      </th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground">
                        Active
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
                  <SortableContext
                    items={userProducts.map((p) => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <tbody>
                      {userProducts.map((prod, idx) => (
                        <SortableUserProductRow
                          key={prod.id}
                          prod={prod}
                          idx={idx}
                          onToggleActive={(id) =>
                            toggleActiveMutation.mutate(id)
                          }
                          onToggleFeatured={(id) =>
                            toggleFeaturedMutation.mutate(id)
                          }
                          onToggleTrending={(id) =>
                            toggleTrendingMutation.mutate(id)
                          }
                          onEdit={openEditProductModal}
                          onPreview={(product) => {
                            setPreviewProductData(product);
                            setIsPreviewOpen(true);
                          }}
                          onManageAffiliates={setManagingAffiliateProduct}
                          onDelete={setDeletingProduct}
                          isSelected={selectedProductIds.includes(prod.id)}
                          onToggleSelect={(id) =>
                            setSelectedProductIds((prev) =>
                              prev.includes(id)
                                ? prev.filter((item) => item !== id)
                                : [...prev, id],
                            )
                          }
                        />
                      ))}
                    </tbody>
                  </SortableContext>
                </table>
              </DndContext>
            </div>
          )}

          {/* Numbered Pagination Controls */}
          {meta && meta.last_page > 1 && (
            <Pagination
              currentPage={meta.current_page}
              totalPages={meta.last_page}
              totalItems={meta.total}
              onPageChange={(p) => setProductPage(p)}
            />
          )}
        </div>
      )}

      {/* TAB 2: PROFILE EDIT & ACCOUNT CONTROL */}
      {activeTab === "profile" && (
        <div className="flex flex-col gap-6">
          {/* 1. Main Profile & Storefront Customization Card */}
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <div className="border-b border-border pb-3 mb-6">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuUser className="size-5 text-primary" />
                Influencer Profile Details
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Update avatar, cover banner, username, bio, category, and public
                storefront information
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const u = userData?.data;
                const isProfileDirty =
                  profileForm.name.trim() !== (u?.name || "").trim() ||
                  profileForm.username.trim() !== (u?.username || "").trim() ||
                  profileForm.avatar.trim() !== (u?.avatar || "").trim() ||
                  profileForm.cover_image.trim() !==
                    (u?.profile?.cover_image || "").trim() ||
                  profileForm.bio.trim() !== (u?.profile?.bio || "").trim() ||
                  profileForm.category.trim() !==
                    (u?.profile?.category || "").trim() ||
                  profileForm.contact_email.trim() !==
                    (u?.profile?.contact_email || "").trim() ||
                  profileForm.social_links.instagram.trim() !==
                    (u?.profile?.social_links?.instagram || "").trim() ||
                  profileForm.social_links.youtube.trim() !==
                    (u?.profile?.social_links?.youtube || "").trim() ||
                  profileForm.social_links.twitter.trim() !==
                    (u?.profile?.social_links?.twitter || "").trim() ||
                  profileForm.social_links.tiktok.trim() !==
                    (u?.profile?.social_links?.tiktok || "").trim() ||
                  profileForm.social_links.facebook.trim() !==
                    (u?.profile?.social_links?.facebook || "").trim();

                if (!isProfileDirty) {
                  toast.info("No changes were made to update.");
                  return;
                }

                updateProfileMutation.mutate(profileForm);
              }}
              className="flex flex-col gap-5 max-w-3xl"
            >
              {/* Avatar & Cover Image Uploaders */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ImageUpload
                  value={profileForm.avatar}
                  onChange={(url) =>
                    setProfileForm((prev) => ({ ...prev, avatar: url }))
                  }
                  label="Avatar / Profile Photo"
                  placeholder="https://example.com/avatar.jpg"
                  recommendedDimensions="400 × 400px (1:1 Square)"
                />
                <ImageUpload
                  value={profileForm.cover_image}
                  onChange={(url) =>
                    setProfileForm((prev) => ({ ...prev, cover_image: url }))
                  }
                  label="Storefront Cover / Header Banner"
                  placeholder="https://example.com/cover.jpg"
                  minAspectRatio={1.8}
                  maxAspectRatio={4.5}
                  minWidth={800}
                  recommendedDimensions=""
                  aspectRatioMessage="Square or portrait images cannot be uploaded for storefront covers. Please upload a wide cover banner (~3:1 ratio)."
                />
              </div>

              {/* Full Name & Username */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Username (Storefront Link) *
                  </label>
                  <input
                    type="text"
                    value={profileForm.username}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        username: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Category & Contact Email */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Niche / Category
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Technology, Fashion, Gaming"
                    value={profileForm.category}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Business Contact Email
                  </label>
                  <input
                    type="email"
                    placeholder="contact@example.com"
                    value={profileForm.contact_email}
                    onChange={(e) =>
                      setProfileForm((prev) => ({
                        ...prev,
                        contact_email: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Bio (Max 500 characters)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm((prev) => ({ ...prev, bio: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground focus:border-primary focus:outline-none"
                  placeholder="Bio description visible on public storefront..."
                />
                <span className="text-[10px] text-muted-foreground block text-right mt-0.5">
                  {profileForm.bio.length}/500
                </span>
              </div>

              {/* Social Media Links Section */}
              <div className="border-t border-border pt-4">
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <LuShare2 className="size-4 text-primary" />
                  Social Media Links
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-foreground mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://instagram.com/..."
                      value={profileForm.social_links.instagram}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          social_links: {
                            ...prev.social_links,
                            instagram: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-foreground mb-1">
                      YouTube URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://youtube.com/..."
                      value={profileForm.social_links.youtube}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          social_links: {
                            ...prev.social_links,
                            youtube: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-foreground mb-1">
                      Twitter / X URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://twitter.com/..."
                      value={profileForm.social_links.twitter}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          social_links: {
                            ...prev.social_links,
                            twitter: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-foreground mb-1">
                      TikTok URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://tiktok.com/@..."
                      value={profileForm.social_links.tiktok}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          social_links: {
                            ...prev.social_links,
                            tiktok: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-foreground mb-1">
                      Facebook URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://facebook.com/..."
                      value={profileForm.social_links.facebook}
                      onChange={(e) =>
                        setProfileForm((prev) => ({
                          ...prev,
                          social_links: {
                            ...prev.social_links,
                            facebook: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Save Profile Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-2xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  <LuSave className="size-4" />
                  <span>
                    {updateProfileMutation.isPending
                      ? "Saving Profile..."
                      : "Save Profile Changes"}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* 2. Admin Reset Password Card */}
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <div className="border-b border-border pb-3 mb-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuKey className="size-5 text-amber-500" />
                Reset Influencer Password
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Set a new password for this user account as administrator
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!passwordForm.password) {
                  toast.error("Please enter a new password.");
                  return;
                }
                if (passwordForm.password.length < 8) {
                  toast.error("Password must be at least 8 characters.");
                  return;
                }
                if (
                  passwordForm.password !== passwordForm.password_confirmation
                ) {
                  toast.error("Password confirmation does not match.");
                  return;
                }
                resetPasswordMutation.mutate(passwordForm);
              }}
              className="flex flex-col gap-4 max-w-xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    New Password *
                  </label>
                  <input
                    type="password"
                    placeholder="Min 8 characters"
                    value={passwordForm.password}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        password: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    placeholder="Re-enter new password"
                    value={passwordForm.password_confirmation}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        password_confirmation: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={resetPasswordMutation.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
                >
                  <LuLock className="size-4" />
                  <span>
                    {resetPasswordMutation.isPending
                      ? "Resetting..."
                      : "Reset Password"}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* 3. Danger Zone Card */}
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 sm:p-6 shadow-sm">
            <div className="border-b border-destructive/20 pb-3 mb-4">
              <h2 className="text-base font-semibold text-destructive flex items-center gap-2">
                <LuTrash2 className="size-5 text-destructive" />
                Danger Zone
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Irreversible actions for this user account
              </p>
            </div>

            <div className="flex flex-col gap-4 max-w-2xl">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Permanently delete this user account along with all associated products, collections, and affiliate links. This action cannot be undone.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  disabled={
                    user.role === "admin" || deleteUserMutation.isPending
                  }
                  onClick={() => setIsDeletingUser(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                  title={
                    user.role === "admin"
                      ? "Admin accounts cannot be deleted"
                      : undefined
                  }
                >
                  <LuTrash2 className="size-3.5" />
                  Delete Account
                </button>

                {user.role === "admin" && (
                  <span className="text-xs font-medium text-muted-foreground italic">
                    (Admin accounts cannot be deleted)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COLLECTIONS MANAGEMENT */}
      {activeTab === "collections" && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuLayers className="size-5 text-primary" />
                Influencer Collections
              </h2>
              <p className="text-xs text-muted-foreground">
                Collections created for @{user.username}
              </p>
            </div>

            <button
              onClick={() => {
                setEditingCollection(null);
                setIsCollectionSlugEdited(false);
                setCollectionForm({
                  name: "",
                  slug: "",
                  description: "",
                  avatar: "",
                  cover_image: "",
                  is_active: true,
                });
                setIsCreateCollectionModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-2xs hover:bg-primary/90 cursor-pointer"
            >
              <LuPlus className="size-4" />
              <span>Create Collection</span>
            </button>
          </div>

          {isCollectionsLoading ? (
            <div className="flex py-12 justify-center">
              <LuLoader className="size-6 animate-spin text-primary" />
            </div>
          ) : !collectionsData?.data || collectionsData.data.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center rounded-xl border border-dashed border-border bg-card">
              <LuLayers className="size-10 text-muted-foreground/40" />
              <p className="mt-2 text-xs font-semibold text-muted-foreground">
                No collections found for this influencer.
              </p>
              <button
                onClick={() => {
                  setEditingCollection(null);
                  setIsCollectionSlugEdited(false);
                  setCollectionForm({
                    name: "",
                    slug: "",
                    description: "",
                    avatar: "",
                    cover_image: "",
                    is_active: true,
                  });
                  setIsCreateCollectionModalOpen(true);
                }}
                className="mt-3 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                + Create First Collection
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {collectionsData.data.map((col: AdminCollection) => (
                <div
                  key={col.id}
                  onClick={() => router.push(`/admin/collections/${col.id}`)}
                  className="group flex flex-col justify-between rounded-xl border border-border bg-background p-4 shadow-2xs transition-all hover:border-primary/50 hover:shadow-md cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors truncate">
                        {col.name}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAdminCollectionActiveMutation.mutate(col);
                        }}
                        disabled={toggleAdminCollectionActiveMutation.isPending}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold transition-all cursor-pointer active:scale-95 border ${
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
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      slug: {col.slug}
                    </p>
                    {col.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-2 leading-relaxed">
                        {col.description}
                      </p>
                    )}
                  </div>
                  <div
                    className="mt-4 border-t border-border/80 pt-3 flex items-center justify-between text-[11px] text-muted-foreground font-medium"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span>Order: {col.display_order}</span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`/collection/${encodeURIComponent(col.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex size-7 items-center justify-center rounded-lg bg-muted text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                        title="Go to Public Collection"
                      >
                        <LuExternalLink className="size-3.5" />
                      </a>
                      <button
                        onClick={() => {
                          setManagingCollectionProducts(col);
                          setSelectedProductIdsToAdd([]);
                        }}
                        className="flex size-7 items-center justify-center rounded-lg bg-muted text-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                        title="Manage Products"
                      >
                        <LuPackage className="size-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingCollection(col);
                          setIsCollectionSlugEdited(true);
                          const initData = {
                            name: col.name || "",
                            slug: col.slug || "",
                            description: col.description || "",
                            avatar: col.avatar || "",
                            cover_image: col.cover_image || "",
                            is_active: col.is_active,
                          };
                          setInitialCollectionForm(initData);
                          setCollectionForm(initData);
                        }}
                        className="flex size-7 items-center justify-center rounded-lg bg-muted text-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                        title="Edit Collection"
                      >
                        <LuPencil className="size-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingCollection(col)}
                        className="flex size-7 items-center justify-center rounded-lg bg-muted text-foreground hover:bg-destructive/10 hover:text-destructive transition-colors cursor-pointer"
                        title="Delete Collection"
                      >
                        <LuTrash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <div className="border-b border-border pb-3">
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <LuTrendingUp className="size-5 text-primary" />
              Influencer Performance Analytics
            </h2>
            <p className="text-xs text-muted-foreground">
              Overview of storefront clicks and user engagement
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-4">
              <span className="text-xs font-semibold text-muted-foreground">
                Total Clicks
              </span>
              <span className="text-2xl font-black text-primary">0</span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-4">
              <span className="text-xs font-semibold text-muted-foreground">
                Unique Visitors
              </span>
              <span className="text-2xl font-black text-secondary">0</span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-border bg-background p-4">
              <span className="text-xs font-semibold text-muted-foreground">
                Products Count
              </span>
              <span className="text-2xl font-black text-foreground">
                {meta?.total ?? userProducts.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT PRODUCT MODAL */}
      {(isCreateProductModalOpen || Boolean(editingProduct)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-3xl lg:max-w-4xl rounded-2xl border border-border bg-card p-6 shadow-xl my-8">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
                <LuPackage className="size-5 text-primary" />
                {editingProduct
                  ? `Edit Product: ${editingProduct.title}`
                  : `Create Product for @${user.username}`}
              </h3>
              <button
                onClick={() => {
                  setIsCreateProductModalOpen(false);
                  setEditingProduct(null);
                }}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <LuX className="size-4" />
              </button>
            </div>

            <form
              onSubmit={handleProductSubmit}
              className="flex flex-col gap-4 max-h-[75vh] overflow-y-auto pr-1"
            >
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wireless Headphones Pro"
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
                    placeholder="99.99"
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
                    placeholder="79.99 (Optional)"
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
                    placeholder="SAVE20 (Optional)"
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

              {/* Status & Badges Checkboxes */}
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
                  onClick={() => {
                    setIsCreateProductModalOpen(false);
                    setEditingProduct(null);
                  }}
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
                  disabled={
                    createProductMutation.isPending ||
                    updateProductMutation.isPending
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-2xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  <LuCheck className="size-4" />
                  <span>
                    {createProductMutation.isPending ||
                    updateProductMutation.isPending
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
                review: previewProductData.review,
                images: previewProductData.images || [],
                influencer: user
                  ? {
                      name: user.name,
                      username: user.username,
                      avatar:
                        (user.profile as any)?.avatar || (user as any).avatar,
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
                influencer: user
                  ? {
                      name: user.name,
                      username: user.username,
                      avatar:
                        (user.profile as any)?.avatar || (user as any).avatar,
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
                value={affiliateForm.store_logo || ""}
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

      {/* CREATE / EDIT COLLECTION MODAL */}
      {(isCreateCollectionModalOpen || Boolean(editingCollection)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <LuLayers className="size-4 text-primary" />
                {editingCollection
                  ? `Edit Collection: ${editingCollection.name}`
                  : `Create Collection for @${user.username}`}
              </h3>
              <button
                onClick={() => {
                  setIsCreateCollectionModalOpen(false);
                  setEditingCollection(null);
                }}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <LuX className="size-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!collectionForm.name.trim()) {
                  toast.error("Collection name is required.");
                  return;
                }
                if (!collectionForm.slug.trim()) {
                  toast.error("Collection slug is required.");
                  return;
                }
                if (editingCollection) {
                  if (initialCollectionForm) {
                    const isUnchanged =
                      collectionForm.name.trim() ===
                        initialCollectionForm.name.trim() &&
                      collectionForm.slug.trim() ===
                        initialCollectionForm.slug.trim() &&
                      (collectionForm.description.trim() || "") ===
                        (initialCollectionForm.description.trim() || "") &&
                      (collectionForm.avatar || "") ===
                        (initialCollectionForm.avatar || "") &&
                      (collectionForm.cover_image || "") ===
                        (initialCollectionForm.cover_image || "") &&
                      collectionForm.is_active ===
                        initialCollectionForm.is_active;

                    if (isUnchanged) {
                      toast.info("No changes detected.");
                      setIsCreateCollectionModalOpen(false);
                      setEditingCollection(null);
                      setInitialCollectionForm(null);
                      return;
                    }
                  }

                  updateCollectionMutation.mutate({
                    id: editingCollection.id,
                    data: collectionForm,
                  });
                } else {
                  createCollectionMutation.mutate(collectionForm);
                }
              }}
              className="flex flex-col gap-4"
            >
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Collection Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. My Favorite Tech Gear"
                  value={collectionForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setCollectionForm((c) => ({
                      ...c,
                      name,
                      slug: !isCollectionSlugEdited
                        ? toCollectionSlug(name)
                        : c.slug,
                    }));
                  }}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Collection Slug *
                </label>
                <input
                  type="text"
                  placeholder="e.g. my-favorite-tech-gear"
                  value={collectionForm.slug}
                  onChange={(e) => {
                    setIsCollectionSlugEdited(true);
                    setCollectionForm((c) => ({
                      ...c,
                      slug: toCollectionSlug(e.target.value),
                    }));
                  }}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono text-foreground focus:border-primary focus:outline-none"
                  required
                />
                <p className="mt-1 text-[11px] text-muted-foreground font-mono truncate">
                  URL: /collection/{collectionForm.slug || "collection-slug"}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Collection description..."
                  value={collectionForm.description}
                  onChange={(e) =>
                    setCollectionForm((c) => ({
                      ...c,
                      description: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ImageUpload
                  label="Profile Image"
                  value={collectionForm.avatar}
                  onChange={(url) =>
                    setCollectionForm((c) => ({ ...c, avatar: url }))
                  }
                />
                <ImageUpload
                  label="Cover Image"
                  value={collectionForm.cover_image}
                  onChange={(url) =>
                    setCollectionForm((c) => ({ ...c, cover_image: url }))
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={collectionForm.is_active}
                  onChange={(e) =>
                    setCollectionForm((c) => ({
                      ...c,
                      is_active: e.target.checked,
                    }))
                  }
                  className="rounded border-border text-primary"
                />
                <span>Is Active</span>
              </label>

              <div className="flex items-center justify-end gap-2 border-t border-border pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateCollectionModalOpen(false);
                    setEditingCollection(null);
                  }}
                  className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createCollectionMutation.isPending ||
                    updateCollectionMutation.isPending
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-2xs hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  <LuCheck className="size-4" />
                  <span>
                    {createCollectionMutation.isPending ||
                    updateCollectionMutation.isPending
                      ? "Saving..."
                      : editingCollection
                        ? "Update Collection"
                        : "Create Collection"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANAGE COLLECTION PRODUCTS MODAL */}
      {Boolean(managingCollectionProducts) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl my-6">
            <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <LuPackage className="size-4 text-primary" />
                Products in &quot;{managingCollectionProducts?.name}&quot;
              </h3>
              <button
                onClick={() => setManagingCollectionProducts(null)}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <LuX className="size-4" />
              </button>
            </div>

            {/* Select product to add to collection */}
            <div className="flex flex-col gap-2.5 mb-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">
                  Add Influencer Products to Collection:
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedProductIdsToAdd.length > 0) {
                      addProductsToCollectionMutation.mutate({
                        collectionId: managingCollectionProducts!.id,
                        productIds: selectedProductIdsToAdd,
                      });
                    }
                  }}
                  disabled={
                    selectedProductIdsToAdd.length === 0 ||
                    addProductsToCollectionMutation.isPending
                  }
                  className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  Add Selected ({selectedProductIdsToAdd.length})
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {userProducts
                  .filter(
                    (p) => !collectionProducts.some((cp) => cp.id === p.id),
                  )
                  .map((p) => {
                    const checked = selectedProductIdsToAdd.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs cursor-pointer transition-all ${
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
                              setSelectedProductIdsToAdd((prev) =>
                                prev.includes(p.id)
                                  ? prev.filter((id) => id !== p.id)
                                  : [...prev, p.id],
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
                          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                            {p.images?.[0] ? (
                              <img
                                src={p.images[0]}
                                alt={p.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <LuPackage className="size-4 text-muted-foreground" />
                            )}
                          </div>
                          <span className="truncate font-semibold text-foreground">
                            {p.title}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                          ${parseFloat(String(p.price)).toFixed(2)}
                        </span>
                      </label>
                    );
                  })}
              </div>
            </div>

            <div className="border-t border-border pt-3">
              <h4 className="text-xs font-semibold text-foreground mb-2">
                Current Products in Collection ({collectionProducts.length}):
              </h4>
              <div className="flex flex-col gap-2 max-h-[40vh] overflow-y-auto pr-1">
                {isCollectionDetailLoading ? (
                  <div className="flex py-6 justify-center">
                    <LuLoader className="size-5 animate-spin text-primary" />
                  </div>
                ) : collectionProducts.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No products in this collection yet.
                  </p>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEndCollectionProduct}
                  >
                    <SortableContext
                      items={collectionProducts.map((p) => p.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="flex flex-col gap-2">
                        {collectionProducts.map((prod, idx) => (
                          <SortableCollectionProductItem
                            key={prod.id}
                            prod={prod}
                            idx={idx}
                            onRemove={(productId) =>
                              removeProductFromCollectionMutation.mutate({
                                collectionId: managingCollectionProducts!.id,
                                productId,
                              })
                            }
                            isRemovingPending={
                              removeProductFromCollectionMutation.isPending
                            }
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-border pt-3 flex justify-end">
              <button
                onClick={() => setManagingCollectionProducts(null)}
                className="rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Collection Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingCollection)}
        onClose={() => setDeletingCollection(null)}
        onConfirm={() => {
          if (deletingCollection)
            deleteCollectionMutation.mutate(deletingCollection.id);
        }}
        title={`Delete Collection "${deletingCollection?.name}"?`}
        description="Are you sure you want to delete this collection? This action cannot be undone."
        confirmText="Delete Collection"
        isLoading={deleteCollectionMutation.isPending}
      />

      {/* Delete User Modal */}
      <ConfirmModal
        isOpen={isDeletingUser}
        onClose={() => setIsDeletingUser(false)}
        onConfirm={() => deleteUserMutation.mutate(user.id)}
        title={`Delete User Account "${user.name}"?`}
        description="This will permanently remove the user account, profile settings, and storefront link."
        confirmText="Delete Account"
        isLoading={deleteUserMutation.isPending}
      />

      {/* Delete Product Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) deleteProductMutation.mutate(deletingProduct.id);
        }}
        title={`Delete Product "${deletingProduct?.title}"?`}
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmText="Delete Product"
        isLoading={deleteProductMutation.isPending}
      />

      {/* Bulk Delete User Products Modal */}
      <ConfirmModal
        isOpen={isBulkDeleteProductsOpen}
        onClose={() => setIsBulkDeleteProductsOpen(false)}
        onConfirm={() => bulkDeleteProductsMutation.mutate(selectedProductIds)}
        title="Delete Selected Products"
        description={`Are you sure you want to permanently delete ${selectedProductIds.length} selected product(s) for @${user.username}? This action cannot be undone.`}
        confirmText={`Delete ${selectedProductIds.length} Product(s)`}
        isLoading={bulkDeleteProductsMutation.isPending}
      />

      {/* Delete All User Products Modal */}
      <ConfirmModal
        isOpen={isDeleteAllProductsOpen}
        onClose={() => setIsDeleteAllProductsOpen(false)}
        onConfirm={() => deleteAllProductsMutation.mutate()}
        title="Delete All User Products"
        description={`Are you sure you want to permanently delete ALL products for @${user.username}? This action cannot be undone.`}
        confirmText="Delete All Products"
        isLoading={deleteAllProductsMutation.isPending}
      />
    </div>
  );
}
