// Original stylised 3D-look welcome characters (not based on any real person).
export function avatarSVG(g) {
  const female = g === "f";
  const hairBack = female
    ? `<path d="M58 78c-6 40 2 84 12 104h60c10-20 18-64 12-104-6-34-26-50-42-50s-36 16-42 50z" fill="url(#hairG)"/>`
    : "";
  const hairTop = female
    ? `<path d="M62 74c2-30 20-46 38-46s38 16 40 46c-12-14-26-20-40-20s-26 6-38 20z" fill="url(#hairG)"/><path d="M64 72c4 18 2 34-4 50" stroke="#2a1a12" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M136 72c-4 18-2 34 4 50" stroke="#2a1a12" stroke-width="10" stroke-linecap="round" fill="none"/>`
    : `<path d="M64 76c-2-30 16-48 36-48 22 0 40 16 36 48-6-10-14-16-22-18-10 6-24 8-38 6-6 2-10 6-12 12z" fill="url(#hairG)"/>`;
  const beard = female ? "" : `<path d="M80 112c4 10 12 14 20 14s16-4 20-14c-6 4-13 6-20 6s-14-2-20-6z" fill="#2a1a12" opacity=".35"/>`;
  return `<svg class="w-char" viewBox="0 0 200 260" aria-hidden="true">
  <defs>
    <linearGradient id="skinG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2C29B"/><stop offset="1" stop-color="#C98B62"/></linearGradient>
    <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2418"/><stop offset="1" stop-color="#160D08"/></linearGradient>
    <linearGradient id="topG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26262C"/><stop offset="1" stop-color="#0E0E11"/></linearGradient>
    <radialGradient id="cheek" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF8A6B" stop-opacity=".45"/><stop offset="1" stop-color="#FF8A6B" stop-opacity="0"/></radialGradient>
  </defs>
  ${hairBack}
  <rect x="88" y="134" width="24" height="34" rx="10" fill="#C98B62"/>
  <path d="M26 260c0-62 32-100 74-100s74 38 74 100z" fill="url(#topG)"/>
  <path d="M86 160c4 9 9 12 14 12s10-3 14-12z" fill="#C98B62"/>
  <path d="M78 164c8 9 16 12 22 12s14-3 22-12" stroke="#FF5B1F" stroke-width="3" fill="none" stroke-linecap="round"/>
  <text x="100" y="236" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="20" fill="#FF5B1F" letter-spacing="1">DGX</text>
  <g class="w-arm"><path d="M156 214c10-24 16-48 14-72" stroke="url(#topG)" stroke-width="26" stroke-linecap="round" fill="none"/><circle cx="170" cy="134" r="14" fill="url(#skinG)"/><path d="M162 122l-2-12M170 120v-13M178 122l3-11" stroke="#E7B089" stroke-width="5" stroke-linecap="round"/></g>
  <ellipse cx="100" cy="98" rx="38" ry="44" fill="url(#skinG)"/>
  <ellipse cx="62" cy="100" rx="6" ry="9" fill="#D99B72"/><ellipse cx="138" cy="100" rx="6" ry="9" fill="#D99B72"/>
  ${hairTop}
  ${beard}
  <g class="w-eyes"><ellipse cx="86" cy="98" rx="4.2" ry="5.2" fill="#1B120C"/><ellipse cx="114" cy="98" rx="4.2" ry="5.2" fill="#1B120C"/><circle cx="87.4" cy="96.4" r="1.4" fill="#fff"/><circle cx="115.4" cy="96.4" r="1.4" fill="#fff"/></g>
  <path d="M79 86c4-3 10-3 14 0M107 86c4-3 10-3 14 0" stroke="#2a1a12" stroke-width="3" stroke-linecap="round" fill="none"/>
  <circle cx="78" cy="112" r="9" fill="url(#cheek)"/><circle cx="122" cy="112" r="9" fill="url(#cheek)"/>
  <path d="M90 116c5 6 15 6 20 0" stroke="#7A3A24" stroke-width="3.4" stroke-linecap="round" fill="${female ? "#B5524A" : "none"}"/>
  </svg>`;
}
