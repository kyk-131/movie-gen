# Futuristic AI Movie Generator - Design Guidelines

## Design Philosophy

**Approach:** Sci-fi tech aesthetic combining Linear's precision, Apple Vision Pro's glass morphism, and cyberpunk UI for an immersive film studio control center.

**Core Principles:**
- Cinematic depth with layering and glass morphism
- Dark-dominant professional studio palette
- Real-time animated feedback
- Precision-focused creative controls
- Subtle glow effects and accent lighting

## Typography

**Fonts:**
- Primary UI: 'Inter' (Google Fonts)
- Headings/Accent: 'Space Grotesk' (Google Fonts)
- Technical/Code: 'JetBrains Mono' (Google Fonts)

**Scale:**
```
Hero: text-6xl/8xl font-bold tracking-tight
Sections: text-4xl/5xl font-semibold
Steps: text-2xl/3xl font-semibold
Body: text-base/lg font-normal
Labels: text-sm font-medium uppercase tracking-wide
Technical: text-xs/sm monospace
```

## Layout & Spacing

**Spacing:** Tailwind units: 2, 4, 6, 8, 12, 16, 20, 24

**Containers:**
- Sections: `w-full` + `max-w-7xl` inner
- Forms/Wizards: `max-w-4xl`
- Video/Image: `max-w-6xl`

**Grids:**
- Landing: Asymmetric hero (60/40 split)
- Wizard: Single-column centered
- Images: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Script: Two-column (content + sidebar)

## Components

### Navigation

**Header (Fixed):**
- `backdrop-blur-xl` with logo + glow
- Integrated progress bar during workflow
- Session info right-aligned

**Breadcrumb Stepper:**
Landing → Configure → Script → Images → Video → Audio → Preview
- Circle nodes with icons, connecting lines
- Active: Pulsing glow, enlarged
- Complete: Checkmark + accent glow
- Future: Dimmed, dashed connectors

### Landing Page

**Hero (80vh):**
- 60% content / 40% animated illustration (CSS/SVG geometric patterns, no images)
- Headline with gradient text
- Large "Create Your Movie" CTA (glow + arrow)
- Feature badges: AI Script • Scene Generation • Video Synthesis
- Floating particle background

**Features Grid (4-col):**
- Glass morphism cards: Icon, title, description, tech badge
- Hover: Lift effect with enhanced glow

**Timeline:**
- Vertical 6-step layout
- Alternating left-right, flowing animation

### Configuration Wizard

**Layout (Steps 1-4):**
- Centered frosted glass card (`max-w-2xl`)
- Number badge + title header
- Real-time preview panel
- Bottom nav: Back + Next/Continue

**Genre/Style Selection:**
- Card grid (`grid-cols-2 md:grid-cols-3`)
- Selected: Border glow + elevated
- Abstract patterns (no stock photos)

**Review Step:**
- Summary with inline editing
- "Generate Script" CTA + time estimate

### Script Generation

**Layout:**
- Sidebar (25%): Scene nav with thumbnails + progress
- Main (75%): Script with scene headers, badges, highlighted dialogue

**Loading:**
- Typewriter effect as generated
- Progress bar + AI status messages + particles

**Bottom Action Bar (Fixed):**
- Regenerate Script (warning style)
- Approve & Continue (primary glow)
- Save Draft

### Image Generation

**Scene Grid (Masonry):**
Each card: Scene # + title, 16:9 image, status, actions

**States:**
- Pending: Shimmer + "Processing..."
- Generating: Spinner + GPU indicator
- Generated: Border pulse
- Approved: Checkmark overlay

**Modal (Click to Expand):**
- Full-screen image + script excerpt
- Regenerate with prompt adjustment
- Prominent approve button

**Progress Header:**
"Generating Images: 3/12 Complete" + status icons + bar

### Video Generation

**Single Page:**
- Top: Progress + Wan2.2 badge
- Center: Large video preview
- Live metrics: % complete, time remaining, GPU graph, frame counter
- Status: "Synthesizing motion...", "Rendering...", etc.

**Player:**
- Full-width custom controls (glass morphism)
- Quality indicator (resolution, fps, duration)

### Audio Enhancement

**Split View:**
- Left: Options (Voiceover/Music/SFX/Mix), ElevenLabs voice, waveform
- Right: Video preview with audio

**Processing:**
- Animated wave visualization
- Status updates

### Final Preview

**Hero Player:**
- Massive video (`max-w-6xl`, cinematic ratio)
- Custom futuristic controls
- Quality badges

**Actions:**
- Download (primary, large glow)
- Share (modal)
- Generate Poster (modal with AI visualization)

**Sidebar:**
- Project metadata + technical specs
- Edit project button

### Forms & Inputs

**Text Inputs:**
- Dark bg, subtle border
- Focus: Glow border
- Floating animated labels
- Monospace for technical fields

**Buttons:**

Primary: `px-8 py-4`, gradient/glow, uppercase `tracking-wide`, icon right
- Hover: Intensify glow, `scale-105`
- Loading: Spinner replaces icon

Secondary: Outlined, transparent bg, hover fill

Tertiary: No bg/border, hover underline

Regenerate: Warning style, refresh icon, shake on hover

### Progress & Feedback

**Loaders:**
- Circular spinners (gradient)
- Progress bars (glow trail)
- Skeleton shimmer
- Particle systems for major steps

**Toasts (Glass):**
- Slide from top-right, 5s auto-dismiss
- Success (green), Error (red), Info (blue), Processing (purple) glows

**Real-time:**
- WebSocket status
- Live % + GPU meters
- Frame counters

### Effects

**Glass Morphism:**
`backdrop-blur-xl`, `bg-opacity-10/20`, subtle borders

**Glows:**
`box-shadow` with accents, stronger on hover/active, pulse for processing

**Animations:**
- Fade-in 300ms
- Slide transitions
- Typewriter (script)
- Shimmer (loading)
- `scale-105` hover
- Pulse (active)

**Backgrounds:**
- Grid pattern overlay
- Animated gradients
- Particle systems
- Noise texture

## Visuals

**No Stock Photos:**
- Landing: CSS/SVG geometric animations
- Icons: Icon library
- Scenes: AI-generated (FLUX)
- All visuals created via AI workflow

## Responsive

**Desktop (lg+):** Multi-column, side-by-side, expanded nav

**Tablet (md):** 2-col grids, vertical stacking, collapsible sidebar

**Mobile:** Single-column, bottom nav, full-screen modals, simplified progress

---

**Token Budget: ~950 tokens** - All critical design rules, component specs, code patterns, accessibility through semantic HTML/ARIA in custom components, color via glass morphism + glow system, and implementation details preserved.