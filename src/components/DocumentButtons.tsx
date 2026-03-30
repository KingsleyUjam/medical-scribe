import React, { useState } from 'react';
import { FileText, Send, ClipboardList, UserCheck, Copy } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { generateReferral, generateAdviceGuidance, generateDischargeSummary, generateClinicSummary } from '../utils/documentGenerators';

interface Props {
  transcript: string;
  disabled?: boolean;
}

export const DocumentButtons = ({ transcript, disabled }: Props) => {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = useState(false);
  const [previewContent, setPreviewContent] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [specialty, setSpecialty] = useState('');
  const [showSpecialtyDialog, setShowSpecialtyDialog] = useState(false);
  const [pendingDocType, setPendingDocType] = useState('');

  const specialties = [
    'Cardiology',
    'Dermatology',
    'Endocrinology',
    'ENT',
    'Gastroenterology',
    'General Surgery',
    'Memory clinic',
    'MSK',
    'Neurology',
    'Ophthalmology',
    'Orthopaedics',
    'Paediatrics',
    'Psychiatry',
    'Respiratory',
    'Urology',
  ];

  const generateDocument = async (type: string, selectedSpecialty?: string) => {
    setIsGenerating(true);
    try {
      let content = '';
      let title = '';
      const doctorName = 'Dr K Ujam';

      switch(type) {
        case 'referral':
          title = 'Referral Letter';
          content = await generateReferral(transcript, selectedSpecialty || '', doctorName);
          break;
        case 'advice':
          title = 'Advice & Guidance';
          content = await generateAdviceGuidance(transcript, selectedSpecialty || '', doctorName);
          break;
        case 'discharge':
          title = 'Discharge Summary';
          content = await generateDischargeSummary(transcript, doctorName);
          break;
        case 'clinic':
          title = 'Clinic Summary';
          content = await generateClinicSummary(transcript, doctorName);
          break;
      }

      setPreviewTitle(title);
      setPreviewContent(content);
      setShowPreview(true);
      toast({ title: `${title} generated` });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDocumentClick = (type: string) => {
    if (type === 'referral' || type === 'advice') {
      setPendingDocType(type);
      setShowSpecialtyDialog(true);
    } else {
      generateDocument(type);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(previewContent);
    toast({ title: 'Copied' });
  };

  return (
    <>
      <Button onClick={() => handleDocumentClick('referral')} disabled={disabled || isGenerating} variant="outline" size="sm">
        <Send className="w-4 h-4 mr-2" /> Referral
      </Button>
      <Button onClick={() => handleDocumentClick('advice')} disabled={disabled || isGenerating} variant="outline" size="sm">
        <FileText className="w-4 h-4 mr-2" /> A&G
      </Button>
      <Button onClick={() => handleDocumentClick('discharge')} disabled={disabled || isGenerating} variant="outline" size="sm">
        <ClipboardList className="w-4 h-4 mr-2" /> Discharge
      </Button>
      <Button onClick={() => handleDocumentClick('clinic')} disabled={disabled || isGenerating} variant="outline" size="sm">
        <UserCheck className="w-4 h-4 mr-2" /> Clinic
      </Button>

      <Dialog open={showSpecialtyDialog} onOpenChange={setShowSpecialtyDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Select Specialty</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <Select value={specialty} onValueChange={setSpecialty}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose specialty..." />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {specialties.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button onClick={() => { setShowSpecialtyDialog(false); generateDocument(pendingDocType, specialty); }} disabled={!specialty}>Continue</Button>
              <Button variant="outline" onClick={() => setShowSpecialtyDialog(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{previewTitle}</DialogTitle></DialogHeader>
          <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded-lg border mt-4">{previewContent}</pre>
          <div className="mt-4 flex gap-2">
            <Button onClick={copyToClipboard}><Copy className="w-4 h-4 mr-2" /> Copy</Button>
            <Button variant="outline" onClick={() => setShowPreview(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
