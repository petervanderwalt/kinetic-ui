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

export const File = (p) => (
  <svg {...base} {...p}>
    <path d="M6 3h8l4 4v14H6z" />
    <path d="M14 3v4h4" />
  </svg>
)
export const Folder = (p) => (
  <svg {...base} {...p}>
    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
)
export const Save = (p) => (
  <svg {...base} {...p}>
    <path d="M5 4h11l3 3v13H5z" />
    <path d="M8 4v5h8V4M8 20v-6h8v6" />
  </svg>
)
export const Image = (p) => (
  <svg {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <circle cx="8.5" cy="10.5" r="1.5" />
    <path d="M21 16l-5-5-4 4-3-3-6 6" />
  </svg>
)
export const Table = (p) => (
  <svg {...base} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="1" />
    <path d="M3 10h18M3 15h18M9 5v14M15 5v14" />
  </svg>
)
export const ChartBar = (p) => (
  <svg {...base} {...p}>
    <path d="M4 20h16" />
    <rect x="5" y="12" width="3" height="8" />
    <rect x="10.5" y="8" width="3" height="12" />
    <rect x="16" y="4" width="3" height="16" />
  </svg>
)
export const Scissors = (p) => (
  <svg {...base} {...p}>
    <circle cx="6" cy="6" r="2.5" />
    <circle cx="6" cy="18" r="2.5" />
    <path d="M8 7.5l10 9M8 16.5l10-9" />
  </svg>
)
export const Clipboard = (p) => (
  <svg {...base} {...p}>
    <rect x="6" y="4" width="12" height="17" rx="2" />
    <path d="M9 4a2 2 0 0 1 4 0h2v3H7V4z" />
  </svg>
)
export const ZoomIn = (p) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4M11 8v6M8 11h6" />
  </svg>
)
export const ZoomOut = (p) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4M8 11h6" />
  </svg>
)
export const Ruler = (p) => (
  <svg {...base} {...p}>
    <path d="M3 17l14-14 4 4-14 14z" />
    <path d="M6 14l2-2M9 11l2-2M12 8l2-2" />
  </svg>
)
export const Guides = (p) => (
  <svg {...base} {...p}>
    <path d="M4 20L20 4" />
    <path d="M4 4h16v16" />
    <path d="M8 4v2M12 4v3M16 4v2M4 8h2M4 12h3M4 16h2" />
  </svg>
)
export const Replace = (p) => (
  <svg {...base} {...p}>
    <path d="M4 8h10M11 5l3 3-3 3M20 16H10M13 13l-3 3 3 3" />
  </svg>
)
export const RotateCcw = (p) => (
  <svg {...base} {...p}>
    <path d="M4 12a8 8 0 1 0 2.3-5.7" />
    <path d="M4 4v5h5" />
  </svg>
)
export const Bold = (p) => (
  <svg {...base} {...p}>
    <path d="M7 4h6a3 3 0 0 1 0 6H7zM7 10h7a3 3 0 0 1 0 6H7z" />
  </svg>
)
export const Italic = (p) => (
  <svg {...base} {...p}>
    <path d="M10 4h8M6 20h8M14 4l-4 16" />
  </svg>
)
export const Underline = (p) => (
  <svg {...base} {...p}>
    <path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" />
  </svg>
)
export const Code = (p) => (
  <svg {...base} {...p}>
    <path d="M8 8l-4 4 4 4M16 8l4 4-4 4" />
  </svg>
)
export const Link = (p) => (
  <svg {...base} {...p}>
    <path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1" />
  </svg>
)
export const List = (p) => (
  <svg {...base} {...p}>
    <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
  </svg>
)
