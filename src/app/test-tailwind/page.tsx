'use client';

import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';
import { ThemeToggle } from '../components/theme-toggle';

export default function ThemeTester() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setMounted(true);
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const getBreakpoint = () => {
    const w = viewport.width;
    if (w >= 1280) return 'xl';
    if (w >= 1024) return 'lg';
    if (w >= 768) return 'md';
    if (w >= 640) return 'sm';
    return 'xs';
  };

  const breakpoint = getBreakpoint();

  if (!mounted) {
    return (
      <div className="min-h-screen bg-bg-primary p-8 flex items-center justify-center">
        <div className="card p-6">
          <p className="text-text-secondary animate-pulse">Loading theme tester...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-4 md:p-8">
      {/* Theme Toggle (Your existing component) */}
      <ThemeToggle />

      {/* Control Panel */}
      <div className="card p-6 mb-8 sticky top-4 z-40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-500">
              Design System Tester
            </h1>
            <p className="text-text-secondary mt-1 text-sm">
              Full theme, typography, and responsiveness test suite
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-bg-secondary rounded-lg p-1 border border-border">
              <button
                onClick={() => setTheme('light')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  resolvedTheme === 'light' 
                    ? 'bg-bg-elevated text-text-primary shadow-sm' 
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  resolvedTheme === 'dark' 
                    ? 'bg-bg-elevated text-text-primary shadow-sm' 
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                Dark
              </button>
            </div>
            
            <div className="text-sm space-x-3">
              <span className="px-3 py-1.5 rounded-full bg-bg-secondary text-text-secondary font-mono">
                📱 {viewport.width}×{viewport.height}
              </span>
              <span className="px-3 py-1.5 rounded-full bg-primary-500 text-white font-mono font-semibold">
                {breakpoint}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Color Palette - Show All Tokens */}
      <section className="mb-8">
        <h2 className="text-2xl font-display font-bold mb-6 text-text-primary">Color Tokens</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ColorCard title="Primary" colors={[
            { name: '50', class: 'bg-primary-50 text-text-primary' },
            { name: '500', class: 'bg-primary-500 text-white' },
            { name: '600', class: 'bg-primary-600 text-white' },
            { name: '900', class: 'bg-primary-900 text-white' },
          ]} />

          <ColorCard title="Secondary" colors={[
            { name: '50', class: 'bg-secondary-50 text-text-primary' },
            { name: '500', class: 'bg-secondary-500 text-white' },
            { name: '600', class: 'bg-secondary-600 text-white' },
          ]} />

          <ColorCard title="SDG Colors" colors={[
            { name: 'SDG 4', class: 'bg-sdg-4 text-white' },
            { name: 'SDG 9', class: 'bg-sdg-9 text-white' },
            { name: 'SDG 16', class: 'bg-sdg-16 text-white' },
          ]} />

          <ColorCard title="Status" colors={[
            { name: 'Draft', class: 'bg-status-draft text-white' },
            { name: 'Submitted', class: 'bg-status-submitted text-white' },
            { name: 'Approved', class: 'bg-status-approved text-white' },
            { name: 'Rejected', class: 'bg-status-rejected text-white' },
          ]} />

          <ColorCard title="Semantic" colors={[
            { name: 'Success', class: 'bg-success text-white' },
            { name: 'Warning', class: 'bg-warning text-white' },
            { name: 'Error', class: 'bg-error text-white' },
            { name: 'Info', class: 'bg-info text-white' },
          ]} />

          <ColorCard title="Surfaces" colors={[
            { name: 'BG Primary', class: 'bg-bg-primary text-text-primary border-2 border-border' },
            { name: 'BG Secondary', class: 'bg-bg-secondary text-text-primary' },
            { name: 'BG Elevated', class: 'bg-bg-elevated text-text-primary' },
            { name: 'Border', class: 'bg-border text-text-primary' },
          ]} />
        </div>
      </section>

      {/* Typography Deep Dive */}
      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-display font-bold mb-6 text-text-primary">Typography Matrix</h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Font Families Comparison */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-text-secondary">Font Families</h3>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-bg-secondary border border-border font-sans">
                <p className="text-text-primary font-medium mb-1">Inter (Sans Serif)</p>
                <p className="text-text-secondary text-sm">The quick brown fox jumps (UI & Body)</p>
                <div className="mt-2 text-xs text-text-tertiary font-mono">var(--font-inter)</div>
              </div>
              <div className="p-4 rounded-lg bg-bg-secondary border border-border font-display">
                <p className="text-text-primary font-medium mb-1">Poppins (Display)</p>
                <p className="text-text-secondary text-sm">The quick brown fox jumps (Headings)</p>
                <div className="mt-2 text-xs text-text-tertiary font-mono">var(--font-poppins)</div>
              </div>
            </div>
          </div>

          {/* Font Weights */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-text-secondary">Font Weights</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="font-sans space-y-1">
                <p className="font-normal text-text-primary text-sm">Regular 400</p>
                <p className="font-medium text-text-primary text-sm">Medium 500</p>
                <p className="font-semibold text-text-primary text-sm">Semibold 600</p>
                <p className="font-bold text-text-primary text-sm">Bold 700</p>
              </div>
              <div className="font-display space-y-1">
                <p className="font-normal text-text-primary text-sm">Regular 400</p>
                <p className="font-medium text-text-primary text-sm">Medium 500</p>
                <p className="font-semibold text-text-primary text-sm">Semibold 600</p>
                <p className="font-bold text-text-primary text-sm">Bold 700</p>
              </div>
            </div>
          </div>
        </div>

        {/* Text Hierarchy */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-text-secondary">Text Color Hierarchy</h3>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-bg-secondary">
              <span className="text-text-primary font-medium">text-primary</span>
              <span className="text-text-secondary text-sm ml-4">Main content, headings</span>
            </div>
            <div className="p-3 rounded-lg bg-bg-secondary">
              <span className="text-text-secondary font-medium">text-secondary</span>
              <span className="text-text-tertiary text-sm ml-4">Supporting information</span>
            </div>
            <div className="p-3 rounded-lg bg-bg-secondary">
              <span className="text-text-tertiary font-medium">text-tertiary</span>
              <span className="text-text-tertiary text-sm ml-4">Captions, metadata</span>
            </div>
          </div>
        </div>

        {/* Responsive Type Scale */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4 text-text-secondary">Responsive Type Scale</h3>
          <div className="space-y-1">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-primary-500">H1 Display Bold</h1>
            <h2 className="text-3xl md:text-4xl font-display font-semibold text-text-primary">H2 Display Semibold</h2>
            <h3 className="text-2xl md:text-3xl font-display font-semibold text-text-primary">H3 Display Semibold</h3>
            <p className="text-base md:text-lg font-sans text-text-secondary">Base paragraph size</p>
            <p className="text-sm md:text-base font-sans text-text-tertiary">Small text</p>
          </div>
        </div>
      </section>

      {/* Interactive Components */}
      <section className="card p-6 mb-8">
        <h2 className="text-2xl font-display font-bold mb-6 text-text-primary">Interactive Components</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Buttons */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-text-secondary">Buttons</h3>
            <div className="space-y-3">
              <button className="btn-primary w-full">Primary Action</button>
              <button className="w-full px-4 py-2 rounded-lg bg-secondary-500 text-white hover:bg-secondary-600 transition-colors font-medium">
                Secondary Action
              </button>
              <button className="w-full px-4 py-2 rounded-lg bg-bg-secondary text-text-primary hover:bg-bg-elevated transition-colors font-medium border border-border">
                Outline Button
              </button>
              <button className="w-full px-4 py-2 rounded-lg text-text-secondary hover:text-text-primary transition-colors font-medium" disabled>
                Disabled State
              </button>
            </div>
          </div>

          {/* Status Badges */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-text-secondary">Status Badges</h3>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <Badge color="bg-status-draft" text="Draft" />
                <Badge color="bg-status-submitted" text="Submitted" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge color="bg-status-approved" text="Approved" />
                <Badge color="bg-status-rejected" text="Rejected" />
              </div>
            </div>
          </div>

          {/* Cards */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-text-secondary">Card Variants</h3>
            <div className="space-y-3">
              <div className="card p-3 hover:shadow-md transition-all hover:-translate-y-0.5">
                <p className="font-medium text-text-primary">Default Card</p>
                <p className="text-xs text-text-secondary">Hover me</p>
              </div>
              <div className="card p-3 border-2 border-primary-500">
                <p className="font-medium text-text-primary">Highlighted Card</p>
                <p className="text-xs text-text-secondary">With border</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Responsive Behavior Tester */}
      <section className="card p-6">
        <h2 className="text-2xl font-display font-bold mb-6 text-text-primary">Responsive Grid Behavior</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card p-4 text-center hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="text-3xl font-bold text-primary-500">{i}</div>
              <div className="text-xs text-text-secondary font-mono mt-1">{breakpoint}</div>
            </div>
          ))}
        </div>

        <div className="bg-bg-secondary p-4 rounded-lg border border-border font-mono text-xs text-text-secondary">
          <p className="mb-1">Current breakpoint: <span className="text-text-primary font-semibold">{breakpoint}</span></p>
          <p>Resize your browser to see grid columns adapt: 1 → 2 → 3 → 4 → 6</p>
        </div>
      </section>
    </div>
  );
}

function ColorCard({ title, colors }: { 
  title: string; 
  colors: { name: string; class: string }[] 
}) {
  return (
    <div className="card p-4 hover:shadow-md transition-shadow">
      <h3 className="text-lg font-display font-semibold mb-3 text-text-primary">{title}</h3>
      <div className="space-y-2">
        {colors.map((color) => (
          <div key={color.name} className="flex items-center gap-3 group">
            <div className={`w-12 h-12 rounded-lg border border-border ${color.class} flex items-center justify-center text-xs font-mono transition-transform group-hover:scale-105`}>
              Aa
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-text-primary truncate">{color.name}</div>
              <div className="text-xs text-text-secondary font-mono truncate">{color.class}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Badge({ color, text }: { color: string; text: string }) {
  return (
    <span className={`px-3 py-1 rounded-full ${color} text-white text-sm font-medium transition-all hover:scale-105 cursor-default`}>
      {text}
    </span>
  );
}