import { useState } from 'react';
import { supabase } from '../lib/supabase';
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
      // Upload audio to Supabase storage
      const fileName = `${user.id}/${Date.now()}.webm`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('audio-files')
        .upload(fileName, audioBlob);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('audio-files')
        .getPublicUrl(fileName);

      // Create transcription record
      const { data: transcription, error: dbError } = await supabase
        .from('transcriptions')
        .insert({
          user_id: user.id,
          title: title || 'Untitled Recording',
          audio_url: publicUrl,
          status: 'processing',
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Submit to AssemblyAI
      const { data: aiData, error: aiError } = await supabase.functions.invoke('transcribe-audio', {
        body: { audioUrl: publicUrl },
      });

      if (aiError) throw aiError;

      // Poll for completion (in real app, use webhooks)
      const transcriptId = aiData.id;
      await pollTranscription(transcriptId, transcription.id);

      return transcription.id;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  const pollTranscription = async (assemblyId: string, transcriptionId: string) => {
    // Simplified polling - in production use webhooks
    const maxAttempts = 60;
    let attempts = 0;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Check status (would call AssemblyAI API)
      // For now, just update after delay
      if (attempts === 3) {
        await supabase.from('transcriptions').update({
          status: 'completed',
          transcript_text: 'Transcription completed successfully',
          duration_minutes: 2.5,
        }).eq('id', transcriptionId);
        
        updateUsage(2.5);
        break;
      }
      attempts++;
    }
  };

  return { uploadAndTranscribe, isProcessing, error };
};
