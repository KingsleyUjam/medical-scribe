import React, { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';

interface Props {
  note: string;
  onEdit: (newNote: string) => void;
}

export const FormattedNote = ({ note, onEdit }: Props) => {
  const [copied, setCopied] = useState(false);
  const [editedNote, setEditedNote] = useState(note);

  useEffect(() => {
    setEditedNote(note);
  }, [note]);

  const handleCopy = () => {
    navigator.clipboard.writeText(editedNote);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChange = (value: string) => {
    setEditedNote(value);
    onEdit(value);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Clinical Note</h3>
        <div className="flex gap-2">
          {editedNote && (
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1 transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Note'}
            </button>
          )}
        </div>
      </div>

      {editedNote ? (
        <textarea
          value={editedNote}
          onChange={(e) => handleChange(e.target.value)}
          className="flex-1 w-full p-4 border rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none overflow-y-auto"
          style={{ minHeight: '500px' }}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 border-2 border-dashed rounded-lg" style={{ minHeight: '500px' }}>
          Clinical note will appear here after stopping transcription...
        </div>
      )}
    </div>
  );
};
