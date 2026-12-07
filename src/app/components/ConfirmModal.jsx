"use client";

import { useEffect, useRef } from "react";

function ConfirmModal({ open, title, message, confirmLabel = "Delete", busy, onConfirm, onCancel }) {
    const cancelRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        cancelRef.current?.focus();
        function onKey(e) {
            if (e.key === "Escape" && !busy) onCancel();
        }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, busy, onCancel]);

    if (!open) return null;

    return (
        <div className="modal-backdrop" onClick={() => !busy && onCancel()}>
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="modal-icon">!</div>
                <h2 id="modal-title">{title}</h2>
                <p>{message}</p>
                <div className="modal-actions">
                    <button ref={cancelRef} className="btn btn-light" onClick={onCancel} disabled={busy}>
                        Cancel
                    </button>
                    <button className="btn btn-danger" onClick={onConfirm} disabled={busy}>
                        {busy ? "Deleting..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;
