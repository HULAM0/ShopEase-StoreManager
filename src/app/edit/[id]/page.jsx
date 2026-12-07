"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ProductForm from "../../components/ProductForm";
import { useToast } from "../../components/Toast";
import { fetchProduct, saveProduct } from "../../lib/products";

function EditProduct() {
    const { id } = useParams();
    const router = useRouter();
    const toast = useToast();

    const [product, setProduct] = useState(null);
    const [status, setStatus] = useState("loading"); // loading | ready | notfound | error

    useEffect(() => {
        fetchProduct(id)
            .then((p) => {
                setProduct(p);
                setStatus("ready");
            })
            .catch((e) => setStatus(e.notFound ? "notfound" : "error"));
    }, [id]);

    async function handleSubmit(data) {
        await saveProduct(id, data);
        toast.success("Product updated successfully!");
        router.push("/products");
    }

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

    return (
        <ProductForm
            heading="Edit Product"
            subheading={`Update the details for "${product.title}".`}
            initial={product}
            submitLabel="Update Product"
            onSubmit={handleSubmit}
        />
    );
}

export default EditProduct;
