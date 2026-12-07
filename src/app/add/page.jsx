"use client";

import { useRouter } from "next/navigation";
import ProductForm from "../components/ProductForm";
import { useToast } from "../components/Toast";
import { createProduct } from "../lib/products";

function AddProduct() {
    const router = useRouter();
    const toast = useToast();

    async function handleSubmit(data) {
        await createProduct(data);
        toast.success("Product added successfully!");
        router.push("/products");
    }

    return (
        <ProductForm
            heading="Add New Product"
            subheading="Fill in the details below to add a product to the catalogue."
            submitLabel="Add Product"
            onSubmit={handleSubmit}
        />
    );
}

export default AddProduct;
