import React, { useState } from 'react';
import { Mic, Type, Upload } from 'lucide-react';

interface Props {
  onTextSubmit: (text: string) => void;
  onAudioUpload: (file: File) => void;
}

export const InputModes = ({ onTextSubmit, onAudioUpload }: Props) => {
  const [mode, setMode] = useState<'live' | 'text' | 'audio'>('live');
  const [text, setText] = useState('');

  const handleTextSubmit = () => {
    if (text.trim()) {
      onTextSubmit(text);
      setText('');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onAudioUpload(file);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex gap-2 mb-4">
        {[
          { id: 'live' as const, label: 'Live Recording', icon: Mic },
          { id: 'text' as const, label: 'Text Input', icon: Type },
          { id: 'audio' as const, label: 'Upload Audio', icon: Upload },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
              mode === id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {mode === 'text' && (
        <div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste consultation text here..."
            className="w-full h-32 p-3 border rounded-lg mb-2"
          />
          <button onClick={handleTextSubmit} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Process Text
          </button>
        </div>
      )}

      {mode === 'audio' && (
        <div>
          <input type="file" accept="audio/*" onChange={handleFileChange} className="w-full" />
        </div>
      )}
    </div>
  );
};
