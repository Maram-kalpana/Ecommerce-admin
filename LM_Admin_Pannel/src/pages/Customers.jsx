import { useEffect, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { getCustomers } from "@/utils/localStorage";

export default function Customers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    setCustomers(getCustomers());
  }, []);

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
          { key: "phone", label: "Phone" },
          { key: "orders", label: "Orders" },
          { key: "totalSpent", label: "Total Spent", render: (r) => `₹${r.totalSpent?.toLocaleString()}` },
        ]}
        data={customers}
        searchPlaceholder="Search by name or email..."
        searchKeys={["name", "email", "phone"]}
        itemLabel="customers"
      />
    </div>
  );
}
