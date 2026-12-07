"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import useDeleteProduct from "./useDeleteProduct";
import { fetchAllProducts } from "../lib/products";

function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        fetchAllProducts()
            .then((list) => setProducts([...list].sort((a, b) => b.rating - a.rating).slice(0, 4)))
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, []);

    const { requestDelete, modal } = useDeleteProduct((id) =>
        setProducts((list) => list.filter((p) => p.id !== id))
    );

    return (
        <section className="container featured">
            <div className="page-head">
                <div>
                    <h2 className="section-title">Featured Products</h2>
                    <p className="muted">Our highest rated picks</p>
                </div>
                <Link href="/products" className="btn btn-light">
                    View all products →
                </Link>
            </div>

            {loading && (
                <div className="state">
                    <div className="spinner" />
                    <p>Loading featured products...</p>
                </div>
            )}

            {!loading && error && (
                <div className="state error-state">
                    <p>Featured products could not be loaded right now.</p>
                </div>
            )}

            {!loading && !error && (
                <div className="product-grid four">
                    {products.map((p) => (
                        <ProductCard key={p.id} product={p} onDelete={requestDelete} />
                    ))}
                </div>
            )}

            {modal}
        </section>
    );
}

export default FeaturedProducts;
