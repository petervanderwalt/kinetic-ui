import React from 'react'

const base = {
  width: 14,
  height: 14,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const Plus = (p) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
export const Search = (p) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4" />
  </svg>
)
export const More = (p) => (
  <svg {...base} {...p}>
    <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none" />
  </svg>
)
export const Check = (p) => (
  <svg {...base} {...p}>
    <path d="M4 12.5l5 5L20 6.5" />
  </svg>
)
export const ChevronRight = (p) => (
  <svg {...base} {...p}>
    <path d="M9 5l7 7-7 7" />
  </svg>
)
export const Trash = (p) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
  </svg>
)
export const Copy = (p) => (
  <svg {...base} {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M15 5H6a1 1 0 0 0-1 1v9" />
  </svg>
)
export const Sliders = (p) => (
  <svg {...base} {...p}>
    <path d="M4 7h9M17 7h3M4 17h4M12 17h8" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
)
export const Arrow = (p) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
export const Sparkle = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
  </svg>
)
export const Close = (p) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)
export const Bell = (p) => (
  <svg {...base} {...p}>
    <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </svg>
)
export const Play = (p) => (
  <svg {...base} {...p}>
    <path d="M7 4.5l13 7.5-13 7.5z" />
  </svg>
)
export const Pause = (p) => (
  <svg {...base} {...p}>
    <path d="M8 5v14M16 5v14" />
  </svg>
)
export const SkipBack = (p) => (
  <svg {...base} {...p}>
    <path d="M6 5v14M19 5l-9 7 9 7z" />
  </svg>
)
export const SkipFwd = (p) => (
  <svg {...base} {...p}>
    <path d="M18 5v14M5 5l9 7-9 7z" />
  </svg>
)
export const Shuffle = (p) => (
  <svg {...base} {...p}>
    <path d="M4 7h3l10 10h3M4 17h3L17 7h3M17 4l3 3-3 3M17 14l3 3-3 3" />
  </svg>
)
export const Repeat = (p) => (
  <svg {...base} {...p}>
    <path d="M4 11V9a3 3 0 0 1 3-3h11M18 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M6 21l-3-3 3-3" />
  </svg>
)
export const Speaker = (p) => (
  <svg {...base} {...p}>
    <path d="M4 9h3l5-4v14l-5-4H4zM16 8a5 5 0 0 1 0 8" />
  </svg>
)
export const Expand = (p) => (
  <svg {...base} {...p}>
    <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
  </svg>
)
export const Note = (p) => (
  <svg {...base} {...p}>
    <circle cx="7" cy="18" r="2.5" />
    <circle cx="17" cy="15" r="2.5" />
    <path d="M9.5 18V5l10-2v12" />
  </svg>
)
export const Lock = (p) => (
  <svg {...base} {...p}>
    <rect x="5" y="10" width="14" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
)
export const Layers = (p) => (
  <svg {...base} {...p}>
    <path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" />
  </svg>
)
