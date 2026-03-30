import React, { useState, useEffect } from 'react';
import { useToast } from '../hooks/use-toast';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Edit, Trash2, FileText, AlertCircle } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  consultation_type: string;
  sections: any;
}

interface TemplateLibraryProps {
  onApplyTemplate: (template: Template) => void;
}

const CONSULTATION_TYPES = [
  'Diabetes Review', 'Asthma Follow-up', 'Hypertension Review',
  'New Patient Assessment', 'Annual Health Check', 'Mental Health Review',
  'Medication Review', 'Post-Operative Review', 'Chronic Pain Review', 'Other'
];

const defaultSections = {
  pc: '', hpc: '', pmhx: '', dhx: '', allergy: '',
  shx: '', fhx: '', ros: '', exam: '', objective: '', assessment: '', plan: ''
};

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({ onApplyTemplate }) => {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '', description: '', consultation_type: '', sections: { ...defaultSections }
  });

  useEffect(() => { loadTemplates(); }, []);

  const saveTemplates = (nextTemplates: Template[]) => {
    localStorage.setItem('note_templates', JSON.stringify(nextTemplates));
    setTemplates(nextTemplates);
  };

  const loadTemplates = async () => {
    try {
      setLoading(true);
      setError(null);
      const savedTemplates = JSON.parse(localStorage.getItem('note_templates') || '[]');
      setTemplates(savedTemplates);
    } catch (err: any) {
      console.warn('Could not load templates:', err?.message);
      setError('Could not load local templates');
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (editingTemplate) {
        const nextTemplates = templates.map((template) =>
          template.id === editingTemplate.id ? { ...template, ...formData } : template
        );
        saveTemplates(nextTemplates);
        toast({ title: "Template updated" });
      } else {
        const nextTemplates = [
          {
            id: crypto.randomUUID(),
            ...formData,
          },
          ...templates,
        ];
        saveTemplates(nextTemplates);
        toast({ title: "Template created" });
      }
      handleClose();
    } catch (err: any) {
      toast({ title: "Error saving", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    try {
      const nextTemplates = templates.filter((template) => template.id !== id);
      saveTemplates(nextTemplates);
      toast({ title: "Template deleted" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingTemplate(null);
    setFormData({ name: '', description: '', consultation_type: '', sections: { ...defaultSections } });
  };

  const openEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({ name: template.name, description: template.description,
      consultation_type: template.consultation_type, sections: template.sections });
    setIsOpen(true);
  };

  if (loading) return <div className="text-center py-4 text-gray-500">Loading templates...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Template Library</h3>
        <Button onClick={() => setIsOpen(true)} size="sm" disabled={!!error}>
          <Plus className="w-4 h-4 mr-2" />New Template
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 mb-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
          <AlertCircle className="w-4 h-4" /><span className="text-sm">{error}</span>
        </div>
      )}

      {!error && templates.length === 0 && (
        <p className="text-gray-500 text-center py-8">No templates yet. Create one to get started!</p>
      )}

      <div className="grid gap-3">
        {templates.map(template => (
          <div key={template.id} className="p-4 border rounded-lg bg-white hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <h4 className="font-semibold">{template.name}</h4>
                </div>
                <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                  {template.consultation_type}
                </span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => onApplyTemplate(template)}>Apply</Button>
                <Button size="sm" variant="ghost" onClick={() => openEdit(template)}><Edit className="w-4 h-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(template.id)}><Trash2 className="w-4 h-4 text-red-600" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingTemplate ? 'Edit' : 'Create'} Template</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Name</Label><Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., Diabetes Review" /></div>
            <div><Label>Description</Label><Input value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} /></div>
            <div><Label>Type</Label>
              <Select value={formData.consultation_type} onValueChange={v => setFormData({ ...formData, consultation_type: v })}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>{CONSULTATION_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={handleClose}>Cancel</Button><Button onClick={handleSave}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
