import { useState, useEffect } from "react";
import { toast } from "sonner";
import { addProduct, getCategories } from "@/utils/localStorage";

const emptyForm = {
  name: "", mainCategory: "", subCategory: "", childCategory: "",
  price: "", offerPrice: "", discount: "", size: "", fabric: "",
  occasion: "", stock: "", imageUrl: "", description: "", status: "Active",
};

export default function AddProduct() {
  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [childCategories, setChildCategories] = useState([]);

  useEffect(() => {
    setCategories(getCategories() || []);
  }, []);

  const handleMainChange = (name) => {
    const main = categories.find((c) => c.name === name);
    setSubCategories(main?.subCategories || []);
    setChildCategories([]);
    setForm((f) => ({ ...f, mainCategory: name, subCategory: "", childCategory: "" }));
  };

  const handleSubChange = (name) => {
    const main = categories.find((c) => c.name === form.mainCategory);
    const sub = main?.subCategories?.find((s) => s.name === name);
    setChildCategories(sub?.childCategories || []);
    setForm((f) => ({ ...f, subCategory: name, childCategory: "" }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.mainCategory || !form.price) {
      toast.error("Please fill required fields.");
      return;
    }
    addProduct({
      ...form,
      price: parseFloat(form.price),
      offerPrice: parseFloat(form.offerPrice) || parseFloat(form.price),
      discount: parseInt(form.discount) || 0,
      stock: parseInt(form.stock) || 0,
      sold: 0,
    });
    toast.success("Product added successfully!");
    setForm(emptyForm);
    setSubCategories([]);
    setChildCategories([]);
  };

  const inputClass = "w-full h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition";
  const labelClass = "text-sm font-medium text-foreground mb-1.5 block";

  return (
    <div className="p-6 max-w-[900px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Add Product</h1>
        <p className="text-sm text-muted-foreground mt-1">Add a new ethnic fashion product to your store</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelClass}>Product Name *</label>
            <input name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="e.g. Banarasi Silk Saree" required />
          </div>

          <div>
            <label className={labelClass}>Main Category *</label>
            <select name="mainCategory" value={form.mainCategory} onChange={(e) => handleMainChange(e.target.value)} className={inputClass} required>
              <option value="">Select main category</option>
              {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className={labelClass}>Sub Category</label>
            <select name="subCategory" value={form.subCategory} onChange={(e) => handleSubChange(e.target.value)} className={inputClass} disabled={!form.mainCategory}>
              <option value="">Select sub category</option>
              {subCategories.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>

          <div>
            <label className={labelClass}>Child Category</label>
            <select name="childCategory" value={form.childCategory} onChange={handleChange} className={inputClass} disabled={!form.subCategory}>
              <option value="">Select child category</option>
              {childCategories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className={labelClass}>Price (₹) *</label>
            <input name="price" type="number" value={form.price} onChange={handleChange} className={inputClass} placeholder="5999" required />
          </div>

          <div>
            <label className={labelClass}>Offer Price (₹)</label>
            <input name="offerPrice" type="number" value={form.offerPrice} onChange={handleChange} className={inputClass} placeholder="4999" />
          </div>

          <div>
            <label className={labelClass}>Discount %</label>
            <input name="discount" type="number" value={form.discount} onChange={handleChange} className={inputClass} placeholder="Auto-calculated" readOnly />
          </div>

          <div>
            <label className={labelClass}>Size</label>
            <input name="size" value={form.size} onChange={handleChange} className={inputClass} placeholder="Free Size / M / L" />
          </div>

          <div>
            <label className={labelClass}>Fabric</label>
            <input name="fabric" value={form.fabric} onChange={handleChange} className={inputClass} placeholder="Silk, Cotton, Georgette" />
          </div>

          <div>
            <label className={labelClass}>Occasion</label>
            <input name="occasion" value={form.occasion} onChange={handleChange} className={inputClass} placeholder="Wedding, Casual, Festive" />
          </div>

          <div>
            <label className={labelClass}>Stock</label>
            <input name="stock" type="number" value={form.stock} onChange={handleChange} className={inputClass} placeholder="25" />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Product Image URL</label>
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} className={inputClass} placeholder="https://..." />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={`${inputClass} h-auto py-2`} placeholder="Product description..." />
          </div>

          <div>
            <label className={labelClass}>Status</label>
            <select name="status" value={form.status} onChange={handleChange} className={inputClass}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <button type="submit" className="h-10 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition shadow-sm shadow-primary/20">
          Add Product
        </button>
      </form>
    </div>
  );
}
