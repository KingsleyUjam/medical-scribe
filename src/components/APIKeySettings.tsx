import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Check, AlertCircle, ExternalLink, Mic } from 'lucide-react';
import { getOpenAIKey, setOpenAIKey, removeOpenAIKey } from '../utils/openaiDirect';
import { getRevAIKey, setRevAIKey, removeRevAIKey, verifyRevAIKey, getTranscriptionProvider, setTranscriptionProvider } from '../utils/revaiDirect';

export const APIKeySettings = () => {
  const [openaiKey, setOpenaiKeyState] = useState('');
  const [revaiKey, setRevaiKeyState] = useState('');
  const [showOpenAI, setShowOpenAI] = useState(false);
  const [showRevAI, setShowRevAI] = useState(false);
  const [hasOpenAI, setHasOpenAI] = useState(false);
  const [hasRevAI, setHasRevAI] = useState(false);
  const [saving, setSaving] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [provider, setProvider] = useState<'browser' | 'revai'>('browser');

  useEffect(() => {
    if (getOpenAIKey()) { setHasOpenAI(true); setOpenaiKeyState('sk-' + '•'.repeat(40)); }
    if (getRevAIKey()) { setHasRevAI(true); setRevaiKeyState('•'.repeat(40)); }
    setProvider(getTranscriptionProvider());
  }, []);

  const handleSaveOpenAI = async () => {
    if (!openaiKey || openaiKey.includes('•')) { setMessage({ type: 'error', text: 'Enter a valid OpenAI key' }); return; }
    setSaving('openai');
    try {
      const res = await fetch('https://api.openai.com/v1/models', { headers: { 'Authorization': `Bearer ${openaiKey}` }});
      if (!res.ok) throw new Error('Invalid');
      setOpenAIKey(openaiKey);
      setHasOpenAI(true);
      setOpenaiKeyState('sk-' + '•'.repeat(40));
      setMessage({ type: 'success', text: 'OpenAI key saved!' });
    } catch { setMessage({ type: 'error', text: 'Invalid OpenAI key' }); }
    finally { setSaving(''); }
  };

  const handleSaveRevAI = async () => {
    if (!revaiKey || revaiKey.includes('•')) { setMessage({ type: 'error', text: 'Enter a valid Rev AI key' }); return; }
    setSaving('revai');
    const valid = await verifyRevAIKey(revaiKey);
    if (valid) {
      setRevAIKey(revaiKey);
      setHasRevAI(true);
      setRevaiKeyState('•'.repeat(40));
      setMessage({ type: 'success', text: 'Rev AI key saved!' });
    } else { setMessage({ type: 'error', text: 'Invalid Rev AI key' }); }
    setSaving('');
  };

  const handleProviderChange = (p: 'browser' | 'revai') => {
    setProvider(p);
    setTranscriptionProvider(p);
    setMessage({ type: 'success', text: `Transcription: ${p === 'revai' ? 'Rev AI (speaker diarization)' : 'Browser (free)'}` });
  };

  return (
    <div className="space-y-6">
      {/* Transcription Provider Selection */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Mic className="w-5 h-5 text-purple-600" />Transcription Provider</h2>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => handleProviderChange('browser')} className={`p-4 rounded-lg border-2 text-left ${provider === 'browser' ? 'border-purple-600 bg-purple-50' : 'border-gray-200'}`}>
            <div className="font-semibold">Browser (Free)</div>
            <div className="text-sm text-gray-600">Uses Web Speech API. No speaker detection.</div>
          </button>
          <button onClick={() => handleProviderChange('revai')} className={`p-4 rounded-lg border-2 text-left ${provider === 'revai' ? 'border-purple-600 bg-purple-50' : 'border-gray-200'}`}>
            <div className="font-semibold">Rev AI ($0.10/hr)</div>
            <div className="text-sm text-gray-600">Speaker diarization. Better accuracy.</div>
          </button>
        </div>
      </div>

      {/* OpenAI Key */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Key className="w-5 h-5 text-blue-600" />OpenAI API Key (for notes)</h2>
        <p className="text-sm text-gray-600 mb-4">~$0.01/consultation. <a href="https://platform.openai.com/api-keys" target="_blank" className="text-blue-600 hover:underline">Get key</a></p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input type={showOpenAI ? 'text' : 'password'} value={openaiKey} onChange={(e) => setOpenaiKeyState(e.target.value)} placeholder="sk-..." className="w-full px-4 py-2 border rounded-lg" />
            <button onClick={() => setShowOpenAI(!showOpenAI)} className="absolute right-3 top-1/2 -translate-y-1/2">{showOpenAI ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
          </div>
          <button onClick={handleSaveOpenAI} disabled={saving === 'openai'} className="px-4 py-2 bg-blue-600 text-white rounded-lg">{saving === 'openai' ? '...' : 'Save'}</button>
          {hasOpenAI && <button onClick={() => { removeOpenAIKey(); setHasOpenAI(false); setOpenaiKeyState(''); }} className="px-4 py-2 border border-red-300 text-red-600 rounded-lg">Remove</button>}
        </div>
      </div>

      {/* Rev AI Key */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Key className="w-5 h-5 text-green-600" />Rev AI API Key (for transcription)</h2>
        <p className="text-sm text-gray-600 mb-4">$0.10/hour with speaker detection. <a href="https://www.rev.ai/access_token" target="_blank" className="text-green-600 hover:underline">Get key</a></p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input type={showRevAI ? 'text' : 'password'} value={revaiKey} onChange={(e) => setRevaiKeyState(e.target.value)} placeholder="Your Rev AI token" className="w-full px-4 py-2 border rounded-lg" />
            <button onClick={() => setShowRevAI(!showRevAI)} className="absolute right-3 top-1/2 -translate-y-1/2">{showRevAI ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
          </div>
          <button onClick={handleSaveRevAI} disabled={saving === 'revai'} className="px-4 py-2 bg-green-600 text-white rounded-lg">{saving === 'revai' ? '...' : 'Save'}</button>
          {hasRevAI && <button onClick={() => { removeRevAIKey(); setHasRevAI(false); setRevaiKeyState(''); }} className="px-4 py-2 border border-red-300 text-red-600 rounded-lg">Remove</button>}
        </div>
      </div>

      {message && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}{message.text}
        </div>
      )}
    </div>
  );
};
