import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2, AlertCircle } from "lucide-react";
import { DataTable } from "@/components/DataTable";
import { getProducts } from "@/services/productService";

const collectionFilters = {
  sarees: (p) => p.child_category_name?.toLowerCase() === "sarees",
  kurtas: (p) => p.child_category_name?.toLowerCase() === "kurtas",
  lehengas: (p) => p.child_category_name?.toLowerCase() === "lehengas",
  "men-wear": (p) => p.sub_category_name?.toLowerCase() === "men",
  "women-wear": (p) => p.sub_category_name?.toLowerCase() === "women",
  accessories: (p) => p.main_category_name?.toLowerCase() === "accessories",
};

const collectionTitles = {
  sarees: "Sarees Collection",
  kurtas: "Kurtas Collection",
  lehengas: "Lehengas Collection",
  "men-wear": "Men Wear Collection",
  "women-wear": "Women Wear Collection",
  accessories: "Accessories Collection",
};

export default function Collections() {
  const { slug } = useParams();

  const { data: allProducts = [], isLoading, error } = useQuery({
    queryKey: ["products", "all"],
    queryFn: () => getProducts({ limit: 1000 }).then((res) => res.data || []),
  });

  const filter = collectionFilters[slug];
  const products = filter ? allProducts.filter(filter) : allProducts;

  const statusBadge = (status) => (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
      status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
    }`}>
      {status}
    </span>
  );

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
        <span>Failed to load products. Please try again.</span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          {collectionTitles[slug] || "Collections"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{products.length} products in this collection</p>
      </div>

      <DataTable
        columns={[
          {
            key: "image_url", label: "Image",
            render: (r) => {
              const url = r.image_url || r.imageUrl || (r.images?.[0]?.url);
              return url ? (
                <img src={url} alt={r.name} className="w-12 h-12 rounded-lg object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center text-[10px] text-muted-foreground">N/A</div>
              );
            },
          },
          { key: "name", label: "Product" },
          { key: "child_category_name", label: "Type", render: (r) => r.child_category_name || r.childCategory || "—" },
          {
            key: "offer_price", label: "Price",
            render: (r) => `₹${(r.offer_price || r.offerPrice || r.price || 0)?.toLocaleString()}`,
          },
          { key: "stock", label: "Stock", render: (r) => r.stock ?? "—" },
          { key: "status", label: "Status", render: (r) => statusBadge(r.status) },
        ]}
        data={products}
        emptyMessage="No products in this collection."
        searchPlaceholder="Search products..."
        itemLabel="products"
      />
    </div>
  );
}
