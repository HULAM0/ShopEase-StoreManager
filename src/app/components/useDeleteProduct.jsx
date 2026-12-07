"use client";

import { useState } from "react";
import ConfirmModal from "./ConfirmModal";
import { useToast } from "./Toast";
import { removeProduct } from "../lib/products";

// Shared delete flow: confirm dialog -> DELETE request -> notification.
function useDeleteProduct(onDeleted) {
    const toast = useToast();
    const [target, setTarget] = useState(null);
    const [busy, setBusy] = useState(false);

    async function confirmDelete() {
        setBusy(true);
        try {
            await removeProduct(target.id);
            toast.success(`"${target.title}" was deleted`);
            onDeleted(target.id);
            setTarget(null);
        } catch {
            toast.error("Could not delete the product. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    const modal = (
        <ConfirmModal
            open={!!target}
            title="Delete this product?"
            message={target ? `"${target.title}" will be removed from the product list. This cannot be undone.` : ""}
            busy={busy}
            onConfirm={confirmDelete}
            onCancel={() => setTarget(null)}
        />
    );

    return { requestDelete: setTarget, modal };
}

export default useDeleteProduct;
