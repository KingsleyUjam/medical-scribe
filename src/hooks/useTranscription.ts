import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export const useTranscription = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, updateUsage } = useAuth();

  const uploadAndTranscribe = async (audioBlob: Blob, title?: string) => {
    if (!user) throw new Error('User not authenticated');

    setIsProcessing(true);
    setError(null);

    try {
      const localId = `${user.id}-${Date.now()}`;
      const localRecordings = JSON.parse(localStorage.getItem('local_recordings') || '[]');
      localRecordings.unshift({
        id: localId,
        user_id: user.id,
        title: title || 'Untitled Recording',
        created_at: new Date().toISOString(),
        size: audioBlob.size,
      });
      localStorage.setItem('local_recordings', JSON.stringify(localRecordings.slice(0, 100)));
      updateUsage(1);
      return localId;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  return { uploadAndTranscribe, isProcessing, error };
};
