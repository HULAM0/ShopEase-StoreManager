"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import useDeleteProduct from "./useDeleteProduct";
import { fetchAllProducts, fetchCategories, finalPrice, prettyCategory } from "../lib/products";

const PAGE_SIZE = 12;

function pageNumbers(current, total) {
    const wanted = new Set([0, total - 1, current - 1, current, current + 1]);
    const sorted = [...wanted].filter((p) => p >= 0 && p < total).sort((a, b) => a - b);
    const out = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
        out.push(p);
    });
    return out;
}

function ProductList() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [sort, setSort] = useState("");
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const topRef = useRef(null);

    const load = useCallback(() => {
        setLoading(true);
        setError("");
        Promise.all([fetchAllProducts(), fetchCategories()])
            .then(([list, cats]) => {
                setProducts(list);
                setCategories(cats.length ? cats : [...new Set(list.map((p) => p.category))].sort());
            })
            .catch(() => setError("We couldn't load the products. Check your internet connection and try again."))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const { requestDelete, modal } = useDeleteProduct((id) =>
        setProducts((list) => list.filter((p) => p.id !== id))
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const list = products.filter(
            (p) => p.title.toLowerCase().includes(q) && (category === "" || p.category === category)
        );
        if (sort === "low") list.sort((a, b) => finalPrice(a) - finalPrice(b));
        if (sort === "high") list.sort((a, b) => finalPrice(b) - finalPrice(a));
        if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
        return list;
    }, [products, search, category, sort]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages - 1);
    const current = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
    const filtersActive = search !== "" || category !== "" || sort !== "";

    function goTo(p) {
        setPage(p);
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function resetFilters() {
        setSearch("");
        setCategory("");
        setSort("");
        setPage(0);
    }

    return (
        <div className="container">
            <div className="page-head" ref={topRef}>
                <div>
                    <h1>All Products</h1>
                    {!loading && !error && (
                        <p className="muted">
                            {filtered.length} product{filtered.length === 1 ? "" : "s"}
                            {filtersActive ? " match your filters" : " available"}
                        </p>
                    )}
                </div>
                <Link href="/add" className="btn btn-primary">
                    + Add Product
                </Link>
            </div>

            <div className="filters">
                <input
                    type="search"
                    placeholder="Search products by name..."
                    aria-label="Search products"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(0);
                    }}
                />

                <select
                    aria-label="Filter by category"
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        setPage(0);
                    }}
                >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                        <option key={c} value={c}>
                            {prettyCategory(c)}
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Sort products"
                    value={sort}
                    onChange={(e) => {
                        setSort(e.target.value);
                        setPage(0);
                    }}
                >
                    <option value="">Sort Products</option>
                    <option value="low">Price: Low to High</option>
                    <option value="high">Price: High to Low</option>
                    <option value="rating">Rating: Highest First</option>
                </select>

                <button className="btn btn-dark" onClick={resetFilters} disabled={!filtersActive}>
                    Reset Filters
                </button>
            </div>

            {loading && (
                <div className="state">
                    <div className="spinner" />
                    <p>Loading products...</p>
                </div>
            )}

            {!loading && error && (
                <div className="state error-state">
                    <h2>Something went wrong</h2>
                    <p>{error}</p>
                    <button className="btn btn-primary" onClick={load}>
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && current.length === 0 && (
                <div className="state">
                    <h2>No products found</h2>
                    <p>Try a different search or category.</p>
                    <button className="btn btn-primary" onClick={resetFilters}>
                        Reset Filters
                    </button>
                </div>
            )}

            {!loading && !error && current.length > 0 && (
                <>
                    <div className="product-grid">
                        {current.map((product) => (
                            <ProductCard key={product.id} product={product} onDelete={requestDelete} />
                        ))}
                    </div>

                    <nav className="pagination" aria-label="Pagination">
                        <button className="btn btn-dark" disabled={safePage === 0} onClick={() => goTo(safePage - 1)}>
                            Previous
                        </button>

                        <div className="page-numbers">
                            {pageNumbers(safePage, totalPages).map((p) =>
                                typeof p === "string" ? (
                                    <span key={p} className="dots">
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={p}
                                        className={`page-num ${p === safePage ? "current" : ""}`}
                                        aria-current={p === safePage ? "page" : undefined}
                                        onClick={() => goTo(p)}
                                    >
                                        {p + 1}
                                    </button>
                                )
                            )}
                        </div>

                        <button
                            className="btn btn-dark"
                            disabled={safePage >= totalPages - 1}
                            onClick={() => goTo(safePage + 1)}
                        >
                            Next
                        </button>
                    </nav>
                </>
            )}

            {modal}
        </div>
    );
}

export default ProductList;
