import { Package, FolderTree, ShoppingCart, Users, Star, Image } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { DataTable } from "@/components/DataTable";
import { Badge } from "@/components/ui/badge";
import { getDashboardStats, getOrders, getReviews } from "@/utils/localStorage";
import { getProducts } from "@/utils/localStorage";

const statusColors = {
  Delivered: "bg-green-100 text-green-700",
  Shipped: "bg-blue-100 text-blue-700",
  Processing: "bg-orange-100 text-orange-700",
  Pending: "bg-yellow-100 text-yellow-700",
};

export default function Dashboard() {
  const stats = getDashboardStats();
  const orders = getOrders().slice(0, 5);
  const products = getProducts();
  const topSelling = [...products].sort((a, b) => (b.sales || b.sold || 0) - (a.sales || a.sold || 0)).slice(0, 5);
  const lowStock = products.filter((p) => p.stock <= 10).slice(0, 5);
  const reviews = getReviews().slice(0, 4);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, Admin. Manage your fashion store here.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard title="Total Products" value={stats.totalProducts} icon={<Package className="w-5 h-5 text-primary" />} delay={0} />
        <StatCard title="Total Categories" value={stats.totalCategories} icon={<FolderTree className="w-5 h-5 text-primary" />} delay={0.05} />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={<ShoppingCart className="w-5 h-5 text-primary" />} delay={0.1} />
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={<Users className="w-5 h-5 text-primary" />} delay={0.15} />
        {/* <StatCard title="Total Reviews" value={stats.totalReviews} icon={<Star className="w-5 h-5 text-primary" />} delay={0.2} /> */}
        <StatCard title="Total Banners" value={stats.totalBanners} icon={<Image className="w-5 h-5 text-primary" />} delay={0.25} />
      </div>

      {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> */}
        {/* <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Recent Orders</h3>
          <DataTable
            columns={[
              { key: "id", label: "Order ID" },
              { key: "customer", label: "Customer" },
              { key: "amount", label: "Amount", render: (r) => `₹${r.amount.toLocaleString()}` },
              {
                key: "status",
                label: "Status",
                render: (r) => (
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusColors[r.status] || "bg-secondary"}`}>
                    {r.status}
                  </span>
                ),
              },
            ]}
            data={orders}
            emptyMessage="No orders yet."
            paginate={false}
            searchable={false}
            embedded
          />
        </div> */}

        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Top Selling Products</h3>
          <DataTable
            columns={[
              {
                key: "image",
                label: "Image",
                render: (r) => (
                  <img src={r.imageUrl} alt={r.name} className="w-10 h-10 rounded-lg object-cover" />
                ),
              },
              { key: "name", label: "Product" },
              { key: "sales", label: "Sales", render: (r) => r.sales ?? r.sold ?? 0 },
              { key: "offerPrice", label: "Price", render: (r) => `₹${r.offerPrice.toLocaleString()}` },
            ]}
            data={topSelling}
            emptyMessage="No products yet."
            paginate={false}
            searchable={false}
            embedded
          />
        </div>

        {/* <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Low Stock Products</h3>
          <DataTable
            columns={[
              { key: "name", label: "Product" },
              { key: "childCategory", label: "Category" },
              {
                key: "stock",
                label: "Stock",
                render: (r) => (
                  <Badge variant={r.stock <= 5 ? "destructive" : "secondary"} className={r.stock <= 5 ? "" : "bg-orange-100 text-orange-700 hover:bg-orange-100"}>
                    {r.stock} left
                  </Badge>
                ),
              },
            ]}
            data={lowStock}
            emptyMessage="All products are well stocked."
            paginate={false}
            searchable={false}
            embedded
          />
        </div> */}

        {/* <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-semibold text-foreground mb-4">Recent Reviews</h3>
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No reviews yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="flex gap-3 p-3 rounded-lg hover:bg-secondary/50 transition">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "text-primary fill-primary" : "text-muted-foreground/30"}`} />
                    ))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{r.customer}</p>
                    <p className="text-xs text-muted-foreground">{r.product}</p>
                    <p className="text-sm text-foreground/80 mt-1 line-clamp-2">{r.comment}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div> */}
      {/* </div> */}
    </div>
  );
}
