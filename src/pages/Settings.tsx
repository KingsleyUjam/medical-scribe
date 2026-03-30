import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Save, Shield, Trash2, Download, Upload, ArrowLeft, Home } from 'lucide-react';
import { APIKeySettings } from '../components/APIKeySettings';
import { Button } from '../components/ui/button';

export const Settings = () => {
  const importFileRef = useRef<HTMLInputElement | null>(null);
  const [noteDetail, setNoteDetail] = useState('short');
  const [autoDelete, setAutoDelete] = useState(30);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load local settings
    const savedDetail = localStorage.getItem('noteDetail');
    if (savedDetail) setNoteDetail(savedDetail);
    
    const savedAutoDelete = localStorage.getItem('autoDeleteDays');
    if (savedAutoDelete) setAutoDelete(Number(savedAutoDelete));
    
  }, []);

  const handleSaveLocal = () => {
    localStorage.setItem('noteDetail', noteDetail);
    localStorage.setItem('autoDeleteDays', String(autoDelete));
    alert('Settings saved!');
  };

  const clearLocalData = () => {
    if (confirm('Delete all locally saved consultations? This cannot be undone.')) {
      localStorage.removeItem('consultations');
      alert('Local data cleared');
    }
  };

  const exportLocalBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      appVersion: 'local-backup-v1',
      consultations: JSON.parse(localStorage.getItem('consultations') || '[]'),
      templates: JSON.parse(localStorage.getItem('note_templates') || '[]'),
      preferences: {
        noteDetail: localStorage.getItem('noteDetail') || 'short',
        autoDeleteDays: localStorage.getItem('autoDeleteDays') || '30',
        transcriptionProvider: localStorage.getItem('transcription_provider') || 'deepgram',
      },
    };

    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().replace(/[:.]/g, '-');
    a.href = url;
    a.download = `medical-scribe-backup-${date}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const triggerImportBackup = () => {
    importFileRef.current?.click();
  };

  const handleImportBackup: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed.consultations)) {
        localStorage.setItem('consultations', JSON.stringify(parsed.consultations));
      }
      if (Array.isArray(parsed.templates)) {
        localStorage.setItem('note_templates', JSON.stringify(parsed.templates));
      }
      if (parsed.preferences && typeof parsed.preferences === 'object') {
        if (typeof parsed.preferences.noteDetail === 'string') {
          const normalized =
            parsed.preferences.noteDetail === 'summary'
              ? 'short'
              : parsed.preferences.noteDetail;
          if (['ultrashort', 'short', 'detailed'].includes(normalized)) {
            localStorage.setItem('noteDetail', normalized);
            setNoteDetail(normalized);
          }
        }
        if (typeof parsed.preferences.autoDeleteDays === 'string' || typeof parsed.preferences.autoDeleteDays === 'number') {
          localStorage.setItem('autoDeleteDays', String(parsed.preferences.autoDeleteDays));
          setAutoDelete(Number(parsed.preferences.autoDeleteDays));
        }
        if (parsed.preferences.transcriptionProvider === 'browser' || parsed.preferences.transcriptionProvider === 'deepgram') {
          localStorage.setItem('transcription_provider', parsed.preferences.transcriptionProvider);
        }
      }

      alert('Backup imported successfully.');
    } catch {
      alert('Invalid backup file. Please select a valid JSON backup.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <Button variant="ghost" asChild className="mb-4 -ml-2">
          <Link to="/" className="flex items-center gap-2 text-gray-700 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4" />
            <Home className="w-4 h-4" />
            Back to home
          </Link>
        </Button>
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Settings</h1>

        <div className="space-y-6">
          {/* API Key Settings - Most Important */}
          <APIKeySettings />

          {/* Clinical Note Preferences */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4">Clinical Note Preferences</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Note Detail Level</label>
              <select
                value={noteDetail}
                onChange={(e) => setNoteDetail(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="ultrashort">Ultra-short (&lt;= 1/2 page)</option>
                <option value="short">Short (1/2 - 2/3 page)</option>
                <option value="detailed">Detailed (1+ page)</option>
              </select>
            </div>
          </div>

          {/* Privacy & Data */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" /> Privacy & Data
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Your data stays on your device.</strong> Transcripts and notes are stored in your browser's local storage. 
                  Only the transcript text is sent to OpenAI for note generation.
                </p>
              </div>
              <button
                onClick={clearLocalData}
                className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" /> Clear All Local Data
              </button>
              <button
                onClick={exportLocalBackup}
                className="flex items-center gap-2 px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50"
              >
                <Download className="w-4 h-4" /> Export Local Backup
              </button>
              <button
                onClick={triggerImportBackup}
                className="flex items-center gap-2 px-4 py-2 border border-indigo-300 text-indigo-700 rounded-lg hover:bg-indigo-50"
              >
                <Upload className="w-4 h-4" /> Import Local Backup
              </button>
              <input
                ref={importFileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleImportBackup}
              />
            </div>
          </div>

          <button
            onClick={handleSaveLocal}
            disabled={saving}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
