import { useState, useEffect } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  getBanners,
  addBanner,
  updateBanner,
  deleteBanner,
} from "@/utils/localStorage";

const emptyForm = {
  title: "",
  imageUrl: "",
  offerText: "",
  status: "Active",
};

export default function Gallery() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const load = () => setBanners(getBanners());

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      return toast.error("Enter banner title.");
    }

    if (editing) {
      updateBanner(editing, form);
      setEditing(null);
      toast.success("Banner updated.");
    } else {
      addBanner(form);
      toast.success("Banner added.");
    }

    setForm(emptyForm);
    setOpenModal(false);
    load();
  };

  const handleAddClick = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpenModal(true);
  };

  const handleEdit = (banner) => {
    setEditing(banner.id);
    setForm({
      title: banner.title || "",
      imageUrl: banner.imageUrl || "",
      offerText: banner.offerText || "",
      status: banner.status || "Active",
    });
    setOpenModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this banner?")) {
      deleteBanner(id);
      load();
      toast.success("Banner deleted.");
    }
  };

  const closeModal = () => {
    setOpenModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const inputClass =
    "h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <div className="p-6 max-w-[1100px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Gallery / Banners
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage homepage banners and promotional images
          </p>
        </div>

        <button
          onClick={handleAddClick}
          className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Banner
        </button>
      </div>

      {/* Banner Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.length > 0 ? (
          banners.map((banner) => (
            <div
              key={banner.id}
              className="bg-card rounded-xl border border-border overflow-hidden group"
            >
              {banner.imageUrl && (
                <div className="h-40 overflow-hidden">
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {banner.title}
                    </h3>
                    <p className="text-sm text-primary mt-1">
                      {banner.offerText}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      banner.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {banner.status}
                  </span>
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleEdit(banner)}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(banner.id)}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-destructive bg-destructive/10 hover:bg-destructive/20 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="md:col-span-2 bg-card border border-border rounded-xl p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No banners added yet.
            </p>
          </div>
        )}
      </div>

      {/* Modal Popup */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-[650px] bg-card rounded-2xl border border-border shadow-xl">
            
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">
                {editing ? "Update Banner" : "Add Banner"}
              </h2>

              <button
                onClick={closeModal}
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-secondary/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            
            <form
              onSubmit={handleSubmit}
              className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div>
                <label className="text-sm font-medium block mb-1">
                  Banner Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                  placeholder="Enter banner title"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium block mb-1">
                  Banner Image URL
                </label>
                <input
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({ ...form, imageUrl: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                  placeholder="https://..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-sm font-medium block mb-1">
                  Offer Text
                </label>
                <input
                  value={form.offerText}
                  onChange={(e) =>
                    setForm({ ...form, offerText: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                  placeholder="Up to 40% OFF on Sarees"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-10 px-4 rounded-lg bg-secondary text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {editing ? "Update Banner" : "Add Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Side Popup */}
        {/* {openModal && (
          <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm">
            <div className="absolute top-0 right-0 h-full w-full max-w-[520px] bg-card border-l border-border shadow-2xl">
              
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground">
                  {editing ? "Update Banner" : "Add Banner"}
                </h2>

                <button
                  onClick={closeModal}
                  className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-secondary/80"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-1">
                    Banner Title *
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className={`w-full ${inputClass}`}
                    placeholder="Enter banner title"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className={`w-full ${inputClass}`}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium block mb-1">
                    Banner Image URL
                  </label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className={`w-full ${inputClass}`}
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-1">Offer Text</label>
                  <input
                    value={form.offerText}
                    onChange={(e) => setForm({ ...form, offerText: e.target.value })}
                    className={`w-full ${inputClass}`}
                    placeholder="Up to 40% OFF on Sarees"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-10 px-4 rounded-lg bg-secondary text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    {editing ? "Update Banner" : "Add Banner"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )} */}
    </div>
  );
}


// import { useState, useEffect } from "react";
// import { Pencil, Trash2, Plus } from "lucide-react";
// import { toast } from "sonner";
// import { getBanners, addBanner, updateBanner, deleteBanner } from "@/utils/localStorage";

// const emptyForm = { title: "", imageUrl: "", offerText: "", status: "Active" };

// export default function Gallery() {
//   const [banners, setBanners] = useState([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editing, setEditing] = useState(null);

//   const load = () => setBanners(getBanners());

//   useEffect(() => { load(); }, []);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!form.title) return toast.error("Enter banner title.");
//     if (editing) {
//       updateBanner(editing, form);
//       setEditing(null);
//       toast.success("Banner updated.");
//     } else {
//       addBanner(form);
//       toast.success("Banner added.");
//     }
//     setForm(emptyForm);
//     load();
//   };

//   const handleEdit = (banner) => {
//     setEditing(banner.id);
//     setForm({ title: banner.title, imageUrl: banner.imageUrl, offerText: banner.offerText, status: banner.status });
//   };

//   const handleDelete = (id) => {
//     if (window.confirm("Delete this banner?")) {
//       deleteBanner(id);
//       load();
//       toast.success("Banner deleted.");
//     }
//   };

//   const inputClass = "h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

//   return (
//     <div className="p-6 max-w-[1100px] mx-auto space-y-6">
//       <div>
//         <h1 className="text-2xl font-heading font-bold text-foreground">Gallery / Banners</h1>
//         <p className="text-sm text-muted-foreground mt-1">Manage homepage banners and promotional images</p>
//       </div>

//       <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
//         <div>
//           <label className="text-sm font-medium block mb-1">Banner Title *</label>
//           <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={`w-full ${inputClass}`} />
//         </div>
//         <div>
//           <label className="text-sm font-medium block mb-1">Status</label>
//           <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={`w-full ${inputClass}`}>
//             <option value="Active">Active</option>
//             <option value="Inactive">Inactive</option>
//           </select>
//         </div>
//         <div className="sm:col-span-2">
//           <label className="text-sm font-medium block mb-1">Banner Image URL</label>
//           <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className={`w-full ${inputClass}`} placeholder="https://..." />
//         </div>
//         <div className="sm:col-span-2">
//           <label className="text-sm font-medium block mb-1">Offer Text</label>
//           <input value={form.offerText} onChange={(e) => setForm({ ...form, offerText: e.target.value })} className={`w-full ${inputClass}`} placeholder="Up to 40% OFF on Sarees" />
//         </div>
//         <div className="sm:col-span-2 flex gap-2">
//           <button type="submit" className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
//             <Plus className="w-4 h-4" /> {editing ? "Update Banner" : "Add Banner"}
//           </button>
//           {editing && (
//             <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); }} className="h-10 px-4 rounded-lg bg-secondary text-sm">Cancel</button>
//           )}
//         </div>
//       </form>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         {banners.map((banner) => (
//           <div key={banner.id} className="bg-card rounded-xl border border-border overflow-hidden group">
//             {banner.imageUrl && (
//               <div className="h-40 overflow-hidden">
//                 <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
//               </div>
//             )}
//             <div className="p-4">
//               <div className="flex items-start justify-between">
//                 <div>
//                   <h3 className="font-semibold text-foreground">{banner.title}</h3>
//                   <p className="text-sm text-primary mt-1">{banner.offerText}</p>
//                 </div>
//                 <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                   banner.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
//                 }`}>{banner.status}</span>
//               </div>
//               <div className="flex gap-2 mt-3">
//                 <button onClick={() => handleEdit(banner)} className="h-8 px-3 rounded-lg text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 flex items-center gap-1">
//                   <Pencil className="w-3.5 h-3.5" /> Edit
//                 </button>
//                 <button onClick={() => handleDelete(banner.id)} className="h-8 px-3 rounded-lg text-xs font-medium text-destructive bg-destructive/10 hover:bg-destructive/20 flex items-center gap-1">
//                   <Trash2 className="w-3.5 h-3.5" /> Delete
//                 </button>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
