"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useToast } from "./Toast";
import { fetchCategories, onImgError, prettyCategory } from "../lib/products";

const validators = {
    title: (v) => (v.trim().length < 3 ? "Title must be at least 3 characters." : ""),
    description: (v) => (v.trim().length < 10 ? "Description must be at least 10 characters." : ""),
    price: (v) => (v === "" || Number(v) <= 0 ? "Enter a price greater than 0." : ""),
    category: (v) => (!v ? "Please select a category." : ""),
    brand: () => "",
    stock: (v) =>
        v === "" || !Number.isInteger(Number(v)) || Number(v) < 0 ? "Enter a whole number, 0 or more." : "",
    discountPercentage: (v) =>
        v !== "" && (Number(v) < 0 || Number(v) > 100) ? "Discount must be between 0 and 100." : "",
    thumbnail: (v) => {
        if (!v.trim()) return "";
        try {
            const u = new URL(v.trim());
            return u.protocol === "http:" || u.protocol === "https:" ? "" : "Enter a valid image URL (http or https).";
        } catch {
            return "Enter a valid image URL (http or https).";
        }
    },
};

function toValues(p) {
    return {
        title: p?.title ?? "",
        description: p?.description ?? "",
        price: p?.price ?? "",
        category: p?.category ?? "",
        brand: p?.brand ?? "",
        stock: p?.stock ?? "",
        discountPercentage: p?.discountPercentage ?? "",
        thumbnail: p?.thumbnail ?? "",
    };
}

function Field({ label, name, error, children }) {
    return (
        <div className={`field ${error ? "has-error" : ""}`}>
            <label htmlFor={name}>{label}</label>
            {children}
            {error && (
                <p className="field-error" id={`${name}-error`}>
                    {error}
                </p>
            )}
        </div>
    );
}

function ProductForm({ heading, subheading, initial, submitLabel, onSubmit }) {
    const toast = useToast();
    const [values, setValues] = useState(() => toValues(initial));
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchCategories().then(setCategories);
    }, []);

    // make sure the product's current category is always selectable
    const options = values.category && !categories.includes(values.category)
        ? [values.category, ...categories]
        : categories;

    function change(e) {
        const { name, value } = e.target;
        setValues((v) => ({ ...v, [name]: value }));
        if (errors[name]) setErrors((er) => ({ ...er, [name]: validators[name](value) }));
    }

    function blur(e) {
        const { name, value } = e.target;
        setErrors((er) => ({ ...er, [name]: validators[name](value) }));
    }

    async function submit(e) {
        e.preventDefault();

        const found = {};
        Object.keys(validators).forEach((k) => {
            const msg = validators[k](String(values[k]));
            if (msg) found[k] = msg;
        });
        setErrors(found);

        const first = Object.keys(found)[0];
        if (first) {
            toast.error("Please fix the highlighted fields.");
            document.getElementById(first)?.focus();
            return;
        }

        setSaving(true);
        try {
            await onSubmit({
                title: values.title.trim(),
                description: values.description.trim(),
                price: Number(values.price),
                category: values.category,
                brand: values.brand.trim(),
                stock: Number(values.stock),
                discountPercentage: Number(values.discountPercentage) || 0,
                thumbnail: values.thumbnail.trim(),
            });
        } catch {
            toast.error("Something went wrong while saving. Please try again.");
            setSaving(false);
        }
    }

    const previewOk = values.thumbnail.trim() && !validators.thumbnail(values.thumbnail);

    return (
        <div className="container narrow">
            <div className="form-card">
                <h1>{heading}</h1>
                <p className="muted">{subheading}</p>

                <form onSubmit={submit} noValidate>
                    <Field label="Product Title" name="title" error={errors.title}>
                        <input id="title" name="title" type="text" value={values.title} onChange={change} onBlur={blur}
                            aria-invalid={!!errors.title} placeholder="e.g. Wireless Headphones" />
                    </Field>

                    <Field label="Description" name="description" error={errors.description}>
                        <textarea id="description" name="description" rows={4} value={values.description}
                            onChange={change} onBlur={blur} aria-invalid={!!errors.description}
                            placeholder="Describe the product..." />
                    </Field>

                    <div className="form-row">
                        <Field label="Price ($)" name="price" error={errors.price}>
                            <input id="price" name="price" type="number" step="0.01" min="0" value={values.price}
                                onChange={change} onBlur={blur} aria-invalid={!!errors.price} placeholder="0.00" />
                        </Field>

                        <Field label="Discount Percentage (%)" name="discountPercentage" error={errors.discountPercentage}>
                            <input id="discountPercentage" name="discountPercentage" type="number" step="0.01" min="0"
                                max="100" value={values.discountPercentage} onChange={change} onBlur={blur}
                                aria-invalid={!!errors.discountPercentage} placeholder="0" />
                        </Field>
                    </div>

                    <div className="form-row">
                        <Field label="Category" name="category" error={errors.category}>
                            <select id="category" name="category" value={values.category} onChange={change}
                                onBlur={blur} aria-invalid={!!errors.category}>
                                <option value="">Select a category</option>
                                {options.map((c) => (
                                    <option key={c} value={c}>
                                        {prettyCategory(c)}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Brand (optional)" name="brand" error={errors.brand}>
                            <input id="brand" name="brand" type="text" value={values.brand} onChange={change}
                                onBlur={blur} placeholder="e.g. Apple" />
                        </Field>
                    </div>

                    <Field label="Stock Quantity" name="stock" error={errors.stock}>
                        <input id="stock" name="stock" type="number" min="0" step="1" value={values.stock}
                            onChange={change} onBlur={blur} aria-invalid={!!errors.stock} placeholder="0" />
                    </Field>

                    <Field label="Product Image URL (optional)" name="thumbnail" error={errors.thumbnail}>
                        <input id="thumbnail" name="thumbnail" type="url" value={values.thumbnail} onChange={change}
                            onBlur={blur} aria-invalid={!!errors.thumbnail} placeholder="https://..." />
                    </Field>

                    {previewOk && (
                        <div className="image-preview">
                            <img src={values.thumbnail.trim()} alt="Preview" onError={onImgError} />
                        </div>
                    )}

                    <div className="form-actions">
                        <Link href="/products" className="btn btn-light">
                            Cancel
                        </Link>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? "Saving..." : submitLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProductForm;
