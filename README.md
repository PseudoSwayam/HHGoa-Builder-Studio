# Hacker House Goa Builder Studio

The Builder Studio for generating Hacker House Goa Identity Cards and Community Radar showcase. 
Built using Next.js 14, Tailwind CSS, Zustand, and Firebase (Firestore + Storage).

## Features

- **Identity Generation Engine:** An isolated HTML5 Canvas engine for compiling customized ID cards using vector frames, text layers, and user photos.
- **Builder Flow:** A slick, multi-step wizard to guide users through minting their identities. Features local storage persistence via Zustand.
- **Community Radar:** A showcase of generated identities using cursor-based pagination and Firestore backend.
- **Dynamic OpenGraph:** Real-time OG image generation for X (Twitter) sharing support.
- **Serverless Firebase:** "No auth" architecture with server-only writes and public-safe reads governed by strict Firestore Security Rules.

## Tech Stack

- **Framework:** Next.js 14 App Router
- **Styling:** Tailwind CSS + Vanilla CSS globals
- **State Management:** Zustand (Local persistence)
- **Database:** Firebase Firestore
- **Storage:** Firebase Storage
- **Canvas Generation:** Native HTML5 Canvas / OffscreenCanvas
- **Fonts:** Next Font (`Imbue` and `Victor Mono`)

## Local Development

### 1. Environment Setup

Copy `.env.example` to `.env` and fill in your Firebase configuration values.

```bash
cp .env.example .env
```

To run against the live Firebase project, ensure `FIREBASE_PRIVATE_KEY`, `FIREBASE_PROJECT_ID`, and `FIREBASE_CLIENT_EMAIL` are populated for the Admin SDK.

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Start the Development Server

```bash
pnpm run dev
```

Visit `http://localhost:3000` to see the application.

## Testing & Design Verification

The project includes built-in routes for isolating and verifying components during development:

- `/dev/tokens` - Verify design system tokens, typography, and colors.
- `/dev/components` - Verify UI primitive components.
- `/dev/canvas` - Verify the headless HTML5 Canvas Engine without the wizard UI.

## Deployment

1. Ensure Firestore and Storage rules are deployed via the Firebase CLI:
   ```bash
   firebase deploy --only firestore:rules,storage:rules
   ```
2. Link the repository to Vercel.
3. Configure Environment Variables in the Vercel dashboard.
4. Deploy.

---
*Built for Hacker House Goa.*
