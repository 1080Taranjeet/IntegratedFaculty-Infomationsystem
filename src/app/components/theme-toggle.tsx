'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { LightMode, DarkMode } from '@mui/icons-material'
import { clsx } from 'clsx'

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // ✅ Hydration safety: only render on client
  useEffect(() => setMounted(true), [])
  if (!mounted) return null

  const isDark = resolvedTheme === 'dark'
  
  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={clsx(
        // Position & layout
        "fixed bottom-6 right-6 z-50 flex items-center gap-2",
        // Capsule shape
        "px-3 py-2 rounded-full",
        // Glassmorphism effect
        "bg-bg-elevated/80 backdrop-blur border theme-border",
        // Shadow & hover
        "shadow-lg hover:shadow-xl transition-all duration-300",
        "hover:scale-105 text-text-secondary hover:text-primary-500",
        // Group for hover effects
        "group"
      )}
      aria-label={`Current theme: ${resolvedTheme}. Click to switch to ${isDark ? 'light' : 'dark'} mode.`}
      title={`Current: ${resolvedTheme} mode. Click to switch.`}
    >
      {/* Icon - shows CURRENT theme with rotation on hover */}
      <div className="transition-transform duration-300 group-hover:rotate-180">
        {isDark ? <DarkMode className="w-4 h-4" /> : <LightMode className="w-4 h-4" />}
      </div>
      
      {/* Text - shows CURRENT theme name, hidden on mobile */}
      <span className="hidden sm:inline text-xs font-medium whitespace-nowrap capitalize group-hover:opacity-80">
        {resolvedTheme}
      </span>
    </button>
  )
}