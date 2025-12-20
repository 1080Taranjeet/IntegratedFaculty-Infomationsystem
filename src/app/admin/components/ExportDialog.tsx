'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Checkbox } from '@/app/components/ui/checkbox';
import { Label } from '@/app/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { 
  Download, 
  FileSpreadsheet, 
  FileJson,
  Check,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

interface ExportDialogProps {
  detailed?: boolean;
}

export default function ExportDialog({ detailed = false }: ExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  
  const [exportOptions, setExportOptions] = useState({
    format: 'csv',
    fields: {
      basic: true,
      contact: false,
      qualifications: false,
      publications: false,
      projects: false,
      experience: false,
    },
  });

  const handleExport = async () => {
    try {
      setLoading(true);
      
      // Build query parameters
      const params = new URLSearchParams(searchParams.toString());
      
      // Add selected fields
      const selectedFields = Object.entries(exportOptions.fields)
        .filter(([_, value]) => value)
        .map(([key]) => key);
      
      if (selectedFields.length > 0) {
        params.set('fields', selectedFields.join(','));
      }
      
      params.set('format', exportOptions.format);
      
      // Use fetch API for better error handling
      const response = await fetch(`/api/admin/faculty-profiles/export?${params.toString()}`);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || 'Export failed');
      }
      
      // Get blob data
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Create and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `faculty-profiles-${Date.now()}.${exportOptions.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      window.URL.revokeObjectURL(url);
      
      toast.success('Export completed successfully');
      setOpen(false);
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error(`Failed to export data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = () => {
    const allSelected = Object.values(exportOptions.fields).every(v => v);
    setExportOptions(prev => ({
      ...prev,
      fields: Object.keys(prev.fields).reduce((acc, key) => ({
        ...acc,
        [key]: !allSelected
      }), {} as typeof prev.fields)
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={detailed ? "default" : "outline"}>
          <Download className="h-4 w-4 mr-2" />
          {detailed ? 'Configure Export' : 'Export Data'}
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Export Faculty Data
          </DialogTitle>
          <DialogDescription>
            Select export format and data fields to include in the export
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label>Export Format</Label>
            <RadioGroup
              value={exportOptions.format}
              onValueChanged={(value: 'csv' | 'json') => 
                setExportOptions(prev => ({ ...prev, format: value }))
              }
              className="grid grid-cols-2 gap-2"
            >
              <div>
                <RadioGroupItem
                  value="csv"
                  id="csv"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="csv"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-border bg-bg-secondary p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <FileSpreadsheet className="h-6 w-6 mb-2" />
                  CSV
                  <span className="text-xs text-text-tertiary">Spreadsheet format</span>
                </Label>
              </div>
              
              <div>
                <RadioGroupItem
                  value="json"
                  id="json"
                  className="peer sr-only"
                />
                <Label
                  htmlFor="json"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-border bg-bg-secondary p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <FileJson className="h-6 w-6 mb-2" />
                  JSON
                  <span className="text-xs text-text-tertiary">Structured data</span>
                </Label>
              </div>
            </RadioGroup>
          </div>
          
          {/* Field Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Data Fields to Include</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
              >
                <Check className="h-4 w-4 mr-1" />
                {Object.values(exportOptions.fields).every(v => v) ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
            
            <div className="space-y-2">
              {Object.entries({
                basic: 'Basic Information',
                contact: 'Contact Information',
                qualifications: 'Qualifications',
                publications: 'Publications',
                projects: 'Projects',
                experience: 'Experience'
              }).map(([key, label]) => (
                <div key={key} className="flex items-center space-x-2">
                  <Checkbox
                    id={key}
                    checked={exportOptions.fields[key as keyof typeof exportOptions.fields]}
                    onCheckedChange={(checked) =>
                      setExportOptions(prev => ({
                        ...prev,
                        fields: { ...prev.fields, [key]: !!checked }
                      }))
                    }
                  />
                  <Label htmlFor={key} className="font-medium">
                    {label}
                    <span className="text-text-tertiary text-sm block font-normal">
                      {/* Add descriptions here */}
                    </span>
                  </Label>
                </div>
              ))}
            </div>
          </div>
          
          {/* Export Info */}
          <div className="rounded-lg bg-primary-50 p-3">
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-primary-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-primary-700">Export Information</p>
                <p className="text-primary-600">
                  {Object.values(exportOptions.fields).filter(v => v).length} field(s) selected
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={loading}>
            <Download className="h-4 w-4 mr-2" />
            {loading ? 'Exporting...' : 'Export Data'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}