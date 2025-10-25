# AI Movie Generator

## Overview
A futuristic AI-powered movie creation platform that transforms user concepts into complete cinematic productions. The app guides users through a multi-step workflow: configuration → script generation → scene visualization → video synthesis → final preview with download/share capabilities.

## Current State
**Status**: Phase 1 (Schema & Frontend) - In Progress

### Completed
- ✅ Complete data schema for movie projects, scripts, and scenes
- ✅ Design system with futuristic cyberpunk theme, glass morphism, and glow effects
- ✅ All page components: Landing, Configure (5-step wizard), Script, Images, Video, Preview
- ✅ WebSocket integration for real-time progress updates
- ✅ Routing configuration with Wouter

### In Progress
- 🔄 Backend API implementation
- 🔄 WebSocket server setup
- 🔄 Gemini AI integration for script generation

### Pending
- ⏳ Image generation with FLUX/SDXL (simulated in MVP)
- ⏳ Video generation with Wan2.2 I2V (simulated in MVP)
- ⏳ Audio enhancement with ElevenLabs (future feature)
- ⏳ Poster generation

## Recent Changes
**Date**: 2025-10-25

1. Created complete data schema in `shared/schema.ts`:
   - Movie projects with status tracking
   - Scripts with scene breakdowns
   - Progress updates for WebSocket
   - Genre and style constants

2. Built all frontend pages with exceptional design:
   - **Landing**: Hero section with animated geometric patterns, feature grid, timeline
   - **Configure**: 5-step wizard (Title → Genre → Description → Style → Review)
   - **Script**: Typewriter-style script display with scene cards and approve/regenerate
   - **Images**: Grid view of scene images with individual approval workflow
   - **Video**: Progress visualization with real-time metrics
   - **Preview**: Final video player with download, share, and poster generation

3. Configured design system:
   - Dark mode by default with futuristic color palette
   - Custom utility classes: glass-morphism, glow effects, shimmer, pulse-glow
   - Gradient text and backgrounds for primary/accent colors
   - Typography: Inter (UI), Space Grotesk (Headings), JetBrains Mono (Technical)

## Project Architecture

### Frontend Structure
```
client/src/
├── pages/
│   ├── landing.tsx       # Hero, features, timeline
│   ├── configure.tsx     # 5-step movie configuration wizard
│   ├── script.tsx        # AI script generation & review
│   ├── images.tsx        # Scene visualization grid
│   ├── video.tsx         # Video synthesis progress
│   ├── preview.tsx       # Final preview & download
│   └── not-found.tsx     # 404 page
├── lib/
│   ├── queryClient.ts    # TanStack Query setup
│   └── websocket.ts      # WebSocket hook for real-time updates
└── components/ui/        # Shadcn components
```

### Backend Structure
```
server/
├── routes.ts             # API endpoints + WebSocket server
├── storage.ts            # In-memory storage interface
└── gemini.ts             # Gemini AI integration (to be created)
```

### Data Flow
1. **Project Creation**: User configures movie → POST /api/projects → Stored in memory
2. **Script Generation**: Gemini AI generates screenplay → WebSocket updates → Script displayed
3. **Image Generation**: FLUX/SDXL creates scene images → Individual approval → All approved
4. **Video Generation**: Wan2.2 I2V synthesizes video → Progress tracking → Completion
5. **Preview**: Download/share final video, optional poster generation

## User Preferences
- **Design**: Futuristic, cyberpunk aesthetic with glass morphism and neon accents
- **Focus**: Exceptional visual quality with smooth animations and transitions
- **Real-time Updates**: WebSocket for live progress tracking during AI operations
- **GPU Acceleration**: All AI models should use CUDA/GPU (noted for future implementation)

## Tech Stack

### Frontend
- React with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI components
- Tailwind CSS with custom design tokens
- Framer Motion (installed, ready for animations)
- WebSocket for real-time updates

### Backend
- Express.js server
- WebSocket Server (ws package)
- In-memory storage (MemStorage)
- Gemini AI API (@google/genai) for script generation
- Future: FLUX/SDXL for images, Wan2.2 for video, ElevenLabs for audio

### Environment
- GEMINI_API_KEY: Set and ready for AI script generation
- SESSION_SECRET: Available for future auth needs

## API Endpoints (To Be Implemented)

### Project Management
- `POST /api/projects` - Create new movie project
- `GET /api/projects/:id` - Get project details
- `GET /api/projects/:id/script` - Get project script

### Generation
- `POST /api/projects/:id/generate-script` - Generate screenplay with Gemini
- `POST /api/projects/:id/approve-script` - Approve script, start images
- `POST /api/projects/:id/generate-image` - Generate scene image
- `POST /api/projects/:id/approve-image` - Approve single image
- `POST /api/projects/:id/approve-all-images` - Approve all, start video
- `POST /api/projects/:id/generate-video` - Generate video from images
- `POST /api/projects/:id/generate-poster` - Generate movie poster
- `POST /api/projects/:id/continue` - Move to next step

### WebSocket
- `/ws` - Real-time progress updates for all generation steps

## Key Features

### Futuristic UI/UX
- Glass morphism cards with backdrop blur
- Glow effects on primary actions (box-shadow based)
- Gradient text for headings
- Shimmer loading states
- Pulse animations for active elements
- Smooth transitions throughout
- Responsive design (mobile, tablet, desktop)

### AI Pipeline
1. **Gemini 2.5 Flash**: Screenplay generation with scene breakdown
2. **FLUX/SDXL Lightning**: 4K scene image generation (4-step, GPU accelerated)
3. **Wan2.2 I2V**: Image-to-video synthesis with motion
4. **ElevenLabs**: Audio enhancement (voiceover, music, SFX)

### User Journey
Landing → Configure (5 steps) → Script (AI gen + review) → Images (scene-by-scene approval) → Video (synthesis progress) → Preview (download/share)

## Development Notes

### Design Guidelines
- Follow `design_guidelines.md` religiously for all UI work
- Use built-in Shadcn components (Button, Card, Badge, etc.)
- Apply hover-elevate and active-elevate-2 for interactions
- Maintain consistent spacing (4, 6, 8, 12, 16, 20, 24)
- Ensure perfect color contrast for accessibility

### WebSocket Integration
- Connected on mount in useWebSocket hook
- Protocol detection (ws:// vs wss://)
- Path: `/ws` (separate from Vite HMR)
- Progress updates with projectId, step, progress, message, status

### Next Steps
1. Implement backend API routes
2. Set up WebSocket server
3. Integrate Gemini AI for script generation
4. Connect frontend to backend
5. Test complete user flow
6. Add loading/error states
7. Architect review & testing
