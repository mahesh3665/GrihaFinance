import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { GovernmentScheme, UserSavedScheme } from '../../types';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  ExternalLink,
  CheckCircle2,
  FileText,
  Bookmark,
  BookmarkCheck,
  ShieldAlert,
} from 'lucide-react';

interface SchemeDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: GovernmentScheme | null;
  savedItem?: UserSavedScheme | null;
  onBookmarkChange: () => void;
}

export const SchemeDetailModal: React.FC<SchemeDetailModalProps> = ({
  isOpen,
  onClose,
  scheme,
  savedItem,
  onBookmarkChange,
}) => {
  const { showToast } = useToast();
  const [status, setStatus] = useState<'EXPLORING' | 'APPLIED' | 'BENEFITING'>(
    savedItem?.status || 'EXPLORING'
  );
  const [notes, setNotes] = useState<string>(savedItem?.notes || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStatus(savedItem?.status || 'EXPLORING');
      setNotes(savedItem?.notes || '');
      setSaving(false);
    }
  }, [isOpen, savedItem, scheme]);

  if (!scheme) return null;

  const isSaved = !!savedItem;

  const handleToggleBookmark = async () => {
    setSaving(true);
    try {
      if (isSaved) {
        await api.removeSavedScheme(scheme.id);
        showToast('info', `Removed "${scheme.name}" from household bookmarks.`);
      } else {
        await api.saveScheme(scheme.id, { status, notes });
        showToast('success', `Bookmarked "${scheme.name}".`);
      }
      onBookmarkChange();
    } catch (err: any) {
      console.error('Bookmark error:', err);
      showToast('error', err.message || 'Failed to update bookmark.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateNotes = async () => {
    setSaving(true);
    try {
      await api.saveScheme(scheme.id, { status, notes });
      showToast('success', 'Tracker status and notes saved.');
      onBookmarkChange();
    } catch (err: any) {
      console.error('Save notes error:', err);
      showToast('error', err.message || 'Failed to save tracker notes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={scheme.name}
      description={scheme.sponsor}
      maxWidth="2xl"
    >
      <div className="space-y-5">
        {/* Educational Prototype Notice */}
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5 animate-fade-up">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold text-amber-900 dark:text-amber-200">Prototype Notice:</span> This information is compiled from public notices for educational discovery. Do not treat as verified government guidance. Gazette criteria and state implementation rules may vary.
          </p>
        </div>

        {/* Category & Official Link */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gf-border">
          <div className="flex items-center gap-2">
            <Badge variant="emerald" size="md">
              {scheme.category}
            </Badge>
            <Badge variant="neutral" size="md">
              {scheme.sponsor}
            </Badge>
          </div>

          <a
            href={scheme.officialSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 transition-all duration-150 active:scale-95"
          >
            Visit Official Portal <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Purpose */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary mb-1">
            Program Objective & Purpose
          </h4>
          <p className="text-sm text-gf-text leading-relaxed bg-gf-muted/60 p-3.5 rounded-xl border border-gf-border">
            {scheme.purpose}
          </p>
        </div>

        {/* Financial Benefits */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary mb-1">
            Financial Assistance & Benefits
          </h4>
          <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-sm text-emerald-950 dark:text-emerald-100 font-medium">
            {scheme.benefits}
          </div>
        </div>

        {/* Eligibility Criteria Checklist */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary mb-2">
            Eligibility Checklist (Summary)
          </h4>
          <ul className="space-y-2">
            {scheme.eligibilityCriteria.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-gf-text animate-fade-up"
                style={{ animationDelay: `${idx * 35}ms` }}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Required Documents */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary mb-2">
            Standard Documentation Required
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {scheme.requiredDocuments.map((doc, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-gf-muted/60 border border-gf-border text-xs text-gf-text"
              >
                <FileText className="w-3.5 h-3.5 text-gf-text-secondary shrink-0" />
                <span className="truncate">{doc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Household Bookmark Section */}
        <div className="pt-4 border-t border-gf-border space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
              Household Scheme Tracker
            </h4>
            <Button
              variant={isSaved ? 'outline' : 'primary'}
              size="sm"
              onClick={handleToggleBookmark}
              isLoading={saving}
              icon={
                isSaved ? (
                  <BookmarkCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )
              }
            >
              {isSaved ? 'Bookmarked for Household' : 'Bookmark Scheme'}
            </Button>
          </div>

          <div
            className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSaved ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <div className="p-3.5 rounded-xl bg-gf-muted/60 border border-gf-border space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gf-text mb-1">
                      Application / Interest Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                    >
                      <option value="EXPLORING">Exploring / Reviewing Requirements</option>
                      <option value="APPLIED">Applied / In Verification</option>
                      <option value="BENEFITING">Active Beneficiary</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gf-text mb-1">
                      Household Private Notes
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Visited post office, gathered Aadhaar copies"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text placeholder:text-gf-text-secondary/75 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" onClick={handleUpdateNotes} isLoading={saving} className="text-xs">
                    Save Tracker Notes
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
