import { Package, FolderTree, ShoppingCart, Users, Image, Loader2, AlertCircle } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "@/services/dashboardService";
import { getProducts } from "@/services/productService";
import { getOrders } from "@/services/orderService";

const statusColors = {
  delivered: "bg-green-100 text-green-700",
  shipped: "bg-blue-100 text-blue-700",
  processing: "bg-orange-100 text-orange-700",
  pending: "bg-yellow-100 text-yellow-700",
};

function formatStatus(status) {
  if (!status) return "";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export default function Dashboard() {
  const { data: statsData, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
    refetchInterval: 30000,
  });

  const { data: ordersData } = useQuery({
    queryKey: ["orders", "recent"],
    queryFn: () => getOrders({ limit: 5, page: 1 }),
    refetchInterval: 30000,
  });

  const { data: productsData } = useQuery({
    queryKey: ["products", "all"],
    queryFn: () => getProducts({ limit: 100 }),
    refetchInterval: 30000,
  });

  const statistics = statsData?.statistics;
  const recentOrders = statsData?.recentOrders || ordersData?.data?.slice?.(0, 5) || [];
  const allProducts = productsData?.data || [];
  const topSelling = statsData?.topProducts || [];
  const lowStockProducts = allProducts.filter((p) => (p.stock || p.quantity || 0) <= 10).slice(0, 5);

  if (statsLoading) {
    return (
      <div className="p-6 max-w-[1600px] mx-auto flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground mt-3">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (statsError) {
    return (
      <div className="p-6 max-w-[1600px] mx-auto flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-destructive mx-auto" />
          <p className="text-sm text-destructive mt-3">Failed to load dashboard data</p>
          <p className="text-xs text-muted-foreground mt-1">{statsError.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, Admin. Manage your fashion store here.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard title="Total Products" value={statistics?.totalProducts ?? 0} icon={<Package className="w-5 h-5 text-primary" />} delay={0} />
        <StatCard title="Total Categories" value={statistics?.totalCategories ?? 0} icon={<FolderTree className="w-5 h-5 text-primary" />} delay={0.05} />
        <StatCard title="Total Orders" value={statistics?.totalOrders ?? 0} icon={<ShoppingCart className="w-5 h-5 text-primary" />} delay={0.1} />
        <StatCard title="Total Customers" value={statistics?.totalCustomers ?? 0} icon={<Users className="w-5 h-5 text-primary" />} delay={0.15} />
        <StatCard title="Total Banners" value={0} icon={<Image className="w-5 h-5 text-primary" />} delay={0.25} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Recent Orders</h3>
          <DataTable
            columns={[
              { key: "order_number", label: "Order ID" },
              { key: "customer_name", label: "Customer", render: (r) => r.customer_name || r.customer?.name || "—" },
              { key: "total_amount", label: "Amount", render: (r) => `₹${(r.total_amount || r.amount || 0).toLocaleString()}` },
              {
                key: "order_status",
                label: "Status",
                render: (r) => {
                  const status = (r.order_status || r.status || "").toLowerCase();
                  return (
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[status] || "bg-secondary"}`}>
                      {formatStatus(r.order_status || r.status)}
                    </span>
                  );
                },
              },
            ]}
            data={recentOrders}
            emptyMessage="No orders yet."
            paginate={false}
            searchable={false}
            embedded
          />
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Top Selling Products</h3>
          <DataTable
            columns={[
              {
                key: "image",
                label: "Image",
                render: (r) => (
                  <img src={r.thumbnail || r.imageUrl} alt={r.name} className="w-10 h-10 rounded-lg object-cover" />
                ),
              },
              { key: "name", label: "Product" },
              { key: "sales", label: "Sales", render: (r) => r.total_sales ?? r.total_qty ?? r.sales ?? r.sold ?? 0 },
              { key: "offerPrice", label: "Price", render: (r) => `₹${(r.offer_price || r.price || r.offerPrice || 0).toLocaleString()}` },
            ]}
            data={topSelling.length > 0 ? topSelling : allProducts.slice(0, 5)}
            emptyMessage="No products yet."
            paginate={false}
            searchable={false}
            embedded
          />
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-6">
        <h3 className="font-heading font-semibold text-foreground mb-4">Low Stock Products</h3>
        <DataTable
          columns={[
            { key: "name", label: "Product" },
            { key: "category", label: "Category", render: (r) => r.category_name || r.childCategory || "—" },
            {
              key: "stock",
              label: "Stock",
              render: (r) => (
                <Badge variant={(r.stock || r.quantity || 0) <= 5 ? "destructive" : "secondary"} className={(r.stock || r.quantity || 0) <= 5 ? "" : "bg-orange-100 text-orange-700 hover:bg-orange-100"}>
                  {r.stock ?? r.quantity ?? 0} left
                </Badge>
              ),
            },
          ]}
          data={lowStockProducts}
          emptyMessage="All products are well stocked."
          paginate={false}
          searchable={false}
          embedded
        />
      </div>
    </div>
  );
}
