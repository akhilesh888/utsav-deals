import { useEffect, useState } from "react";
import bestSellersBanner from "../assets/bestSellersBanner.png";
import ProductCard from "../components/products/ProductCard.jsx";
import { getBestSellingProducts } from "../services/products/productService.js";
import "./BestSellers.css";
function BestSellers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBestSellers() {
      try {
        const data = await getBestSellingProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message || "Unable to load best-selling products.");
      } finally {
        setLoading(false);
      }
    }

    loadBestSellers();
  }, []);

  return (
    <main className="best-sellers-page">
      <div className="best-sellers-banner">
        <img src={bestSellersBanner} alt="Best Sellers - Customer favourites" />
      </div>

      <section className="best-sellers-products">
        <div className="best-sellers-heading">
          <div className="best-sellers-heading-content">
            <div className="best-sellers-title-row">
              <span className="best-sellers-icon">🏆</span>
              <h1>Best Selling Products</h1>
              <p>(Discover the products our customers love the most.)</p>
            </div>
          </div>
        </div>

        {loading ? (
          <p>Loading best-selling products...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : products.length === 0 ? (
          <p>No best-selling products available right now.</p>
        ) : (
          <div className="best-sellers-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                originalPrice={product.regularPrice}
                image={product.image}
                inStock={product.inStock}
                discount={product.discount}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default BestSellers;
