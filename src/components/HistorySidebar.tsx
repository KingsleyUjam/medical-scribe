import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { FileText, Trash2, Calendar } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

interface Consultation {
  id: string;
  title: string;
  transcript: string;
  created_at: string;
  consultation_type?: string;
}


export const HistorySidebar = ({ onSelect, refreshTrigger }: { onSelect: (transcript: string) => void; refreshTrigger?: number }) => {

  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadConsultations();
  }, [refreshTrigger]);


  const loadConsultations = async () => {
    try {
      console.log('=== LOADING CONSULTATIONS ===');
      
      // Load from localStorage first (works for everyone)
      const localConsultations = JSON.parse(localStorage.getItem('consultations') || '[]');
      console.log(`✅ Loaded ${localConsultations.length} consultations from localStorage`);
      
      const consultationsWithTitles = localConsultations.map((item: any) => ({
        ...item,
        title: item.title || generateTitle(item.transcript)
      }));

      setConsultations(consultationsWithTitles);
      setLoading(false);
      
      // Also try to load from cloud if user is logged in (optional)
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        console.log('✅ User logged in, checking cloud backup:', user.id);
        const { data, error } = await supabase
          .from('transcriptions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          console.log(`✅ Found ${data.length} consultations in cloud`);
          // Merge cloud and local, removing duplicates by title
          const merged = [...consultationsWithTitles];
          data.forEach((cloudItem: any) => {
            if (!merged.find(local => local.title === cloudItem.title)) {
              merged.push({
                ...cloudItem,
                title: cloudItem.title || generateTitle(cloudItem.transcript)
              });
            }
          });
          setConsultations(merged);
        }
      }
    } catch (err) {
      console.error('❌ Exception loading consultations:', err);
      setLoading(false);
    }
  };



  const generateTitle = (transcript: string): string => {
    try {
      // Look for PC (Presenting Complaint) section
      const pcMatch = transcript.match(/PC[:\s]*\n*-?\s*([^\n]+)/i);
      if (pcMatch && pcMatch[1]) {
        const title = pcMatch[1].trim();
        return title.length > 60 ? title.substring(0, 60) + '...' : title;
      }

      // Fallback: look for first patient statement
      const lines = transcript.split('\n');
      const patientLine = lines.find(l => l.toLowerCase().includes('patient:'));
      if (patientLine) {
        const text = patientLine.replace(/patient:/i, '').trim();
        return text.length > 60 ? text.substring(0, 60) + '...' : text;
      }

      // Last resort: use first non-empty line
      const firstLine = lines.find(l => l.trim().length > 0);
      if (firstLine) {
        return firstLine.length > 60 ? firstLine.substring(0, 60) + '...' : firstLine;
      }

      return 'Consultation';
    } catch {
      return 'Consultation';
    }
  };


  const handleDelete = async (id: string) => {
    try {
      // Delete from localStorage
      const localConsultations = JSON.parse(localStorage.getItem('consultations') || '[]');
      const updatedLocal = localConsultations.filter((c: any) => c.id !== id);
      localStorage.setItem('consultations', JSON.stringify(updatedLocal));
      
      // Also delete from cloud if it exists there
      await supabase.from('transcriptions').delete().eq('id', id);
      
      setConsultations(prev => prev.filter(c => c.id !== id));
      toast({ title: 'Deleted successfully' });
    } catch (err) {
      toast({ title: 'Error deleting', variant: 'destructive' });
    }
  };


  return (
    <div className="w-80 bg-white border-r h-screen p-4">
      <h2 className="text-lg font-semibold mb-4">Previous Consultations</h2>
      <ScrollArea className="h-[calc(100vh-100px)]">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : consultations.length === 0 ? (
          <p className="text-gray-500 text-sm">No consultations yet</p>
        ) : (
          <div className="space-y-2">
            {consultations.map((consultation) => (
              <div
                key={consultation.id}
                className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer group transition-colors"
                onClick={() => onSelect(consultation.transcript)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-1">
                      <FileText className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-sm line-clamp-2">{consultation.title}</p>
                        {consultation.consultation_type && (
                          <span className={`text-xs px-1.5 py-0.5 rounded inline-block mt-1 ${
                            consultation.consultation_type === 'telephone' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {consultation.consultation_type === 'telephone' ? '📞 Tel' : '👤 F2F'}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500 ml-6">
                      <Calendar className="w-3 h-3" />
                      {new Date(consultation.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(consultation.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}

          </div>
        )}
      </ScrollArea>
    </div>
  );
};
