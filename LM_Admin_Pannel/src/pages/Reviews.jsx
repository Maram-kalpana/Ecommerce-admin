import { useState, useEffect } from "react";
import { Pencil, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/DataTable";
import { getReviews, addReview, updateReview, deleteReview } from "@/utils/localStorage";

const emptyForm = { customer: "", product: "", rating: 5, comment: "", status: "Published" };

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);

  const load = () => setReviews(getReviews());

  useEffect(() => { load(); }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customer || !form.product) return toast.error("Fill required fields.");
    if (editing) {
      updateReview(editing, { ...form, rating: parseInt(form.rating) });
      setEditing(null);
      toast.success("Review updated.");
    } else {
      addReview({ ...form, rating: parseInt(form.rating) });
      toast.success("Review added.");
    }
    setForm(emptyForm);
    load();
  };

  const handleEdit = (review) => {
    setEditing(review.id);
    setForm({ customer: review.customer, product: review.product, rating: review.rating, comment: review.comment, status: review.status });
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this review?")) {
      deleteReview(id);
      load();
      toast.success("Review deleted.");
    }
  };

  const inputClass = "h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="p-6 max-w-[1100px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Reviews</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage customer product reviews</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium block mb-1">Customer Name *</label>
          <input value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className={`w-full ${inputClass}`} />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Product *</label>
          <input value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className={`w-full ${inputClass}`} />
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Rating (1-5)</label>
          <select value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className={`w-full ${inputClass}`}>
            {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium block mb-1">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={`w-full ${inputClass}`}>
            <option value="Published">Published</option>
            <option value="Pending">Pending</option>
            <option value="Hidden">Hidden</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium block mb-1">Comment</label>
          <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} rows={2} className={`w-full ${inputClass} h-auto py-2`} />
        </div>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
            <Plus className="w-4 h-4" /> {editing ? "Update Review" : "Add Review"}
          </button>
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); }} className="h-10 px-4 rounded-lg bg-secondary text-sm">Cancel</button>
          )}
        </div>
      </form>

      <DataTable
        columns={[
          { key: "customer", label: "Customer" },
          { key: "product", label: "Product" },
          { key: "rating", label: "Rating", render: (r) => <span className="text-orange-500">{"★".repeat(r.rating)}</span> },
          { key: "comment", label: "Comment", render: (r) => <span className="line-clamp-2 max-w-xs">{r.comment}</span> },
          { key: "status", label: "Status", render: (r) => (
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
              r.status === "Published" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
            }`}>{r.status}</span>
          )},
          {
            key: "actions", label: "Actions",
            render: (r) => (
              <div className="flex gap-2">
                <button onClick={() => handleEdit(r)} className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-primary/10"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(r.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-destructive hover:bg-destructive/10"><Trash2 className="w-4 h-4" /></button>
              </div>
            ),
          },
        ]}
        data={reviews}
        searchPlaceholder="Search reviews..."
        itemLabel="reviews"
      />
    </div>
  );
}
