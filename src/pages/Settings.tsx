import React, { useState, useEffect } from 'react';
import { Save, User, Shield, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { APIKeySettings } from '../components/APIKeySettings';

export const Settings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [noteDetail, setNoteDetail] = useState('summary');
  const [autoDelete, setAutoDelete] = useState(30);
  const [fullName, setFullName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load local settings
    const savedDetail = localStorage.getItem('noteDetail');
    if (savedDetail) setNoteDetail(savedDetail);
    
    const savedAutoDelete = localStorage.getItem('autoDeleteDays');
    if (savedAutoDelete) setAutoDelete(Number(savedAutoDelete));
    
    // Load user settings if logged in
    if (user) loadUserSettings();
  }, [user]);

  const loadUserSettings = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('users')
        .select('full_name, auto_delete_days')
        .eq('id', user.id)
        .single();
      
      if (data) {
        setFullName(data.full_name || '');
        setAutoDelete(data.auto_delete_days || 30);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSaveLocal = () => {
    localStorage.setItem('noteDetail', noteDetail);
    localStorage.setItem('autoDeleteDays', String(autoDelete));
    alert('Settings saved!');
  };

  const handleSaveUser = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await supabase.from('users').update({
        full_name: fullName,
        auto_delete_days: autoDelete
      }).eq('id', user.id);
      alert('Settings saved!');
    } catch (error) {
      alert('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const clearLocalData = () => {
    if (confirm('Delete all locally saved consultations? This cannot be undone.')) {
      localStorage.removeItem('consultations');
      alert('Local data cleared');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Settings</h1>

        <div className="space-y-6">
          {/* API Key Settings - Most Important */}
          <APIKeySettings />

          {/* Account Info - Only if logged in */}
          {user && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <User className="w-5 h-5" /> Account
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-2 border rounded-lg bg-gray-50 text-gray-500"
                  />
                </div>
              </div>
            </div>
          )}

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
                <option value="summary">Summary (½ - ¾ page)</option>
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
            </div>
          </div>

          <button
            onClick={user ? handleSaveUser : handleSaveLocal}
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
