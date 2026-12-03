// Brand logo: two overlapping coins = one list shared by two people.
// To use your own image instead, replace the <svg> with <img src="/logo.png" width={size} height={size} alt="" />
export default function Logo({ size = 36, showText = true, light = false, className = "" }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <defs>
            <linearGradient id="seLogoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
                <stop stopColor="#10b981" />
                <stop offset="1" stopColor="#0f766e" />
            </linearGradient>
            </defs>
            <rect width="48" height="48" rx="13" fill="url(#seLogoGrad)" />
            <circle cx="19" cy="24" r="9" stroke="#fff" strokeWidth="3" />
            <circle cx="29" cy="24" r="9" fill="#fff" fillOpacity=".22" stroke="#fff" strokeWidth="3" />
        </svg>
        {showText && (
            <span className={`text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
            Shared<span className={light ? "text-emerald-200" : "text-emerald-600"}>Expense</span>
            </span>
        )}
        </span>
    );
}