import { useState, useEffect } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { DataTable } from "@/components/DataTable";
import {
  getCoupons,
  addCoupon,
  updateCoupon,
  deleteCoupon,
} from "@/utils/localStorage";

const emptyForm = {
  code: "",
  discount: "",
  startDate: "",
  endDate: "",
  status: "Active",
};

export default function Offers() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const load = () => setCoupons(getCoupons());

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.code || !form.discount) {
      return toast.error("Fill required fields.");
    }

    if (editing) {
      updateCoupon(editing, {
        ...form,
        discount: parseInt(form.discount),
      });
      setEditing(null);
      toast.success("Coupon updated.");
    } else {
      addCoupon({
        ...form,
        discount: parseInt(form.discount),
      });
      toast.success("Coupon added.");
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

  const handleEdit = (coupon) => {
    setEditing(coupon.id);
    setForm({
      code: coupon.code || "",
      discount: coupon.discount || "",
      startDate: coupon.startDate || "",
      endDate: coupon.endDate || "",
      status: coupon.status || "Active",
    });
    setOpenModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this coupon?")) {
      deleteCoupon(id);
      load();
      toast.success("Coupon deleted.");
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
    <div className="p-6 max-w-[1200px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Offers / Coupons
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create and manage discount coupons
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddClick}
          className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Coupon
        </button>
      </div>

      {/* Coupons Table */}
      <DataTable
        columns={[
          {
            key: "code",
            label: "Code",
            render: (r) => (
              <span className="font-mono font-semibold text-primary">
                {r.code}
              </span>
            ),
          },
          {
            key: "discount",
            label: "Discount",
            render: (r) => `${r.discount}%`,
          },
          { key: "startDate", label: "Start Date" },
          { key: "endDate", label: "End Date" },
          {
            key: "status",
            label: "Status",
            render: (r) => (
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  r.status === "Active"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {r.status}
              </span>
            ),
          },
          {
            key: "actions",
            label: "Actions",
            render: (r) => (
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(r)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-primary/10"
                >
                  <Pencil className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleDelete(r.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ),
          },
        ]}
        data={coupons}
        searchPlaceholder="Search coupons..."
        itemLabel="coupons"
      />

      {/* Middle Popup Form */}
      {openModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeModal}
          />

          <div className="relative w-full max-w-[500px] bg-card rounded-2xl border border-border shadow-2xl">
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <h2 className="text-xl font-semibold text-foreground">
                {editing ? "Update Coupon" : "Add Coupon"}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4"
              // className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <div>
                <label className="text-sm font-medium block mb-1">
                  Coupon Code *
                </label>
                <input
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  className={`w-full ${inputClass}`}
                  placeholder="LMFEST20"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">
                  Discount % *
                </label>
                <input
                  type="number"
                  value={form.discount}
                  onChange={(e) =>
                    setForm({ ...form, discount: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                  placeholder="20"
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
                  <option value="Expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  className={`w-full ${inputClass}`}
                />
              </div>

              {/* <div className="flex items-end gap-2"> */}
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {editing ? "Update" : "Add Coupon"}
                </button>

                {editing && (
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-10 px-4 rounded-lg bg-secondary text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// import { useState, useEffect } from "react";
// import { Pencil, Trash2, Plus } from "lucide-react";
// import { toast } from "sonner";
// import { DataTable } from "@/components/DataTable";
// import { getCoupons, addCoupon, updateCoupon, deleteCoupon } from "@/utils/localStorage";

// const emptyForm = { code: "", discount: "", startDate: "", endDate: "", status: "Active" };

// export default function Offers() {
//   const [coupons, setCoupons] = useState([]);
//   const [form, setForm] = useState(emptyForm);
//   const [editing, setEditing] = useState(null);

//   const load = () => setCoupons(getCoupons());

//   useEffect(() => { load(); }, []);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (!form.code || !form.discount) return toast.error("Fill required fields.");
//     if (editing) {
//       updateCoupon(editing, { ...form, discount: parseInt(form.discount) });
//       setEditing(null);
//       toast.success("Coupon updated.");
//     } else {
//       addCoupon({ ...form, discount: parseInt(form.discount) });
//       toast.success("Coupon added.");
//     }
//     setForm(emptyForm);
//     load();
//   };

//   const handleEdit = (coupon) => {
//     setEditing(coupon.id);
//     setForm({ code: coupon.code, discount: coupon.discount, startDate: coupon.startDate, endDate: coupon.endDate, status: coupon.status });
//   };

//   const handleDelete = (id) => {
//     if (window.confirm("Delete this coupon?")) {
//       deleteCoupon(id);
//       load();
//       toast.success("Coupon deleted.");
//     }
//   };

//   const inputClass = "h-10 px-3 rounded-lg bg-secondary border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

//   return (
//     <div className="p-6 max-w-[1000px] mx-auto space-y-6">
//       <div>
//         <h1 className="text-2xl font-heading font-bold text-foreground">Offers / Coupons</h1>
//         <p className="text-sm text-muted-foreground mt-1">Create and manage discount coupons</p>
//       </div>

//       <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//         <div>
//           <label className="text-sm font-medium block mb-1">Coupon Code *</label>
//           <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={`w-full ${inputClass}`} placeholder="LMFEST20" />
//         </div>
//         <div>
//           <label className="text-sm font-medium block mb-1">Discount % *</label>
//           <input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className={`w-full ${inputClass}`} placeholder="20" />
//         </div>
//         <div>
//           <label className="text-sm font-medium block mb-1">Status</label>
//           <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={`w-full ${inputClass}`}>
//             <option value="Active">Active</option>
//             <option value="Inactive">Inactive</option>
//             <option value="Expired">Expired</option>
//           </select>
//         </div>
//         <div>
//           <label className="text-sm font-medium block mb-1">Start Date</label>
//           <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={`w-full ${inputClass}`} />
//         </div>
//         <div>
//           <label className="text-sm font-medium block mb-1">End Date</label>
//           <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={`w-full ${inputClass}`} />
//         </div>
//         <div className="flex items-end gap-2">
//           <button type="submit" className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2">
//             <Plus className="w-4 h-4" /> {editing ? "Update" : "Add Coupon"}
//           </button>
//           {editing && (
//             <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); }} className="h-10 px-4 rounded-lg bg-secondary text-sm">Cancel</button>
//           )}
//         </div>
//       </form>

//       <DataTable
//         columns={[
//           { key: "code", label: "Code", render: (r) => <span className="font-mono font-semibold text-primary">{r.code}</span> },
//           { key: "discount", label: "Discount", render: (r) => `${r.discount}%` },
//           { key: "startDate", label: "Start Date" },
//           { key: "endDate", label: "End Date" },
//           { key: "status", label: "Status", render: (r) => (
//             <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
//               r.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
//             }`}>{r.status}</span>
//           )},
//           {
//             key: "actions", label: "Actions",
//             render: (r) => (
//               <div className="flex gap-2">
//                 <button onClick={() => handleEdit(r)} className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-primary/10"><Pencil className="w-4 h-4" /></button>
//                 <button onClick={() => handleDelete(r.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-destructive hover:bg-destructive/10"><Trash2 className="w-4 h-4" /></button>
//               </div>
//             ),
//           },
//         ]}
//         data={coupons}
//         searchPlaceholder="Search coupons..."
//         itemLabel="coupons"
//       />
//     </div>
//   );
// }
