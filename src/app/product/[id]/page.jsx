"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import useDeleteProduct from "../../components/useDeleteProduct";
import {
    fetchProduct,
    finalPrice,
    money,
    onImgError,
    PLACEHOLDER,
    prettyCategory,
    stars,
} from "../../lib/products";

function formatDate(value) {
    const d = new Date(value);
    return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function ProductDetails() {
    const { id } = useParams();
    const router = useRouter();

    const [product, setProduct] = useState(null);
    const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
    const [activeImage, setActiveImage] = useState(0);

    useEffect(() => {
        fetchProduct(id)
            .then((p) => {
                setProduct(p);
                setActiveImage(0);
                setStatus("ready");
            })
            .catch((e) => setStatus(e.notFound ? "notfound" : "error"));
    }, [id]);

    const { requestDelete, modal } = useDeleteProduct(() => router.push("/products"));

    if (status === "loading") {
        return (
            <div className="container">
                <div className="state">
                    <div className="spinner" />
                    <p>Loading product...</p>
                </div>
            </div>
        );
    }

    if (status !== "ready") {
        return (
            <div className="container">
                <div className="state error-state">
                    <h2>{status === "notfound" ? "Product not found" : "Something went wrong"}</h2>
                    <p>
                        {status === "notfound"
                            ? "This product doesn't exist or was deleted."
                            : "We couldn't load this product. Please try again."}
                    </p>
                    <Link href="/products" className="btn btn-primary">
                        Back to Products
                    </Link>
                </div>
            </div>
        );
    }

    const gallery = [...new Set([product.thumbnail, ...product.images].filter(Boolean))];
    const images = gallery.length ? gallery : [PLACEHOLDER];
    const discount = product.discountPercentage;

    return (
        <div className="container">
            <Link href="/products" className="back-link">
                ← Back to Products
            </Link>

            <div className="details">
                <div className="gallery">
                    <div className="gallery-main">
                        <img src={images[activeImage]} alt={product.title} onError={onImgError} />
                    </div>
                    {images.length > 1 && (
                        <div className="thumbs">
                            {images.map((src, i) => (
                                <button
                                    key={src}
                                    className={i === activeImage ? "active" : ""}
                                    onClick={() => setActiveImage(i)}
                                    aria-label={`Show image ${i + 1}`}
                                >
                                    <img src={src} alt="" onError={onImgError} />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="info">
                    <span className="chip">{prettyCategory(product.category)}</span>
                    <h1>{product.title}</h1>

                    <div className="rating-line">
                        <span className="stars">{stars(product.rating)}</span>
                        <span>
                            {product.rating ? product.rating.toFixed(1) : "No rating"} ·{" "}
                            {product.reviews.length} review{product.reviews.length === 1 ? "" : "s"}
                        </span>
                    </div>

                    <div className="price-row big">
                        <strong>{money(finalPrice(product))}</strong>
                        {discount > 0 && <s>{money(product.price)}</s>}
                        {discount > 0 && <span className="off">{discount.toFixed(1)}% off</span>}
                    </div>

                    <p className="description">{product.description}</p>

                    <dl className="specs">
                        <div>
                            <dt>Brand</dt>
                            <dd>{product.brand || "Not available"}</dd>
                        </div>
                        <div>
                            <dt>Availability</dt>
                            <dd className={product.stock > 0 ? "stock in" : "stock out"}>
                                {product.stock > 0 ? `In stock (${product.stock} available)` : "Out of stock"}
                            </dd>
                        </div>
                        <div>
                            <dt>Shipping</dt>
                            <dd>{product.shippingInformation || "Not available"}</dd>
                        </div>
                        <div>
                            <dt>Warranty</dt>
                            <dd>{product.warrantyInformation || "Not available"}</dd>
                        </div>
                        {product.returnPolicy && (
                            <div>
                                <dt>Returns</dt>
                                <dd>{product.returnPolicy}</dd>
                            </div>
                        )}
                        {product.sku && (
                            <div>
                                <dt>SKU</dt>
                                <dd>{product.sku}</dd>
                            </div>
                        )}
                    </dl>

                    <div className="detail-buttons">
                        <Link href={`/edit/${product.id}`} className="btn btn-green-soft">
                            Edit Product
                        </Link>
                        <button className="btn btn-red-soft" onClick={() => requestDelete(product)}>
                            Delete Product
                        </button>
                    </div>
                </div>
            </div>

            <section className="reviews">
                <h2 className="section-title">Customer Reviews</h2>
                {product.reviews.length > 0 ? (
                    <div className="review-grid">
                        {product.reviews.map((r, i) => (
                            <article key={i} className="review">
                                <div className="review-head">
                                    <strong>{r.reviewerName || "Anonymous"}</strong>
                                    <span className="stars">{stars(r.rating)}</span>
                                </div>
                                <p>{r.comment}</p>
                                {r.date && <small>{formatDate(r.date)}</small>}
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="muted">No reviews available for this product yet.</p>
                )}
            </section>

            {modal}
        </div>
    );
}

export default ProductDetails;
