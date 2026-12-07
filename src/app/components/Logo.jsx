function Logo({ size = 30 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
            <defs>
                <linearGradient id="hulaxis-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#6366f1" />
                    <stop offset="1" stopColor="#a855f7" />
                </linearGradient>
            </defs>
            <rect width="40" height="40" rx="11" fill="url(#hulaxis-grad)" />
            {/* H made of two pillars and a crossbar */}
            <path d="M12 10v20M28 10v20M12 20h16" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        </svg>
    );
}

export default Logo;
