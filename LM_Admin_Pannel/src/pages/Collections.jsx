import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { DataTable } from "@/components/DataTable";
import { getProducts } from "@/utils/localStorage";

const collectionFilters = {
  sarees: (p) => p.childCategory?.toLowerCase() === "sarees",
  kurtas: (p) => p.childCategory?.toLowerCase() === "kurtas",
  lehengas: (p) => p.childCategory?.toLowerCase() === "lehengas",
  "men-wear": (p) => p.subCategory?.toLowerCase() === "men",
  "women-wear": (p) => p.subCategory?.toLowerCase() === "women",
  accessories: (p) => p.mainCategory?.toLowerCase() === "accessories",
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
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const all = getProducts();
    const filter = collectionFilters[slug];
    setProducts(filter ? all.filter(filter) : all);
  }, [slug]);

  const statusBadge = (status) => (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
      status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
    }`}>
      {status}
    </span>
  );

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
            key: "imageUrl", label: "Image",
            render: (r) => r.imageUrl ? (
              <img src={r.imageUrl} alt={r.name} className="w-12 h-12 rounded-lg object-cover" />
            ) : null,
          },
          { key: "name", label: "Product" },
          { key: "childCategory", label: "Type" },
          { key: "offerPrice", label: "Price", render: (r) => `₹${r.offerPrice?.toLocaleString()}` },
          { key: "stock", label: "Stock" },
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
