import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TranscriptionControls } from '../components/TranscriptionControls';
import { ImprovedLiveTranscript } from '../components/ImprovedLiveTranscript';
import { FormattedNote } from '../components/FormattedNote';
import { AudioLevelIndicator } from '../components/AudioLevelIndicator';
import { HistorySidebar } from '../components/HistorySidebar';
import { TopRightMenu } from '../components/TopRightMenu';
import { TemplateSelector } from '../components/TemplateSelector';
import { Speaker } from '../types';
import { Mic, Settings } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { useRealtimeTranscription } from '../hooks/useRealtimeTranscription';
import { useDeepgramTranscription } from '../hooks/useRevAITranscription';
import { Alert, AlertDescription } from '../components/ui/alert';
import { generateClinicalNoteWithResilience, getOpenAIKey, NoteDetailMode } from '../utils/openaiDirect';
import { getTranscriptionProvider, getDeepgramKey, setTranscriptionProvider } from '../utils/revaiDirect';
import { redactNames } from '../utils/redactNames';

const getSavedNoteDetailMode = (): NoteDetailMode => {
  const saved = localStorage.getItem('noteDetail');
  if (saved === 'summary') return 'short';
  if (saved === 'ultrashort' || saved === 'short' || saved === 'detailed') {
    return saved;
  }
  return 'short';
};

export const TranscriptionApp = () => {
  const { toast } = useToast();
  const browserHook = useRealtimeTranscription();
  const deepgramHook = useDeepgramTranscription();
  
  const provider = getTranscriptionProvider();
  const hook = provider === 'deepgram' ? deepgramHook : browserHook;

  const [formattedNote, setFormattedNote] = useState('');
  const [refreshHistory, setRefreshHistory] = useState(0);
  const [noteDetailMode, setNoteDetailMode] = useState<NoteDetailMode>(getSavedNoteDetailMode());
  const [templateSections, setTemplateSections] = useState<any>(null);
  const [isGeneratingNote, setIsGeneratingNote] = useState(false);

  const [speakers] = useState<Speaker[]>([
    { id: 'Doctor', label: 'Doctor', color: '#2C5F8D' },
    { id: 'Patient', label: 'Patient', color: '#059669' },
  ]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    if (!getOpenAIKey()) {
      toast({ title: "API Key Required", description: "Add OpenAI key in Settings", variant: "destructive" });
      return;
    }
    if (provider === 'deepgram' && !getDeepgramKey()) {
      toast({ title: "Deepgram Key Required", description: "Add Deepgram key in Settings for speaker diarization", variant: "destructive" });
      return;
    }
    // Large Start button also starts a fresh session (clears prior transcript + note).
    if (hook.segments.length > 0 || formattedNote) {
      hook.clearSession();
      setFormattedNote('');
      setTemplateSections(null);
    }
    try {
      await hook.startRecording();
      toast({ title: "Recording started", description: provider === 'deepgram' ? "Deepgram with speaker detection" : "Browser transcription" });
    } catch (err: any) {
      if (provider === 'deepgram') {
        try {
          setTranscriptionProvider('browser');
          await browserHook.startRecording();
          toast({ title: "Deepgram failed - switched to Browser mode", description: "Recording continues with fallback transcription." });
          return;
        } catch {
          // fall through to error toast
        }
      }
      toast({ title: "Error", description: err.message || 'Failed to start recording', variant: "destructive" });
    }
  };

  const handleStop = async () => {
    const capturedSegments = [...hook.segments];
    const capturedInterim = hook.interimText?.trim();
    hook.stopRecording();
    if (capturedSegments.length > 0 || capturedInterim) {
      const normalizedSegments =
        capturedSegments.length > 0
          ? capturedSegments
          : [{ speaker: 'Patient', text: capturedInterim, timestamp: new Date().toISOString() }];
      toast({ title: "Generating notes..." });
      await generateNote(normalizedSegments as typeof hook.segments);
    } else {
      toast({
        title: "No transcript captured",
        description: "No speech was transcribed. Please retry or switch provider in Settings.",
        variant: "destructive",
      });
    }
  };

  const generateNote = async (segments?: typeof hook.segments) => {
    setIsGeneratingNote(true);
    try {
      const segsToUse = segments || hook.segments;
      const fullTranscript = segsToUse.map(seg => `${seg.speaker}: ${seg.text}`).join('\n\n');
      if (!fullTranscript.trim()) throw new Error("No transcript content");

      // Raw transcript: GPT applies semantic speaker correction inside one call (faster + more accurate than trusting diarization labels).
      const clinicalNote = await generateClinicalNoteWithResilience(fullTranscript, noteDetailMode, templateSections);
      setFormattedNote(clinicalNote);

      let historySaved = true;
      try {
        const redactedNote = redactNames(clinicalNote);
        const pcMatch = clinicalNote.match(/PC[:\s]*\n*-?\s*([^\n]+)/i);
        const consultationTitle = pcMatch?.[1]?.trim().substring(0, 60) || 'Consultation';
        const saved = JSON.parse(localStorage.getItem('consultations') || '[]');
        saved.unshift({ id: Date.now().toString(), title: consultationTitle, transcript: redactedNote, consultation_type: 'face-to-face', created_at: new Date().toISOString() });
        if (saved.length > 50) saved.pop();
        localStorage.setItem('consultations', JSON.stringify(saved));
        setRefreshHistory((prev) => prev + 1);
      } catch {
        historySaved = false;
      }

      toast({
        title: "Note generated",
        ...(historySaved
          ? {}
          : { description: "Note is on screen; sidebar history did not save (e.g. storage blocked)." }),
      });
    } catch (err: any) {
      toast({
        title: "Note generation failed",
        description: err.message || "Check internet and OpenAI key, then use Regenerate.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingNote(false);
    }
  };

  const handleNewSession = () => { hook.clearSession(); setFormattedNote(''); setTemplateSections(null); };
  const handleCopy = () => { navigator.clipboard.writeText(formattedNote || hook.segments.map(s => s.text).join(' ')); toast({ title: "Copied" }); };
  const handleDownload = () => {
    const content = formattedNote || hook.segments.map(seg => `${seg.speaker}: ${seg.text}`).join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `consultation-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const hasContent = hook.segments.length > 0 || formattedNote;
  const hasApiKey = !!getOpenAIKey();

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <HistorySidebar onSelect={setFormattedNote} refreshTrigger={refreshHistory} />
      <div className="flex-1 px-4 py-4">
        <div className="max-w-6xl mx-auto">
          {!hasApiKey && (
            <div className="mb-4 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-lg flex items-center justify-between">
              <div><p className="font-semibold text-amber-900">OpenAI API Key Required</p><p className="text-sm text-amber-700">Add your API key in Settings.</p></div>
              <Link to="/settings" className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg"><Settings className="w-4 h-4" /> Settings</Link>
            </div>
          )}

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Consultation Transcription</h1>
                <div className="flex items-center gap-3 text-gray-600">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${provider === 'deepgram' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {provider === 'deepgram' ? 'Deepgram (Speaker Detection)' : 'Browser (Free)'}
                  </span>
                  <AudioLevelIndicator level={hook.audioLevel} isRecording={hook.isRecording} />
                </div>
              </div>
              <TopRightMenu hasContent={hasContent} formattedNote={formattedNote} onCopy={handleCopy} onDownload={handleDownload} onClear={handleNewSession} />
            </div>
            {hook.isRecording && (
              <div className="mt-3 flex items-center gap-3">
                <Mic className="w-5 h-5 text-red-500 animate-pulse" />
                <span className="text-lg font-mono font-semibold">{formatTime(hook.elapsedTime)}</span>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">{hook.isPaused ? 'Paused' : 'Recording'}</span>
              </div>
            )}
          </div>

          {hook.error && <Alert className="mb-6 border-red-500 bg-red-50"><AlertDescription className="text-red-800">{hook.error}</AlertDescription></Alert>}
          {isGeneratingNote && <Alert className="mb-6 border-green-500 bg-green-50"><AlertDescription className="text-green-800">Generating clinical note...</AlertDescription></Alert>}
          
          <div className="mb-4"><TemplateSelector onApplyTemplate={setTemplateSections} /></div>

          <div className="mb-6 flex items-center gap-3 flex-wrap">
            <TranscriptionControls
              isRecording={hook.isRecording}
              isPaused={hook.isPaused}
              onStart={handleStart}
              onStop={handleStop}
              onPause={hook.pauseRecording}
              onResume={hook.resumeRecording}
              hasPriorSession={hook.segments.length > 0 || !!formattedNote}
            />
            {!hook.isRecording && hasContent && <button onClick={handleNewSession} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium">New Session</button>}
            {!hook.isRecording && hook.segments.length > 0 && <button onClick={() => generateNote()} disabled={isGeneratingNote} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50">{isGeneratingNote ? 'Generating...' : formattedNote ? 'Regenerate' : 'Generate Notes'}</button>}
            <div className="ml-auto flex items-center gap-2 text-sm text-gray-700">
              <label htmlFor="note-detail-mode" className="font-medium">Note detail</label>
              <select
                id="note-detail-mode"
                value={noteDetailMode}
                onChange={(e) => {
                  const next = e.target.value as NoteDetailMode;
                  setNoteDetailMode(next);
                  localStorage.setItem('noteDetail', next);
                }}
                className="px-2 py-1 border rounded-md bg-white"
              >
                <option value="ultrashort">Ultra-short</option>
                <option value="short">Short (default)</option>
                <option value="detailed">Detailed</option>
              </select>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <ImprovedLiveTranscript segments={hook.segments} interimText={hook.interimText} speakers={speakers} isRecording={hook.isRecording} isTranscribing={hook.audioLevel > 10} />
            <FormattedNote note={formattedNote} onEdit={setFormattedNote} />
          </div>
        </div>
      </div>
    </div>
  );
};
