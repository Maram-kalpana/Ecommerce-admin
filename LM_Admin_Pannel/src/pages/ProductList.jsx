import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/DataTable";
import { getProducts, updateProduct, deleteProduct, getCategories } from "@/utils/localStorage";

const inputClass = "w-full h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition";
const labelClass = "text-sm font-medium text-foreground mb-1.5 block";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [childCategories, setChildCategories] = useState([]);

  const loadProducts = () => setProducts(getProducts());

  useEffect(() => {
    loadProducts();
    setCategories(getCategories() || []);
  }, []);

  const handleDelete = (id) => {
    if (window.confirm("Delete this product?")) {
      deleteProduct(id);
      loadProducts();
      toast.success("Product deleted.");
    }
  };

  const handleEdit = (product) => {
    setEditing(product.id);
    setEditForm({ ...product });
    const main = (getCategories() || []).find((c) => c.name === product.mainCategory);
    const subs = main?.subCategories || [];
    setSubCategories(subs);
    const sub = subs.find((s) => s.name === product.subCategory);
    setChildCategories(sub?.childCategories || []);
  };

  const handleMainChange = (name) => {
    const main = categories.find((c) => c.name === name);
    setSubCategories(main?.subCategories || []);
    setChildCategories([]);
    setEditForm((f) => ({ ...f, mainCategory: name, subCategory: "", childCategory: "" }));
  };

  const handleSubChange = (name) => {
    const main = categories.find((c) => c.name === editForm.mainCategory);
    const sub = main?.subCategories?.find((s) => s.name === name);
    setChildCategories(sub?.childCategories || []);
    setEditForm((f) => ({ ...f, subCategory: name, childCategory: "" }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((f) => {
      const updated = { ...f, [name]: value };
      if (name === "price" || name === "offerPrice") {
        const price = parseFloat(name === "price" ? value : f.price);
        const offer = parseFloat(name === "offerPrice" ? value : f.offerPrice);
        if (price > 0 && offer > 0 && offer < price) {
          updated.discount = Math.round(((price - offer) / price) * 100);
        }
      }
      return updated;
    });
  };

  const handleSaveEdit = () => {
    if (!editForm.name || !editForm.mainCategory || !editForm.price) {
      toast.error("Please fill required fields.");
      return;
    }
    updateProduct(editing, {
      ...editForm,
      price: parseFloat(editForm.price),
      offerPrice: parseFloat(editForm.offerPrice) || parseFloat(editForm.price),
      discount: parseInt(editForm.discount) || 0,
      stock: parseInt(editForm.stock) || 0,
    });
    setEditing(null);
    loadProducts();
    toast.success("Product updated.");
  };

  const statusBadge = (status) => (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
      status === "Active" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
    }`}>
      {status}
    </span>
  );

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Product List</h1>
        <p className="text-sm text-muted-foreground mt-1">{products.length} products in your store</p>
      </div>

      <DataTable
        columns={[
          {
            key: "imageUrl", label: "Image",
            render: (r) => r.imageUrl ? (
              <img src={r.imageUrl} alt={r.name} className="w-10 h-10 rounded-md object-cover border border-border" />
            ) : (
              <div className="w-10 h-10 rounded-md bg-secondary flex items-center justify-center text-[10px] text-muted-foreground">N/A</div>
            ),
          },
          { key: "name", label: "Product Name" },
          {
            key: "category", label: "Category",
            render: (r) => [r.mainCategory, r.subCategory, r.childCategory].filter(Boolean).join(" › "),
          },
          { key: "price", label: "Price", render: (r) => `₹${r.price?.toLocaleString()}` },
          { key: "offerPrice", label: "Offer", render: (r) => `₹${r.offerPrice?.toLocaleString()}` },
          { key: "discount", label: "Disc %", render: (r) => r.discount ? `${r.discount}%` : "—" },
          { key: "size", label: "Size", render: (r) => r.size || "—" },
          { key: "fabric", label: "Fabric", render: (r) => r.fabric || "—" },
          { key: "stock", label: "Stock" },
          { key: "status", label: "Status", render: (r) => statusBadge(r.status) },
          {
            key: "actions", label: "Actions",
            render: (r) => (
              <div className="flex items-center gap-1">
                <button onClick={() => handleEdit(r)} className="w-7 h-7 rounded-md flex items-center justify-center text-primary hover:bg-primary/10 transition">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(r.id)} className="w-7 h-7 rounded-md flex items-center justify-center text-destructive hover:bg-destructive/10 transition">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ),
          },
        ]}
        data={products}
        searchPlaceholder="Search products..."
        itemLabel="products"
      />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-heading font-semibold text-lg">Edit Product</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Product Name *</label>
                <input name="name" value={editForm.name || ""} onChange={handleEditChange} className={inputClass} required />
              </div>

              <div>
                <label className={labelClass}>Main Category *</label>
                <select value={editForm.mainCategory || ""} onChange={(e) => handleMainChange(e.target.value)} className={inputClass} required>
                  <option value="">Select main category</option>
                  {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className={labelClass}>Sub Category</label>
                <select value={editForm.subCategory || ""} onChange={(e) => handleSubChange(e.target.value)} className={inputClass} disabled={!editForm.mainCategory}>
                  <option value="">Select sub category</option>
                  {subCategories.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <label className={labelClass}>Child Category</label>
                <select name="childCategory" value={editForm.childCategory || ""} onChange={handleEditChange} className={inputClass} disabled={!editForm.subCategory}>
                  <option value="">Select child category</option>
                  {childCategories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className={labelClass}>Price (₹) *</label>
                <input name="price" type="number" value={editForm.price || ""} onChange={handleEditChange} className={inputClass} required />
              </div>

              <div>
                <label className={labelClass}>Offer Price (₹)</label>
                <input name="offerPrice" type="number" value={editForm.offerPrice || ""} onChange={handleEditChange} className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Discount %</label>
                <input name="discount" type="number" value={editForm.discount || ""} onChange={handleEditChange} className={inputClass} readOnly />
              </div>

              <div>
                <label className={labelClass}>Size</label>
                <input name="size" value={editForm.size || ""} onChange={handleEditChange} className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Fabric</label>
                <input name="fabric" value={editForm.fabric || ""} onChange={handleEditChange} className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Occasion</label>
                <input name="occasion" value={editForm.occasion || ""} onChange={handleEditChange} className={inputClass} />
              </div>

              <div>
                <label className={labelClass}>Stock</label>
                <input name="stock" type="number" value={editForm.stock || ""} onChange={handleEditChange} className={inputClass} />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Product Image URL</label>
                <input name="imageUrl" value={editForm.imageUrl || ""} onChange={handleEditChange} className={inputClass} />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea name="description" value={editForm.description || ""} onChange={handleEditChange} rows={3} className={`${inputClass} h-auto py-2`} />
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select name="status" value={editForm.status || "Active"} onChange={handleEditChange} className={inputClass}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSaveEdit} className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium">Save</button>
              <button onClick={() => setEditing(null)} className="h-10 px-5 rounded-lg bg-secondary text-sm font-medium">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
