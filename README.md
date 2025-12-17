## Electron Music Player

Simple Electron app using **React** and **TypeScript** that lets you:

- Pick a folder from your filesystem
- Automatically list audio files in that folder
- Play / pause / previous / next
- Seek within the current track using a progress bar

### Prerequisites

- Node.js 18+ (recommended)

### Install dependencies

```bash
npm install
```

### Run in development

This starts the React frontend with Vite and then launches Electron pointing at it.

```bash
npm run dev
```

If the Electron window does not appear automatically, you can also run:

```bash
npm run dev:renderer
# in a second terminal
npx electron .
```

### Usage

1. Click **“Select Music Folder”**
2. Choose a directory that contains audio files (mp3, wav, flac, ogg, m4a)
3. Click a track to select it
4. Use the player controls:
   - Play / pause
   - Previous / next track
   - Drag the progress bar to seek within the song

### Notes

- In this starter setup, Electron simply loads the Vite dev server (`http://localhost:5173`) during development.
- For production packaging (creating installers), you can later add `electron-builder` or a similar tool on top of this base.


