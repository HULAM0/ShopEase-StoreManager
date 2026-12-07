import "./globals.css";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Logo from "./components/Logo";
import { ToastProvider } from "./components/Toast";

export const metadata = {
    title: "ShopEase - Product Management",
    description: "Browse, add, edit and delete products.",
};

function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <ToastProvider>
                    <Navbar />

                    <main>{children}</main>

                    <footer className="footer">
                        <div className="footer-inner">
                            <div>
                                <h2>ShopEase</h2>
                                <p>Product Management Website</p>
                            </div>
                            <div className="footer-links">
                                <Link href="/">Home</Link>
                                <Link href="/products">All Products</Link>
                                <Link href="/add">Add Product</Link>
                            </div>
                        </div>
                        <div className="copy">
                            <p>© 2026 ShopEase. All Rights Reserved.</p>
                            <p className="credit">
                                <Logo size={26} />
                                <span>
                                    Built by <strong>Hulaxis</strong>
                                </span>
                            </p>
                        </div>
                    </footer>
                </ToastProvider>
            </body>
        </html>
    );
}

export default RootLayout;
