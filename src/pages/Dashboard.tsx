import React, { useState, useEffect } from 'react';
import { TranscriptionControls } from '../components/TranscriptionControls';
import { LiveTranscript } from '../components/LiveTranscript';
import { FormattedNote } from '../components/FormattedNote';
import { DocumentButtons } from '../components/DocumentButtons';
import { InputModes } from '../components/InputModes';
import { UsageTracker } from '../components/UsageTracker';
import { Disclaimer } from '../components/Disclaimer';
import { FeedbackModal } from '../components/FeedbackModal';
import { useAuth } from '../context/AuthContext';
import { formatClinicalNote } from '../utils/formatClinicalNote';
import { Speaker } from '../types';


export const Dashboard = () => {
  const { user, updateUsage } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [formattedNote, setFormattedNote] = useState('');
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [speakers] = useState<Speaker[]>([
    { id: '1', label: 'Doctor', color: '#2C5F8D' },
    { id: '2', label: 'Patient', color: '#059669' },
    { id: '3', label: 'Speaker 3', color: '#7C3AED' },
  ]);

  // Check if user reached 500 minutes and hasn't given feedback
  useEffect(() => {
    if (user && user.tier === 'free' && user.minutesUsed >= 500 && !feedbackGiven) {
      setShowFeedbackModal(true);
    }
  }, [user?.minutesUsed, feedbackGiven]);


  const handleStart = async () => {
    // Request microphone permission
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      // Mock transcription
      setTimeout(() => {
        setTranscript('Patient: I have been experiencing chest pain for the past two days.\nDoctor: Can you describe the pain? Is it sharp or dull?');
      }, 2000);
    } catch (err) {
      alert('Microphone access denied. Please allow microphone access in your browser settings.');
    }
  };

  const handleStop = () => {
    setIsRecording(false);
    setIsPaused(false);
    const formatted = formatClinicalNote(transcript);
    setFormattedNote(formatted);
    updateUsage(5); // Mock: 5 minutes used
  };

  const handlePause = () => setIsPaused(true);
  const handleResume = () => setIsPaused(false);

  const handleDocumentGenerate = (type: string) => {
    alert(`Generating ${type}... (Pro feature - requires OpenAI API integration)`);
  };

  const handleFeedbackSubmit = () => {
    setFeedbackGiven(true);
    alert('Thank you for your feedback! Your free trial will continue.');
  };


  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Clinical Scribe</h1>
          <p className="text-gray-600">Document consultations efficiently with AI-powered transcription</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <InputModes
              onTextSubmit={(text) => setTranscript(text)}
              onAudioUpload={(file) => alert('Audio upload feature requires backend integration')}
            />
          </div>
          <UsageTracker
            minutesUsed={user.minutesUsed}
            minutesAllowed={user.minutesAllowed}
            tier={user.tier}
          />
        </div>

        <Disclaimer />

        <div className="mb-6">
          <TranscriptionControls
            isRecording={isRecording}
            isPaused={isPaused}
            onStart={handleStart}
            onStop={handleStop}
            onPause={handlePause}
            onResume={handleResume}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <LiveTranscript transcript={transcript} speakers={speakers} isRecording={isRecording} />
          <FormattedNote note={formattedNote} onEdit={setFormattedNote} />
        </div>

        <DocumentButtons
          onGenerate={handleDocumentGenerate}
          isPro={user.tier === 'pro'}
          disabled={!formattedNote}
        />

        <FeedbackModal
          isOpen={showFeedbackModal}
          onClose={() => setShowFeedbackModal(false)}
          onSubmit={handleFeedbackSubmit}
        />
      </div>
    </div>

  );
};
