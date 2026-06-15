import { useQuery } from "@tanstack/react-query";
import { Loader2, AlertCircle } from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { getCustomers } from "@/services/customerService";

export default function Customers() {
  const { data: customers = [], isLoading, error } = useQuery({
    queryKey: ["customers"],
    queryFn: () => getCustomers().then((res) => res.data || []),
  });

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
        <span>Failed to load customers. Please try again.</span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Customers</h1>
        <p className="text-sm text-muted-foreground mt-1">{customers.length} registered customers</p>
      </div>

      <DataTable
        columns={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "phone", label: "Phone", render: (r) => r.phone || "—" },
          { key: "total_orders", label: "Orders", render: (r) => r.total_orders ?? r.totalOrders ?? 0 },
          {
            key: "total_spent", label: "Total Spent",
            render: (r) => `₹${(r.total_spent ?? r.totalSpent ?? 0)?.toLocaleString()}`,
          },
        ]}
        data={customers}
        searchPlaceholder="Search by name or email..."
        searchKeys={["name", "email", "phone"]}
        itemLabel="customers"
      />
    </div>
  );
}
