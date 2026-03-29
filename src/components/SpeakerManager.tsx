import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Plus, Trash2 } from 'lucide-react';
import { Speaker } from '../types';

interface SpeakerManagerProps {
  speakers: Speaker[];
  onUpdate: (speakers: Speaker[]) => void;
}

export const SpeakerManager: React.FC<SpeakerManagerProps> = ({ speakers, onUpdate }) => {
  const [newSpeakerLabel, setNewSpeakerLabel] = useState('');

  const colors = ['#2C5F8D', '#059669', '#7C3AED', '#DC2626', '#D97706', '#0891B2'];

  const addSpeaker = () => {
    if (!newSpeakerLabel.trim()) return;
    const newSpeaker: Speaker = {
      id: Date.now().toString(),
      label: newSpeakerLabel,
      color: colors[speakers.length % colors.length]
    };
    onUpdate([...speakers, newSpeaker]);
    setNewSpeakerLabel('');
  };

  const removeSpeaker = (id: string) => {
    onUpdate(speakers.filter(s => s.id !== id));
  };

  const updateLabel = (id: string, label: string) => {
    onUpdate(speakers.map(s => s.id === id ? { ...s, label } : s));
  };

  return (
    <Card className="p-4">
      <h3 className="font-semibold mb-3">Speaker Labels</h3>
      <div className="space-y-2 mb-3">
        {speakers.map(speaker => (
          <div key={speaker.id} className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: speaker.color }} />
            <Input
              value={speaker.label}
              onChange={(e) => updateLabel(speaker.id, e.target.value)}
              className="flex-1"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => removeSpeaker(speaker.id)}
              disabled={speakers.length <= 2}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          placeholder="Add speaker..."
          value={newSpeakerLabel}
          onChange={(e) => setNewSpeakerLabel(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addSpeaker()}
        />
        <Button size="sm" onClick={addSpeaker}>
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
};
