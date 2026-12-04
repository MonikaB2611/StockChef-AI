interface StockChefLogoProps {
  size?: 'sm' | 'md';
}

export function StockChefLogo({ size = 'md' }: StockChefLogoProps) {
  const dim = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <div
      className={`${dim} rounded-xl bg-[#081E15] border border-[#C8A45D]/60 flex items-center justify-center shrink-0 shadow-sm`}
    >
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6"
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="15.5" stroke="#C8A45D" strokeWidth="1" strokeOpacity="0.45" />
        {/* Fine-dining cloche arc */}
        <path
          d="M8.5 23C8.5 17.7533 12.7533 13.5 18 13.5C23.2467 13.5 27.5 17.7533 27.5 23"
          stroke="#E4D0A3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Cloche handle finial */}
        <circle cx="18" cy="11.2" r="1.4" fill="#C8A45D" />
        {/* Serving plate line */}
        <path
          d="M6.5 24.5H29.5"
          stroke="#C8A45D"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Minimal botanical sprig */}
        <path
          d="M18 17.5V21.5M18 19.5C19.8 18.8 20.5 17.4 20.5 17.4M18 19.5C16.2 18.8 15.5 17.4 15.5 17.4"
          stroke="#C8A45D"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
