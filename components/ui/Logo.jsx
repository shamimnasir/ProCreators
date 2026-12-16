import { useId } from 'react'

// ProCreators mark: the "P" with a small rising sun on a sunrise tile, amber
// #f2a93c to burnt orange #b13805. It is the same mark the app at
// banglacodes.com draws (owner's pick 2026-12-16, option A), so the studio and
// the app read as one product. Geometry is on a 100-unit grid; the app's
// 40-unit version is this scaled by 0.4. The gradient id is per instance: a
// page can draw the logo in the header and the footer, and if one copy is
// hidden (display:none on phones) a shared id would leave the other unpainted.
function SunriseMark({ className }) {
  const grad = `pc-tile-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2a93c" />
          <stop offset="0.55" stopColor="#e2672a" />
          <stop offset="1" stopColor="#b13805" />
        </linearGradient>
      </defs>
      {/* tile */}
      <rect width="100" height="100" rx="28.75" fill={`url(#${grad})`} />
      {/* soft top highlight so the tile does not read flat */}
      <path d="M0 28.75A28.75 28.75 0 0 1 28.75 0h42.5A28.75 28.75 0 0 1 100 28.75V37.5H0Z" fill="#ffffff" opacity="0.1" />
      {/* the P */}
      <path
        d="M32 28V72M32 28H54C64 28 72 36 72 46C72 56 64 64 54 64H32"
        stroke="#ffffff"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* the sun */}
      <circle cx="79" cy="21" r="6" fill="#fff8e6" />
    </svg>
  )
}

export function Logo({ className = "h-8 w-8", variant = "default", showText = true }) {
  if (variant === "icon") {
    return <SunriseMark className={className} />
  }

  // Full logo with text. "Creators" takes the tile's burnt orange, as on the
  // app; #b13805 measures 6.1:1 on white and 5.6:1 on the page background
  // #f1f5f9, so it passes as text.
  return (
    <div className="flex items-center gap-2">
      <SunriseMark className={className} />
      {showText && (
        <span className="text-xl font-bold text-foreground">
          Pro<span className="text-[#b13805]">Creators</span>
        </span>
      )}
    </div>
  )
}

// Icon-only version for compact use
export function LogoMark({ className = "h-10 w-10" }) {
  return <SunriseMark className={className} />
}

// Square logo icon for use in cards/buttons
export function LogoIcon({ className = "h-10 w-10" }) {
  return <SunriseMark className={className} />
}

export default Logo
