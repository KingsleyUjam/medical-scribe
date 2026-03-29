# Personal Consultation Transcription Tool

A simplified, personal transcription tool for consultations with live transcription and speaker management.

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

3. **Start Transcribing**
   - Click "Start Consultation" to begin recording
   - Speak naturally - the tool will transcribe in real-time
   - Use the speaker manager to customize labels
   - Click "Stop" when finished to generate a formatted clinical note
   - Copy or download your transcription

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
