import { Link } from "react-router-dom";
import { formatPrice, Product } from "../types";

export const ProductCard = ({ product }: { product: Product }) => {
  const outOfStock = product.stock === 0;

  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative h-48 bg-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            img.src =
              "data:image/svg+xml;base64," +
              btoa(
                `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='#e2e8f0'/><text x='50%' y='50%' fill='#94a3b8' font-family='sans-serif' font-size='18' text-anchor='middle' dominant-baseline='middle'>No image</text></svg>`
              );
          }}
        />
        {outOfStock && (
          <span className="absolute top-2 right-2 rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white shadow">
            Out of stock
          </span>
        )}
        <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-1 text-xs font-medium text-slate-700 shadow">
          {product.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
          {product.name}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-slate-900">
            {formatPrice(product.price)}
          </span>
          <span
            className={`text-xs font-medium ${
              product.stock > 0 && product.stock <= 5
                ? "text-amber-600"
                : product.stock > 0
                ? "text-green-600"
                : "text-red-500"
            }`}
          >
            {product.stock > 0
              ? product.stock <= 5
                ? `Only ${product.stock} left`
                : "In stock"
              : "Sold out"}
          </span>
        </div>
      </div>
    </Link>
  );
};