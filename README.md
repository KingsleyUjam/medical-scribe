# Personal Consultation Transcription Tool

A local-first consultation tool with Deepgram live transcription and OpenAI post-consult note generation.

## Features

- **Live Transcription**: Real-time speech-to-text using browser's Web Speech API
- **Speaker Management**: Manually label and color-code different speakers
- **Clinical Note Formatting**: Automatically format transcripts into structured notes
- **Export Options**: Copy to clipboard or download transcriptions as text files
- **No Authentication**: Simple, personal tool without login complexity
- **No Subscriptions**: Free to use without payment or usage limits
- **Privacy-First**: All processing happens in your browser

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run the Application**
   ```bash
   npm run dev
   ```
   Open the **Local** URL printed in the terminal (default `http://localhost:8080/`). If port 8080 is already in use, Vite picks the next free port (e.g. `8081`) — always use the URL shown after `npm run dev`.

3. **Configure Keys in Settings**
   - Add `Deepgram API key` (live transcription + diarization)
   - Add `OpenAI API key` (post-consult clinical notes, referrals, A&G)

4. **Start Transcribing**
   - Click "Start Consultation" to begin recording
   - Speak naturally - live transcript appears in real-time
   - Click "Stop" to automatically generate clinical notes
   - Referral and A&G are generated only when user clicks those buttons
   - Use Settings to export/import local backups between devices

## Deploy To Vercel (Always-On URL)

1. Push this project to GitHub.
2. In Vercel, import the GitHub repo.
3. Framework preset: `Vite` (auto-detected).
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy.

This project includes `vercel.json` with SPA rewrites so all routes load correctly.

## Browser Compatibility

This tool uses the Web Speech API, which is supported in:
- ✅ Chrome/Edge (recommended)
- ✅ Safari (limited support)
- ❌ Firefox (not supported)

## Speaker Diarization

**Current Implementation**: Manual speaker labeling
- Customize speaker names before or during recording
- Transcription appears with alternating speaker labels

**For Automatic Speaker Diarization**:
To add true AI-powered speaker identification, you would need to integrate with:
- AssemblyAI (has speaker diarization API)
- Deepgram (real-time speaker detection)
- Rev.ai (speaker identification)

These services require API keys and have usage costs.

## Usage Tips

- **Microphone Access**: Allow microphone permission when prompted
- **Clear Speech**: Speak clearly and at a normal pace for best accuracy
- **Quiet Environment**: Background noise can affect transcription quality
- **Pause Feature**: Use pause during breaks without stopping the session
- **Edit Notes**: Manually correct any transcription errors in the formatted note

## Privacy & Security

- All transcription happens locally in your browser (Web Speech API)
- No data is sent to external servers
- No user accounts or tracking
- Transcriptions are not saved automatically

## Technical Notes

- Built with React, TypeScript, and Tailwind CSS
- Uses Web Speech API for browser-based transcription
- No backend required for basic functionality
- All UI components from shadcn/ui

## Limitations

- Web Speech API accuracy varies by browser and accent
- No automatic speaker identification (manual labeling only)
- Requires internet connection (Web Speech API is cloud-based)
- Limited to browsers that support Web Speech API
"# medical-scribe" 
