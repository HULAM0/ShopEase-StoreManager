import Link from "next/link";
import FeaturedProducts from "./components/FeaturedProducts";

function Home() {
    return (
        <>
            <section className="hero">
                <div className="hero-inner">
                    <span className="hero-tag">Product Management System</span>
                    <h1>Welcome to ShopEase</h1>
                    <p>
                        Browse, search, add, update and delete products in one place. Everything you need to manage
                        your store catalogue.
                    </p>
                    <div className="hero-buttons">
                        <Link href="/products" className="btn btn-white">
                            Browse Products
                        </Link>
                        <Link href="/add" className="btn btn-outline-white">
                            Add New Product
                        </Link>
                    </div>
                </div>
            </section>

            <FeaturedProducts />
        </>
    );
}

export default Home;
