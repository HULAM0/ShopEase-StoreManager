"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "All Products" },
    { href: "/add", label: "Add Product" },
];

function Logo() {
    return (
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <rect width="34" height="34" rx="10" fill="#6366f1" />
            <path
                d="M10 13h14l-1.3 10.2a2 2 0 0 1-2 1.8h-7.4a2 2 0 0 1-2-1.8L10 13Z"
                fill="#fff"
            />
            <path
                d="M13.5 13v-1.5a3.5 3.5 0 0 1 7 0V13"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    );
}

function Navbar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    function isActive(href) {
        return href === "/" ? pathname === "/" : pathname.startsWith(href);
    }

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link href="/" className="brand" onClick={() => setOpen(false)}>
                    <Logo />
                    <span>ShopEase</span>
                </Link>

                <button
                    className="nav-toggle"
                    aria-label="Toggle menu"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                >
                    <span />
                    <span />
                    <span />
                </button>

                <nav className={`nav-links ${open ? "open" : ""}`}>
                    {links.map((l) => (
                        <Link
                            key={l.href}
                            href={l.href}
                            className={isActive(l.href) ? "active" : ""}
                            onClick={() => setOpen(false)}
                        >
                            {l.label}
                        </Link>
                    ))}
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
