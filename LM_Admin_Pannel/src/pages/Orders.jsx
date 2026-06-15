import { useQuery } from "@tanstack/react-query";
import { Loader2, AlertCircle } from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { getOrders } from "@/services/orderService";

export default function Orders() {
  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders().then((res) => res.data || []),
  });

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

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1600px] mx-auto flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-[1600px] mx-auto flex items-center justify-center min-h-[300px] gap-2 text-destructive">
        <AlertCircle className="w-5 h-5" />
        <span>Failed to load orders. Please try again.</span>
      </div>
    );
  }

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
          { key: "order_number", label: "Order ID" },
          {
            key: "customer_name", label: "Customer",
            render: (r) => r.customer_name || r.customer?.name || "—",
          },
          {
            key: "items", label: "Product",
            render: (r) => {
              const items = typeof r.items === "string" ? JSON.parse(r.items) : r.items;
              return items?.[0]?.name || `Item(s)`;
            },
          },
          {
            key: "total_amount", label: "Amount",
            render: (r) => `₹${(r.total_amount || r.totalAmount || 0)?.toLocaleString()}`,
          },
          {
            key: "created_at", label: "Date",
            render: (r) => {
              const date = r.created_at || r.createdAt;
              return date ? new Date(date).toLocaleDateString() : "—";
            },
          },
          { key: "status", label: "Status", render: (r) => statusBadge(r.status) },
        ]}
        data={orders}
        searchPlaceholder="Search orders..."
        itemLabel="orders"
      />
    </div>
  );
}
