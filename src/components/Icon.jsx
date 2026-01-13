import React from 'react'

const iconPaths = {
  // Navigation icons - soft, rounded design
  today: (
    <g>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 7v5l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </g>
  ),
  challenges: (
    <path
      fill="currentColor"
      d="M12 2.5l2.5 5.1 5.6.8-4 3.9 1 5.5L12 16.5l-5.1 2.8 1-5.5-4-3.9 5.6-.8L12 2.5z"
    />
  ),
  progress: (
    <g>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 12l2.5 2.5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  ),
  profile: (
    <g>
      <circle cx="12" cy="8.5" r="3.5" fill="currentColor" />
      <path d="M6 18.5c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </g>
  ),
  chat: (
    <g>
      <path
        d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="10" r="1" fill="currentColor" />
      <circle cx="15" cy="10" r="1" fill="currentColor" />
    </g>
  ),
  // Decorative/illustrative icons - gentle, organic shapes
  plant: (
    <g>
      {/* Pot */}
      <path d="M8 18h8v3H8z" fill="currentColor" opacity="0.5" />
      <path d="M9 18h6v2H9z" fill="currentColor" />
      {/* Stem */}
      <path d="M11.5 18v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Leaves - organic, gentle curves */}
      <ellipse cx="9" cy="12" rx="2.5" ry="3" transform="rotate(-20 9 12)" fill="currentColor" />
      <ellipse cx="15" cy="11" rx="2.5" ry="3" transform="rotate(25 15 11)" fill="currentColor" />
      <ellipse cx="12" cy="9" rx="2" ry="2.5" fill="currentColor" />
    </g>
  ),
  heart: (
    <path
      fill="currentColor"
      d="M12 21c-.3 0-.6-.1-.8-.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-9.2 12.2-.2.2-.5.3-.8.3z"
    />
  ),
  star: (
    <path
      fill="currentColor"
      d="M12 17.3l5.2 3.8-2-6.1L20 9.2l-6.2-.5L12 2.5 10.2 8.7 4 9.2l4.8 5.8-2 6.1 5.2-3.8z"
    />
  ),
  sparkle: (
    <g fill="currentColor">
      <path d="M12 2l1.2 3.6L17 6.8l-3.6 1.2L12 11.5l-1.4-3.5L7 6.8l3.8-1.2L12 2z" />
      <circle cx="19" cy="17" r="1.5" />
      <circle cx="17" cy="20" r="1" />
      <circle cx="20" cy="19.5" r="1" />
    </g>
  ),
  check: (
    <path
      fill="currentColor"
      d="M9 16.2L4.8 12l-1.4 1.4L9 19l8-8-1.4-1.4L9 16.2z"
    />
  ),
  alert: (
    <g>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 8v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="16" r="1" fill="currentColor" />
    </g>
  ),
  leaf: (
    <g fill="currentColor">
      <path d="M12 3c-2 0-4 1-5 3-1 2-1 4 0 6 1 2 3 3 5 3s4-1 5-3c1-2 1-4 0-6-1-2-3-3-5-3z" opacity="0.8" />
      <line x1="12" y1="5" x2="12" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  ),
}

const Icon = ({ name, size = 24, className = '', ...props }) => {
  const path = iconPaths[name]

  if (!path) {
    console.warn(`Icon "${name}" not found`)
    return null
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {path}
    </svg>
  )
}

export default Icon
