import Link from "next/link";
import { finalPrice, money, onImgError, PLACEHOLDER, prettyCategory } from "../lib/products";

function ProductCard({ product, onDelete }) {
    const discount = product.discountPercentage;

    return (
        <article className="product-card">
            <Link href={`/product/${product.id}`} className="card-image">
                <img src={product.thumbnail || PLACEHOLDER} alt={product.title} onError={onImgError} loading="lazy" />
                {discount > 0 && <span className="badge">-{Math.round(discount)}%</span>}
            </Link>

            <div className="card-body">
                <span className="chip">{prettyCategory(product.category)}</span>
                <h3>{product.title}</h3>

                <div className="price-row">
                    <strong>{money(finalPrice(product))}</strong>
                    {discount > 0 && <s>{money(product.price)}</s>}
                    {discount > 0 && <span className="off">{discount.toFixed(1)}% off</span>}
                </div>

                <div className="meta-row">
                    <span className="rating">★ {product.rating ? product.rating.toFixed(1) : "New"}</span>
                    <span className={product.stock > 0 ? "stock in" : "stock out"}>
                        {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                    </span>
                </div>

                <div className="card-buttons">
                    <Link href={`/product/${product.id}`} className="btn btn-primary-soft">
                        View Details
                    </Link>
                    <Link href={`/edit/${product.id}`} className="btn btn-green-soft">
                        Edit
                    </Link>
                    <button className="btn btn-red-soft" onClick={() => onDelete(product)}>
                        Delete
                    </button>
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
