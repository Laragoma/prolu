export function createBrandLogoSvg(
  monogram: string,
  primaryColor: string,
  accentColor: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72" width="120" height="72">
    <rect x="6" y="6" width="108" height="60" rx="14" fill="${accentColor}" stroke="${primaryColor}" stroke-width="2.5"/>
    <circle cx="28" cy="36" r="14" fill="${primaryColor}"/>
    <path d="M29 26 L23 37 H28 L27 46 L34 35 H29 Z" fill="#ffffff"/>
    <text x="74" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="16" fill="${primaryColor}">${monogram}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createElectricBikeSvg(
  bodyColor: string,
  accentColor: string,
  badgeText: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0fdf4"/>
        <stop offset="100%" stop-color="#dcfce7"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" rx="18" fill="url(#bg)"/>
    <ellipse cx="160" cy="152" rx="115" ry="10" fill="#bbf7d0"/>
    <!-- Rear & Front Wheels -->
    <circle cx="88" cy="124" r="30" fill="#1e293b"/>
    <circle cx="88" cy="124" r="19" fill="#e2e8f0"/>
    <circle cx="88" cy="124" r="7" fill="${bodyColor}"/>
    <circle cx="234" cy="124" r="30" fill="#1e293b"/>
    <circle cx="234" cy="124" r="19" fill="#e2e8f0"/>
    <circle cx="234" cy="124" r="7" fill="${bodyColor}"/>
    <!-- Forks & Swingarm -->
    <line x1="88" y1="124" x2="138" y2="104" stroke="#475569" stroke-width="7" stroke-linecap="round"/>
    <line x1="234" y1="124" x2="202" y2="66" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
    <!-- Battery Pack Core -->
    <rect x="122" y="84" width="66" height="36" rx="8" fill="#0f172a"/>
    <path d="M156 91 L149 103 H155 L153 113 L162 101 H156 Z" fill="${accentColor}"/>
    <!-- Tank / Fairing & Seat -->
    <path d="M92 82 L134 78 L166 64 L212 72 L202 92 L134 90 Z" fill="${bodyColor}"/>
    <path d="M84 78 Q108 72 134 78 L128 86 L86 85 Z" fill="#1e293b"/>
    <!-- Handlebar & Headlight -->
    <line x1="194" y1="62" x2="212" y2="58" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
    <polygon points="212,68 228,74 214,82" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
    <!-- Model Tag -->
    <rect x="14" y="14" width="118" height="24" rx="12" fill="#ffffff" stroke="#bbf7d0"/>
    <text x="73" y="30" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="11" fill="#15803d">${badgeText}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}