import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import {
  Loader2, AlertCircle, Save, Plus, Trash2, X, GripVertical,
  Image as ImageIcon, Upload, Eye, EyeOff, Check, RefreshCw, Search,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct, updateProduct, getProduct, toggleFeatured, toggleTrending, toggleBestSeller, getVariantOptions, createVariantOption, updateVariantOption, deleteVariantOption, generateVariantCombinations, updateVariant, getProductSeo, updateProductSeo } from "@/services/productService";
import { getCategoryHierarchy } from "@/services/categoryService";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import api from "@/services/api";

// ─── Helpers ───
const specsToArray = (specs) => {
  if (!specs) return [];
  if (Array.isArray(specs)) return specs;
  if (typeof specs === "string") {
    try { return Object.entries(JSON.parse(specs)).map(([key, value]) => ({ key, value })); }
    catch { return []; }
  }
  if (typeof specs === "object" && specs !== null) {
    return Object.entries(specs).map(([key, value]) => ({ key, value }));
  }
  return [];
};

const arrayToSpecs = (arr) => {
  const obj = {};
  arr.forEach(({ key, value }) => {
    if (key.trim()) obj[key.trim()] = value;
  });
  return obj;
};

const emptyForm = {
  name: "", slug: "",
  category_id: "", sub_category_id: "", child_category_id: "",
  brand: "", vendor: "",
  price: "", compare_at_price: "", cost_price: "",
  charge_tax: false, gst_percent: "",
  short_description: "", long_description: "",
  product_type: "", tags: "",
  status: "active",
};

const emptySeo = {
  seo_title: "",
  seo_description: "",
  keywords: "",
  canonical_url: "",
  meta_robots: "index,follow",
  og_title: "",
  og_description: "",
  og_image: "",
  twitter_title: "",
  twitter_description: "",
  twitter_image: "",
};

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block"],
    [{ color: [] }, { background: [] }],
    ["link", "image"],
    ["clean"],
  ],
};

const quillFormats = [
  "header",
  "bold", "italic", "underline", "strike",
  "list", "bullet",
  "blockquote", "code-block",
  "color", "background",
  "link", "image",
];

export default function AddProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);
  const isSeoRoute = location.pathname.endsWith("/seo");
  const [activeTab, setActiveTab] = useState(isSeoRoute ? "seo" : "info");
  const [form, setForm] = useState(emptyForm);
  const [seo, setSeo] = useState(emptySeo);
  const [thumbnail, setThumbnail] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [galleryPreview, setGalleryPreview] = useState([]);

  // Dynamic attributes (stored in specifications JSON)
  const [attributes, setAttributes] = useState([{ key: "", value: "" }]);

  // Variant options state
  const [variantOptions, setVariantOptions] = useState([]);
  const [newOptionName, setNewOptionName] = useState("");
  const [newOptionValues, setNewOptionValues] = useState("");
  const [variants, setVariants] = useState([]);
  const [editingVariantId, setEditingVariantId] = useState(null);
  const [editVariantData, setEditVariantData] = useState({});

  // Collections state
  const [selectedCollectionIds, setSelectedCollectionIds] = useState([]);

  // ─── Load existing product (edit mode) ───
  const { data: productData, isLoading: productLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
    enabled: isEditing,
  });

  const { data: hierarchyData = [], isLoading: catLoading } = useQuery({
    queryKey: ["categoryHierarchy"],
    queryFn: () => getCategoryHierarchy().then((res) => res.data || res || []),
  });

  const categories = hierarchyData;

  // Load collections
  const { data: allCollections = [] } = useQuery({
    queryKey: ["collections"],
    queryFn: () => api.get("/collections").then((res) => res.data?.data || []),
  });

  // Load variant options when editing
  const { data: existingOptions = [] } = useQuery({
    queryKey: ["variantOptions", id],
    queryFn: () => getVariantOptions(id),
    enabled: isEditing,
  });

  // Load SEO when editing
  const { data: existingSeo } = useQuery({
    queryKey: ["productSeo", id],
    queryFn: () => getProductSeo(id),
    enabled: isEditing,
  });

  // Populate form when product data loads
  useEffect(() => {
    if (productData) {
      setForm({
        name: productData.name || "",
        slug: productData.slug || "",
        category_id: String(productData.category_id || ""),
        sub_category_id: String(productData.sub_category_id || ""),
        child_category_id: String(productData.child_category_id || ""),
        brand: productData.brand || "",
        vendor: productData.vendor || "",
        price: String(productData.offer_price || productData.price || ""),
        compare_at_price: String(productData.price || ""),
        cost_price: String(productData.cost_price || ""),
        charge_tax: Number(productData.gst_percent || 0) > 0,
        gst_percent: String(productData.gst_percent || ""),
        short_description: productData.short_description || "",
        long_description: productData.long_description || "",
        product_type: productData.product_type || "",
        tags: productData.tags || "",
        status: productData.status || "active",
      });

      // Load specifications as dynamic attributes
      const specs = specsToArray(productData.specifications);
      setAttributes(specs.length > 0 ? specs : [{ key: "", value: "" }]);
    }
  }, [productData]);

  // Populate SEO when loaded
  useEffect(() => {
    if (existingSeo) {
      setSeo({
        seo_title: existingSeo.seo_title || "",
        seo_description: existingSeo.seo_description || "",
        keywords: existingSeo.keywords || "",
        canonical_url: existingSeo.canonical_url || "",
        meta_robots: existingSeo.meta_robots || "index,follow",
        og_title: existingSeo.og_title || "",
        og_description: existingSeo.og_description || "",
        og_image: existingSeo.og_image || "",
        twitter_title: existingSeo.twitter_title || "",
        twitter_description: existingSeo.twitter_description || "",
        twitter_image: existingSeo.twitter_image || "",
      });
    }
  }, [existingSeo]);

  // Populate variant options when loaded
  useEffect(() => {
    if (existingOptions && existingOptions.length > 0) {
      setVariantOptions(existingOptions);
    }
  }, [existingOptions]);

  // ─── Category hierarchy helpers ───
  const selectedMain = form.category_id
    ? categories.find((c) => String(c.id) === String(form.category_id))
    : null;
  const subCategories = selectedMain?.sub_categories || [];
  const selectedSub = form.sub_category_id
    ? subCategories.find((s) => String(s.id) === String(form.sub_category_id))
    : null;
  const childCategories = selectedSub?.child_categories || [];

  const handleMainChange = (value) => {
    setForm((f) => ({ ...f, category_id: value, sub_category_id: "", child_category_id: "" }));
  };
  const handleSubChange = (value) => {
    setForm((f) => ({ ...f, sub_category_id: value, child_category_id: "" }));
  };

  // ─── Form change handlers ───
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => {
      const updated = { ...f, [name]: type === "checkbox" ? checked : value };
      // Auto-calc discount based on compare_at_price vs price
      if ((name === "price" || name === "compare_at_price") && type !== "checkbox") {
        const sellingPrice = parseFloat(name === "price" ? value : f.price);
        const comparePrice = parseFloat(name === "compare_at_price" ? value : f.compare_at_price);
        // No longer storing discount_percentage in form but we keep the logic
      }
      return updated;
    });
  };

  const handleSwitchChange = (name) => (checked) => {
    setForm((f) => ({ ...f, [name]: checked }));
  };

  const handleSeoChange = (e) => {
    const { name, value } = e.target;
    setSeo((s) => ({ ...s, [name]: value }));
  };

  // ─── Dynamic Attributes ───
  const handleAttrChange = (index, field, value) => {
    const updated = [...attributes];
    updated[index] = { ...updated[index], [field]: value };
    setAttributes(updated);
  };

  const addAttribute = () => {
    setAttributes((prev) => [...prev, { key: "", value: "" }]);
  };

  const removeAttribute = (index) => {
    if (attributes.length <= 1) return;
    setAttributes((prev) => prev.filter((_, i) => i !== index));
  };

  // ─── Thumbnail / Gallery ───
  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleGalleryChange = (e) => {
    const files = e.target.files;
    if (files) {
      setGalleryFiles(files);
      const previews = [];
      for (let i = 0; i < files.length; i++) {
        previews.push(URL.createObjectURL(files[i]));
      }
      setGalleryPreview(previews);
    }
  };

  // ─── Mutations ───
  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = new FormData();

      // Core fields
      payload.append("name", form.name);
      payload.append("slug", form.slug || "");
      payload.append("category_id", form.category_id || "");
      payload.append("sub_category_id", form.sub_category_id || "");
      payload.append("child_category_id", form.child_category_id || "");
      payload.append("brand", form.brand || "");
      payload.append("vendor", form.vendor || "");

      // Pricing: price = compare_at_price (original), offer_price = price (selling)
      payload.append("price", form.compare_at_price || form.price || "0");
      payload.append("offer_price", form.price || "0");
      payload.append("cost_price", form.cost_price || "0");

      // Auto-calc discount
      const cmpPrice = parseFloat(form.compare_at_price || 0);
      const sellPrice = parseFloat(form.price || 0);
      if (cmpPrice > 0 && sellPrice > 0 && sellPrice < cmpPrice) {
        payload.append("discount_percentage", String(Math.round(((cmpPrice - sellPrice) / cmpPrice) * 100)));
      } else {
        payload.append("discount_percentage", "0");
      }

      payload.append("gst_percent", form.charge_tax ? form.gst_percent || "0" : "0");
      payload.append("short_description", form.short_description || "");
      payload.append("long_description", form.long_description || "");
      payload.append("tags", form.tags || "");
      payload.append("status", form.status || "active");

      // Dynamic attributes → specifications JSON
      const validAttrs = attributes.filter((a) => a.key.trim());
      if (validAttrs.length > 0) {
        const specs = { ...arrayToSpecs(validAttrs) };
        // Include product_type inside specifications
        if (form.product_type.trim()) specs.product_type = form.product_type.trim();
        payload.append("specifications", JSON.stringify(specs));
      } else if (form.product_type.trim()) {
        payload.append("specifications", JSON.stringify({ product_type: form.product_type.trim() }));
      }

      // Files
      if (thumbnail) payload.append("thumbnail", thumbnail);
      if (galleryFiles) {
        for (let i = 0; i < galleryFiles.length; i++) {
          payload.append("images", galleryFiles[i]);
        }
      }

      if (isEditing) {
        await updateProduct(id, payload);
      } else {
        const result = await createProduct(payload);
        return result;
      }
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      const productId = isEditing ? id : data?.id;

      // Save SEO separately
      const seoData = {};
      Object.entries(seo).forEach(([key, val]) => {
        if (val) seoData[key] = val;
      });
      if (Object.keys(seoData).length > 0 && productId) {
        try {
          await updateProductSeo(productId, seoData);
        } catch (e) {
          // SEO save is secondary
        }
      }

      // Associate with collections
      if (selectedCollectionIds.length > 0 && productId) {
        try {
          for (const collId of selectedCollectionIds) {
            const collRes = await api.get(`/collections/${collId}`);
            const coll = collRes.data?.data;
            if (coll) {
              const existingIds = (coll.products || []).map((p) => p.id);
              if (!existingIds.includes(Number(productId))) {
                await api.put(`/collections/${collId}`, {
                  product_ids: [...existingIds, Number(productId)],
                });
              }
            }
          }
        } catch (e) {
          // Collection association is secondary
        }
      }

      toast.success(isEditing ? "Product updated successfully!" : "Product added successfully!");
      if (!isEditing) {
        setForm(emptyForm);
        setSeo(emptySeo);
        setThumbnail(null);
        setGalleryFiles(null);
        setThumbnailPreview(null);
        setGalleryPreview([]);
        setAttributes([{ key: "", value: "" }]);
        setSelectedCollectionIds([]);
      }
      navigate("/products/list");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || "Failed to save product");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.category_id || !form.price) {
      toast.error("Please fill required fields (Name, Category, Price).");
      return;
    }
    saveMutation.mutate();
  };

  // ─── Variant Options ───
  const addOptionMutation = useMutation({
    mutationFn: (data) => createVariantOption(id, data),
    onSuccess: (data) => {
      setVariantOptions((prev) => [...prev, data]);
      setNewOptionName("");
      setNewOptionValues("");
      toast.success("Variant option added");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to add option"),
  });

  const removeOptionMutation = useMutation({
    mutationFn: (optionId) => deleteVariantOption(id, optionId),
    onSuccess: (_, optionId) => {
      setVariantOptions((prev) => prev.filter((o) => o.id !== optionId));
      toast.success("Variant option removed");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to remove option"),
  });

  const handleAddOption = () => {
    if (!newOptionName.trim()) {
      toast.error("Option name is required (e.g. Size, Color)");
      return;
    }
    if (!newOptionValues.trim()) {
      toast.error("Option values are required (comma-separated)");
      return;
    }
    const values = newOptionValues.split(",").map((v) => v.trim()).filter(Boolean);
    if (values.length < 2) {
      toast.error("Add at least 2 option values");
      return;
    }
    addOptionMutation.mutate({
      option_name: newOptionName.trim(),
      option_values: values,
    });
  };

  const generateMutation = useMutation({
    mutationFn: () => generateVariantCombinations(id),
    onSuccess: (data) => {
      setVariants(data || []);
      toast.success("Variant combinations generated!");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to generate variants"),
  });

  const updateVariantMutation = useMutation({
    mutationFn: ({ variantId, data }) => updateVariant(id, variantId, data),
    onSuccess: () => {
      toast.success("Variant updated");
      setEditingVariantId(null);
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to update variant"),
  });

  const handleEditVariant = (variant) => {
    setEditingVariantId(variant.id);
    setEditVariantData({
      price: variant.price ?? "",
      offer_price: variant.offer_price ?? "",
      stock: variant.stock ?? "",
      sku: variant.sku ?? "",
    });
  };

  const handleVariantFieldChange = (e) => {
    const { name, value } = e.target;
    setEditVariantData((d) => ({ ...d, [name]: value }));
  };

  const handleSaveVariant = (variantId) => {
    updateVariantMutation.mutate({ variantId, data: editVariantData });
  };

  const handleCancelEditVariant = () => {
    setEditingVariantId(null);
    setEditVariantData({});
  };

  // ─── Collection toggle ───
  const toggleCollection = (collId) => {
    setSelectedCollectionIds((prev) =>
      prev.includes(collId)
        ? prev.filter((id) => id !== collId)
        : [...prev, collId]
    );
  };

  // ─── Loading / Error states ───
  if (isEditing && productLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ─── Styles ───
  const inputClass = "w-full";
  const labelClass = "text-sm font-medium text-foreground mb-1.5 block";

  // ─── SEO Preview data ───
  const seoPreviewTitle = seo.seo_title || form.name || "Product Title";
  const seoPreviewUrl = seo.canonical_url || `https://yourstore.com/products/${form.slug || form.name?.toLowerCase().replace(/\s+/g, "-") || "product"}`;
  const seoPreviewDesc = seo.seo_description || form.short_description || "Product description appears here...";

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            {isEditing ? "Edit Product" : "Add Product"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isEditing ? "Update product details, variants, and SEO settings" : "Create a new product with variants and SEO"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/products/list")}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-4 h-4 mr-2" /> {isEditing ? "Update Product" : "Save Product"}</>
            )}
          </Button>
        </div>
      </div>

      {/* ─── Main Layout: Content + Sidebar ─── */}
      <div className="flex flex-col lg:flex-row gap-6 mt-6">
        {/* ════ Main Content ════ */}
        <div className="flex-1 min-w-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0 h-auto gap-0">
              <TabsTrigger value="info" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">
                Product Info
              </TabsTrigger>
              <TabsTrigger value="variants" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">
                Variants
              </TabsTrigger>
              <TabsTrigger value="seo" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 text-sm font-medium data-[state=active]:text-primary text-muted-foreground">
                SEO
              </TabsTrigger>
            </TabsList>

            {/* ═══════════════ Tab 1: Product Info ═══════════════ */}
            <TabsContent value="info" className="mt-6 space-y-6">
              {/* ─── Pricing ─── */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Pricing</CardTitle>
                  <CardDescription>Set product price, compare at price, and cost per item</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="price" className={labelClass}>Price (₹) *</Label>
                    <Input id="price" name="price" type="number" step="0.01" value={form.price} onChange={handleChange} placeholder="4999" required />
                    <p className="text-xs text-muted-foreground mt-1">The selling price</p>
                  </div>
                  <div>
                    <Label htmlFor="compare_at_price" className={labelClass}>Compare at Price (₹)</Label>
                    <Input id="compare_at_price" name="compare_at_price" type="number" step="0.01" value={form.compare_at_price} onChange={handleChange} placeholder="6999" />
                    <p className="text-xs text-muted-foreground mt-1">Original price shown as strikethrough</p>
                  </div>
                  <div>
                    <Label htmlFor="cost_price" className={labelClass}>Cost per Item (₹)</Label>
                    <Input id="cost_price" name="cost_price" type="number" step="0.01" value={form.cost_price} onChange={handleChange} placeholder="2500" />
                    <p className="text-xs text-muted-foreground mt-1">What you paid (not shown to customers)</p>
                  </div>
                  <div className="md:col-span-3">
                    <div className="flex items-center gap-4">
                      <Switch checked={form.charge_tax} onCheckedChange={handleSwitchChange("charge_tax")} id="charge_tax" />
                      <Label htmlFor="charge_tax" className="text-sm font-medium cursor-pointer">Charge Tax</Label>
                    </div>
                    {form.charge_tax && (
                      <div className="mt-3 max-w-xs">
                        <Label htmlFor="gst_percent" className={labelClass}>GST Rate (%)</Label>
                        <Input id="gst_percent" name="gst_percent" type="number" value={form.gst_percent} onChange={handleChange} placeholder="12" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* ─── Media ─── */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Media</CardTitle>
                  <CardDescription>Thumbnail and gallery images</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Thumbnail */}
                  <div>
                    <Label className={labelClass}>Thumbnail Image</Label>
                    <div className="mt-1">
                      <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition bg-secondary/30">
                        {thumbnailPreview ? (
                          <img src={thumbnailPreview} alt="Thumbnail preview" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <Upload className="w-8 h-8" />
                            <span className="text-sm">Click to upload thumbnail</span>
                            <span className="text-xs">Recommended: 800×800px</span>
                          </div>
                        )}
                        <input type="file" accept="image/*" onChange={handleThumbnailChange} className="hidden" />
                      </label>
                    </div>
                  </div>
                  {/* Gallery */}
                  <div>
                    <Label className={labelClass}>Product Images (Multiple)</Label>
                    <div className="mt-1">
                      <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition bg-secondary/30">
                        {galleryPreview.length > 0 ? (
                          <div className="grid grid-cols-3 gap-1 w-full h-full p-1">
                            {galleryPreview.slice(0, 6).map((preview, i) => (
                              <img key={i} src={preview} alt={`Gallery ${i}`} className="w-full h-full object-cover rounded" />
                            ))}
                            {galleryPreview.length > 6 && (
                              <div className="flex items-center justify-center bg-muted rounded text-xs text-muted-foreground">
                                +{galleryPreview.length - 6}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <ImageIcon className="w-8 h-8" />
                            <span className="text-sm">Click to upload images</span>
                            <span className="text-xs">Supports multiple images</span>
                          </div>
                        )}
                        <input type="file" multiple accept="image/*" onChange={handleGalleryChange} className="hidden" />
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* ─── Descriptions ─── */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Description</CardTitle>
                  <CardDescription>Short summary and rich text full description</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="short_description" className={labelClass}>Short Description</Label>
                    <Textarea id="short_description" name="short_description" value={form.short_description} onChange={handleChange} rows={3} placeholder="Brief product summary for listings and search results..." />
                    <p className="text-xs text-muted-foreground mt-1">{form.short_description?.length || 0}/160 characters</p>
                  </div>
                  <div>
                    <Label htmlFor="long_description" className={labelClass}>Full Description (Rich Text)</Label>
                    <div className="rich-editor-wrapper mt-1">
                      <ReactQuill
                        theme="snow"
                        value={form.long_description}
                        onChange={(value) => setForm((f) => ({ ...f, long_description: value }))}
                        modules={quillModules}
                        formats={quillFormats}
                        placeholder="Detailed product description, features, specifications, care instructions..."
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* ─── Dynamic Attributes ─── */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Dynamic Attributes</CardTitle>
                  <CardDescription>Add custom key-value attributes specific to this product (e.g., Fabric: Silk, Color: Red, Fit: Regular)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {attributes.map((attr, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          placeholder="Attribute name (e.g. Fabric)"
                          value={attr.key}
                          onChange={(e) => handleAttrChange(index, "key", e.target.value)}
                          className="flex-1"
                        />
                        <Input
                          placeholder="Value (e.g. Pure Silk)"
                          value={attr.value}
                          onChange={(e) => handleAttrChange(index, "value", e.target.value)}
                          className="flex-[2]"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 shrink-0 text-destructive"
                          onClick={() => removeAttribute(index)}
                          disabled={attributes.length <= 1}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" onClick={addAttribute} className="mt-3">
                    <Plus className="w-4 h-4 mr-1" /> Add Attribute
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ═══════════════ Tab 2: Variants ═══════════════ */}
            <TabsContent value="variants" className="mt-6 space-y-6">
              {!isEditing ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Save product first</h3>
                      <p className="text-sm text-muted-foreground max-w-md">
                        You need to save the product first before you can configure variants and generate combinations.
                        Go to the Product Info tab, fill in the required fields, and save.
                      </p>
                      <Button variant="outline" className="mt-4" onClick={() => setActiveTab("info")}>
                        Go to Product Info
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Variant Options Definition */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Variant Options</CardTitle>
                      <CardDescription>
                        Define variant types like Size, Color, Material, etc. Add at least 2 options to generate all possible combinations automatically.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Add new option */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <Label className={labelClass}>Option Name</Label>
                          <Input
                            value={newOptionName}
                            onChange={(e) => setNewOptionName(e.target.value)}
                            placeholder="e.g. Size, Color, Material"
                          />
                        </div>
                        <div className="md:col-span-1">
                          <Label className={labelClass}>Option Values</Label>
                          <Input
                            value={newOptionValues}
                            onChange={(e) => setNewOptionValues(e.target.value)}
                            placeholder="S, M, L, XL (comma-separated)"
                          />
                        </div>
                        <div className="flex items-end">
                          <Button onClick={handleAddOption} disabled={addOptionMutation.isPending} className="w-full">
                            <Plus className="w-4 h-4 mr-2" /> Add Option
                          </Button>
                        </div>
                      </div>

                      {/* Existing options */}
                      {variantOptions.length > 0 && (
                        <div className="space-y-2 mt-4">
                          <Label className={labelClass}>Defined Options</Label>
                          {variantOptions.map((opt) => {
                            let values = [];
                            try {
                              values = typeof opt.option_values === "string"
                                ? JSON.parse(opt.option_values)
                                : opt.option_values || [];
                            } catch { values = []; }
                            return (
                              <div key={opt.id} className="flex items-center justify-between bg-secondary/30 rounded-lg px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                                  <div>
                                    <p className="text-sm font-medium">{opt.option_name}</p>
                                    <div className="flex gap-1 mt-1 flex-wrap">
                                      {values.map((val, i) => (
                                        <Badge key={i} variant="secondary" className="text-xs">{val}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => removeOptionMutation.mutate(opt.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Generate combinations */}
                      {variantOptions.length >= 2 && (
                        <div className="pt-4 border-t border-border">
                          <Button
                            onClick={() => generateMutation.mutate()}
                            disabled={generateMutation.isPending}
                            className="w-full md:w-auto"
                          >
                            {generateMutation.isPending ? (
                              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
                            ) : (
                              <><RefreshCw className="w-4 h-4 mr-2" /> Generate Variant Combinations</>
                            )}
                          </Button>
                          <p className="text-xs text-muted-foreground mt-2">
                            This will clear existing variants and generate all possible combinations based on the defined options.
                            Each variant gets an auto-generated SKU.
                          </p>
                        </div>
                      )}
                      {variantOptions.length > 0 && variantOptions.length < 2 && (
                        <p className="text-xs text-muted-foreground">
                          Add at least 2 variant options (e.g., Size and Color) to generate combinations.
                        </p>
                      )}
                    </CardContent>
                  </Card>

                  {/* Variants Table */}
                  {variants.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Generated Variants ({variants.length})</CardTitle>
                        <CardDescription>Edit SKU, pricing, stock, and image for each variant</CardDescription>
                      </CardHeader>
                      <CardContent className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Image</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">SKU</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Option 1</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Option 2</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Price (₹)</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Offer Price (₹)</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Stock</th>
                              <th className="text-left py-2 px-3 font-medium text-muted-foreground">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {variants.map((v) => (
                              <tr key={v.id} className="border-b border-border hover:bg-secondary/20 transition">
                                {editingVariantId === v.id ? (
                                  <>
                                    <td className="py-2 px-3">
                                      <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                                        {v.image ? (
                                          <img src={v.image} alt="" className="w-full h-full object-cover rounded" />
                                        ) : (
                                          <ImageIcon className="w-4 h-4 text-muted-foreground" />
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-2 px-3">
                                      <Input name="sku" value={editVariantData.sku} onChange={handleVariantFieldChange} className="h-8 text-xs" />
                                    </td>
                                    <td className="py-2 px-3 text-muted-foreground">{v.size || v.option1 || "-"}</td>
                                    <td className="py-2 px-3 text-muted-foreground">{v.color || v.option2 || "-"}</td>
                                    <td className="py-2 px-3">
                                      <Input name="price" type="number" value={editVariantData.price} onChange={handleVariantFieldChange} className="h-8 text-xs w-24" />
                                    </td>
                                    <td className="py-2 px-3">
                                      <Input name="offer_price" type="number" value={editVariantData.offer_price} onChange={handleVariantFieldChange} className="h-8 text-xs w-24" />
                                    </td>
                                    <td className="py-2 px-3">
                                      <Input name="stock" type="number" value={editVariantData.stock} onChange={handleVariantFieldChange} className="h-8 text-xs w-20" />
                                    </td>
                                    <td className="py-2 px-3">
                                      <div className="flex gap-1">
                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600" onClick={() => handleSaveVariant(v.id)}>
                                          <Check className="w-4 h-4" />
                                        </Button>
                                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleCancelEditVariant}>
                                          <X className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td className="py-2 px-3">
                                      <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                                        {v.image ? (
                                          <img src={v.image} alt="" className="w-full h-full object-cover rounded" />
                                        ) : (
                                          <ImageIcon className="w-4 h-4 text-muted-foreground" />
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-2 px-3 font-mono text-xs">{v.sku || "-"}</td>
                                    <td className="py-2 px-3">{v.size || v.option1 || "-"}</td>
                                    <td className="py-2 px-3">{v.color || v.option2 || "-"}</td>
                                    <td className="py-2 px-3">₹{v.price || "-"}</td>
                                    <td className="py-2 px-3">₹{v.offer_price || "-"}</td>
                                    <td className="py-2 px-3">{v.stock ?? "-"}</td>
                                    <td className="py-2 px-3">
                                      <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => handleEditVariant(v)}>
                                        Edit
                                      </Button>
                                    </td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </TabsContent>

            {/* ═══════════════ Tab 3: SEO ═══════════════ */}
            <TabsContent value="seo" className="mt-6 space-y-6">
              {/* ─── Search Engine Preview ─── */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Search className="w-4 h-4" /> Search Engine Preview
                  </CardTitle>
                  <CardDescription>Preview how your product will appear in search results</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-white border border-border rounded-lg p-4 max-w-[600px]">
                    <p className="text-[#202124] text-xs mb-1 font-normal">
                      {seoPreviewUrl.length > 70 ? seoPreviewUrl.substring(0, 70) + "..." : seoPreviewUrl}
                    </p>
                    <p className="text-[#1a0dab] text-lg leading-6 font-normal hover:underline cursor-pointer mb-1">
                      {seoPreviewTitle.length > 60 ? seoPreviewTitle.substring(0, 60) + "..." : seoPreviewTitle}
                    </p>
                    <p className="text-[#545454] text-sm leading-5">
                      {seoPreviewDesc.length > 160 ? seoPreviewDesc.substring(0, 157) + "..." : seoPreviewDesc}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* ─── SEO Fields ─── */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Search Engine Optimization</CardTitle>
                  <CardDescription>Configure SEO metadata for this product</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Standard SEO */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">Standard SEO</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <Label htmlFor="seo_title" className={labelClass}>SEO Title</Label>
                        <Input id="seo_title" name="seo_title" value={seo.seo_title} onChange={handleSeoChange} placeholder="Product SEO title (50-60 chars recommended)" />
                        <p className="text-xs text-muted-foreground mt-1">{seo.seo_title?.length || 0} characters</p>
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="seo_description" className={labelClass}>Meta Description</Label>
                        <Textarea id="seo_description" name="seo_description" value={seo.seo_description} onChange={handleSeoChange} rows={2} placeholder="Brief description for search results (150-160 chars)" />
                        <p className="text-xs text-muted-foreground mt-1">{seo.seo_description?.length || 0} characters</p>
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="keywords" className={labelClass}>Keywords</Label>
                        <Input id="keywords" name="keywords" value={seo.keywords} onChange={handleSeoChange} placeholder="silk saree, ethnic wear, festival wear (comma-separated)" />
                      </div>
                      <div>
                        <Label htmlFor="canonical_url" className={labelClass}>Canonical URL</Label>
                        <Input id="canonical_url" name="canonical_url" value={seo.canonical_url} onChange={handleSeoChange} placeholder="https://yourstore.com/products/product-slug" />
                      </div>
                      <div>
                        <Label htmlFor="meta_robots" className={labelClass}>Meta Robots</Label>
                        <Select name="meta_robots" value={seo.meta_robots} onValueChange={(val) => setSeo((s) => ({ ...s, meta_robots: val }))}>
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="index,follow">Index, Follow</SelectItem>
                            <SelectItem value="noindex,follow">No Index, Follow</SelectItem>
                            <SelectItem value="index,nofollow">Index, No Follow</SelectItem>
                            <SelectItem value="noindex,nofollow">No Index, No Follow</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Open Graph */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">Open Graph (Facebook, LinkedIn)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <Label htmlFor="og_title" className={labelClass}>OG Title</Label>
                        <Input id="og_title" name="og_title" value={seo.og_title} onChange={handleSeoChange} placeholder="Title for social sharing (defaults to SEO title)" />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="og_description" className={labelClass}>OG Description</Label>
                        <Textarea id="og_description" name="og_description" value={seo.og_description} onChange={handleSeoChange} rows={2} placeholder="Description for social sharing" />
                      </div>
                      <div>
                        <Label htmlFor="og_image" className={labelClass}>OG Image URL</Label>
                        <Input id="og_image" name="og_image" value={seo.og_image} onChange={handleSeoChange} placeholder="https://yourstore.com/images/product-og.jpg" />
                      </div>
                    </div>
                  </div>

                  {/* Twitter Card */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground border-b border-border pb-2">Twitter Card</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <Label htmlFor="twitter_title" className={labelClass}>Twitter Title</Label>
                        <Input id="twitter_title" name="twitter_title" value={seo.twitter_title} onChange={handleSeoChange} placeholder="Title for Twitter sharing" />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="twitter_description" className={labelClass}>Twitter Description</Label>
                        <Textarea id="twitter_description" name="twitter_description" value={seo.twitter_description} onChange={handleSeoChange} rows={2} placeholder="Description for Twitter sharing" />
                      </div>
                      <div>
                        <Label htmlFor="twitter_image" className={labelClass}>Twitter Image URL</Label>
                        <Input id="twitter_image" name="twitter_image" value={seo.twitter_image} onChange={handleSeoChange} placeholder="https://yourstore.com/images/product-twitter.jpg" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* ════ Right Sidebar ════ */}
        <div className="w-full lg:w-80 shrink-0 space-y-4">
          {/* ─── Status ─── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Select name="status" value={form.status} onValueChange={(val) => setForm((f) => ({ ...f, status: val }))}>
                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* ─── Product Organization ─── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Product Organization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Product Type */}
              <div>
                <Label htmlFor="product_type" className={labelClass}>Product Type</Label>
                <Input id="product_type" name="product_type" value={form.product_type} onChange={handleChange} placeholder="e.g. Saree, Kurta, Electronics" />
              </div>

              {/* Vendor */}
              <div>
                <Label htmlFor="vendor" className={labelClass}>Vendor</Label>
                <Input id="vendor" name="vendor" value={form.vendor} onChange={handleChange} placeholder="Vendor name" />
              </div>

              {/* Category */}
              <div>
                <Label className={labelClass}>Category</Label>
                <div className="space-y-2">
                  <Select name="category_id" value={form.category_id} onValueChange={handleMainChange} required>
                    <SelectTrigger><SelectValue placeholder="Main category" /></SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select name="sub_category_id" value={form.sub_category_id} onValueChange={handleSubChange} disabled={!form.category_id}>
                    <SelectTrigger><SelectValue placeholder="Sub category" /></SelectTrigger>
                    <SelectContent>
                      {subCategories.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select name="child_category_id" value={form.child_category_id} onValueChange={(val) => setForm((f) => ({ ...f, child_category_id: val }))} disabled={!form.sub_category_id}>
                    <SelectTrigger><SelectValue placeholder="Child category" /></SelectTrigger>
                    <SelectContent>
                      {childCategories.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Collections */}
              <div>
                <Label className={labelClass}>Collections</Label>
                <div className="space-y-1.5 mt-1 max-h-40 overflow-y-auto border border-border rounded-md p-2">
                  {allCollections.length === 0 ? (
                    <p className="text-xs text-muted-foreground p-1">No collections available</p>
                  ) : (
                    allCollections.map((coll) => (
                      <label key={coll.id} className="flex items-center gap-2 cursor-pointer py-1 px-1 rounded hover:bg-secondary/30 transition">
                        <input
                          type="checkbox"
                          checked={selectedCollectionIds.includes(coll.id)}
                          onChange={() => toggleCollection(coll.id)}
                          className="rounded border-border"
                        />
                        <span className="text-sm">{coll.name}</span>
                      </label>
                    ))
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Select collections this product belongs to
                </p>
              </div>

              {/* Tags */}
              <div>
                <Label htmlFor="tags" className={labelClass}>Tags</Label>
                <Input id="tags" name="tags" value={form.tags} onChange={handleChange} placeholder="Comma-separated tags" />
                <p className="text-xs text-muted-foreground mt-1">Used for search and filtering</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
