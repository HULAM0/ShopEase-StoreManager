import axios from "axios";

export const API = "https://dummyjson.com";
const KEY = "productChanges";
// DummyJSON never saves anything, so products you add get their own IDs
// starting here (real API products only go up to ~194).
const LOCAL_ID_START = 1000;

export const PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='#eef2ff'/><text x='50%' y='50%' fill='#6366f1' font-family='Arial' font-size='20' text-anchor='middle' dominant-baseline='middle'>No image</text></svg>"
    );

/* ---------- small helpers ---------- */

export function prettyCategory(slug = "") {
    return String(slug)
        .split("-")
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
        .join(" ");
}

export function money(n) {
    return "$" + Number(n || 0).toFixed(2);
}

export function finalPrice(p) {
    return p.price * (1 - (p.discountPercentage || 0) / 100);
}

export function stars(rating) {
    const full = Math.round(rating || 0);
    return "★".repeat(full) + "☆".repeat(5 - full);
}

export function onImgError(e) {
    if (e.currentTarget.src !== PLACEHOLDER) e.currentTarget.src = PLACEHOLDER;
}

/* ---------- saved changes (localStorage) ---------- */

function emptyChanges() {
    return { added: [], updated: {}, deleted: [] };
}

export function readChanges() {
    if (typeof window === "undefined") return emptyChanges();
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (!saved) return emptyChanges();
        return {
            // drop products added by the old version (they all shared id 195)
            added: (saved.added || []).filter((p) => p.id >= LOCAL_ID_START),
            updated: saved.updated || {},
            deleted: saved.deleted || [],
        };
    } catch {
        return emptyChanges();
    }
}

function writeChanges(changes) {
    try {
        localStorage.setItem(KEY, JSON.stringify(changes));
    } catch {
        /* storage full or blocked - the app still works for this visit */
    }
}

export function normalize(p) {
    return {
        ...p,
        price: Number(p.price) || 0,
        stock: Number(p.stock) || 0,
        discountPercentage: Number(p.discountPercentage) || 0,
        rating: Number(p.rating) || 0,
        reviews: p.reviews || [],
        images: p.images || [],
    };
}

function applyChanges(list, changes) {
    const kept = list
        .filter((p) => !changes.deleted.includes(p.id))
        .map((p) => (changes.updated[p.id] ? { ...p, ...changes.updated[p.id] } : p));
    return [...changes.added, ...kept].map(normalize);
}

/* ---------- API calls ---------- */

export async function fetchAllProducts() {
    const { data } = await axios.get(`${API}/products?limit=0`);
    return applyChanges(data.products, readChanges());
}

export async function fetchProduct(id) {
    const numId = Number(id);
    const changes = readChanges();

    const local = changes.added.find((p) => p.id === numId);
    if (local) return normalize(local);

    if (changes.deleted.includes(numId)) {
        const err = new Error("deleted");
        err.notFound = true;
        throw err;
    }

    try {
        const { data } = await axios.get(`${API}/products/${numId}`);
        return normalize({ ...data, ...(changes.updated[numId] || {}) });
    } catch (e) {
        if (e.response && e.response.status === 404) e.notFound = true;
        throw e;
    }
}

export async function fetchCategories() {
    try {
        const { data } = await axios.get(`${API}/products/categories`);
        return data.map((c) => (typeof c === "string" ? c : c.slug));
    } catch {
        return [];
    }
}

export async function createProduct(form) {
    // POST to the real endpoint (required by the assignment)...
    const { data } = await axios.post(`${API}/products/add`, form);

    // ...but the API doesn't save it, so keep our own copy with a unique id.
    const changes = readChanges();
    const nextId = Math.max(LOCAL_ID_START - 1, ...changes.added.map((p) => p.id)) + 1;

    const product = normalize({
        ...data,
        ...form,
        id: nextId,
        images: form.thumbnail ? [form.thumbnail] : [],
    });

    changes.added.unshift(product);
    writeChanges(changes);
    return product;
}

export async function saveProduct(id, form) {
    const numId = Number(id);
    const changes = readChanges();
    const index = changes.added.findIndex((p) => p.id === numId);

    if (index !== -1) {
        // Added by us: the API doesn't know it, so only update our copy.
        changes.added[index] = normalize({
            ...changes.added[index],
            ...form,
            images: form.thumbnail ? [form.thumbnail] : [],
        });
        writeChanges(changes);
        return changes.added[index];
    }

    await axios.patch(`${API}/products/${numId}`, form);
    changes.updated[numId] = { ...(changes.updated[numId] || {}), ...form };
    writeChanges(changes);
    return changes.updated[numId];
}

export async function removeProduct(id) {
    const numId = Number(id);
    const changes = readChanges();
    const index = changes.added.findIndex((p) => p.id === numId);

    if (index !== -1) {
        changes.added.splice(index, 1);
    } else {
        await axios.delete(`${API}/products/${numId}`);
        if (!changes.deleted.includes(numId)) changes.deleted.push(numId);
        delete changes.updated[numId];
    }
    writeChanges(changes);
}
