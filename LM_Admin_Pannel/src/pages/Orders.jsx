import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { getOrders } from "@/utils/localStorage";

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setOrders(getOrders());
  }, []);

  const statusBadge = (status) => {
    const colors = {
      Delivered: "bg-green-100 text-green-700",
      Shipped: "bg-blue-100 text-blue-700",
      Processing: "bg-yellow-100 text-yellow-700",
      Pending: "bg-orange-100 text-orange-700",
      Cancelled: "bg-red-100 text-red-700",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || "bg-secondary"}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage customer orders for LM Shopping Mall</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {["Pending", "Processing", "Shipped", "Delivered"].map((status) => {
          const count = orders.filter((o) => o.status === status).length;
          return (
            <div key={status} className="bg-card rounded-xl border border-border p-4 text-center">
              <p className="text-2xl font-heading font-bold text-primary">{count}</p>
              <p className="text-xs text-muted-foreground mt-1">{status}</p>
            </div>
          );
        })}
      </div>

      <DataTable
        columns={[
          { key: "orderId", label: "Order ID" },
          { key: "customer", label: "Customer" },
          { key: "product", label: "Product" },
          { key: "amount", label: "Amount", render: (r) => `₹${r.amount?.toLocaleString()}` },
          { key: "date", label: "Date" },
          { key: "status", label: "Status", render: (r) => statusBadge(r.status) },
        ]}
        data={orders}
        searchPlaceholder="Search orders..."
        itemLabel="orders"
      />
    </div>
  );
}
