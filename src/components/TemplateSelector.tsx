import React, { useState, useEffect } from 'react';
import { useToast } from '../hooks/use-toast';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { FileText } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  consultation_type: string;
  sections: any;
}

interface TemplateSelectorProps {
  onApplyTemplate: (sections: any) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({ onApplyTemplate }) => {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const savedTemplates = JSON.parse(localStorage.getItem('note_templates') || '[]');
      setTemplates(savedTemplates);
    } catch (err: any) {
      console.warn('Could not load templates:', err?.message);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    const template = templates.find(t => t.id === selectedId);
    if (template) {
      onApplyTemplate(template.sections);
      toast({ title: "Template applied", description: `Using ${template.name}` });
    }
  };

  // Don't render if loading or no templates
  if (loading || templates.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <FileText className="w-4 h-4 text-gray-600" />
      <Select value={selectedId} onValueChange={setSelectedId}>
        <SelectTrigger className="w-64">
          <SelectValue placeholder="Load template..." />
        </SelectTrigger>
        <SelectContent>
          {templates.map(template => (
            <SelectItem key={template.id} value={template.id}>
              {template.name} - {template.consultation_type}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button onClick={handleApply} disabled={!selectedId} size="sm">
        Apply
      </Button>
    </div>
  );
};
