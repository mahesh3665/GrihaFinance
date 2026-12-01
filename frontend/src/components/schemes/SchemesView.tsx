import React, { useState, useEffect } from 'react';
import {
  Landmark,
  Search,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { Skeleton } from '../ui/Skeleton';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { GovernmentScheme, UserSavedScheme } from '../../types';
import { SchemeDetailModal } from './SchemeDetailModal';

const CATEGORIES = [
  'ALL',
  'Housing',
  'Women & Children',
  'Healthcare',
  'Household Savings',
  'Retirement & Pension',
  'Small Business / MSME',
  'Agriculture & Rural',
];

export const SchemesView: React.FC = () => {
  const { showToast } = useToast();
  const [schemes, setSchemes] = useState<GovernmentScheme[]>([]);
  const [savedSchemes, setSavedSchemes] = useState<UserSavedScheme[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewOnlySaved, setViewOnlySaved] = useState<boolean>(false);

  // Detail Modal
  const [selectedScheme, setSelectedScheme] = useState<GovernmentScheme | null>(null);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const [allRes, savedRes] = await Promise.all([
        api.getSchemes({ search: searchQuery, category: selectedCategory }),
        api.getSavedSchemes().catch(() => ({ success: false, savedSchemes: [] })),
      ]);

      if (allRes.success) {
        setSchemes(allRes.schemes);
      }
      if (savedRes.success) {
        setSavedSchemes(savedRes.savedSchemes);
      }
    } catch (err: any) {
      console.error('Fetch schemes error:', err);
      showToast('error', err.message || 'Unable to load government schemes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [selectedCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes();
  };

  const getSavedItem = (schemeId: string) => {
    return savedSchemes.find((s) => s.schemeId === schemeId);
  };

  const handleToggleBookmarkQuick = async (scheme: GovernmentScheme) => {
    const saved = getSavedItem(scheme.id);
    try {
      if (saved) {
        await api.removeSavedScheme(scheme.id);
        showToast('info', `Removed "${scheme.name}" from bookmarks.`);
      } else {
        await api.saveScheme(scheme.id, { status: 'EXPLORING' });
        showToast('success', `Bookmarked "${scheme.name}" for your household.`);
      }
      fetchSchemes();
    } catch (err: any) {
      console.error('Toggle bookmark error:', err);
      showToast('error', err.message || 'Failed to update bookmark.');
    }
  };

  const displayedSchemes = viewOnlySaved
    ? schemes.filter((s) => savedSchemes.some((saved) => saved.schemeId === s.id))
    : schemes;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gf-text tracking-tight">
            Government Schemes Directory
          </h1>
          <p className="text-xs sm:text-sm text-gf-text-secondary mt-1">
            Searchable welfare programs, credit-linked subsidies, small savings accounts, and citizen assistance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={viewOnlySaved ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setViewOnlySaved(!viewOnlySaved)}
            icon={<Bookmark className="w-4 h-4" />}
          >
            My Household Bookmarks ({savedSchemes.length})
          </Button>
        </div>
      </div>

      {/* Prominent Educational Prototype Notice */}
      <Alert
        type="warning"
        title="Educational Prototype Notice & Verification Guidance"
      >
        GrihaFinance provides educational sample summaries of welfare programs to help households explore potential opportunities. This platform does not connect directly to statutory databases or banks. Always confirm the latest notification terms, gazette rules, and state eligibility guidelines at the official source portals linked on each card.
      </Alert>

      {/* Search and Category Filter Pills */}
      <div className="space-y-3 animate-fade-up" style={{ animationDelay: '60ms' }}>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1 group">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gf-text-secondary transition-colors group-focus-within:text-gf-accent" />
            <input
              type="text"
              placeholder="Search by scheme name, benefits, or purpose (e.g. solar, housing, pension, girl child)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent bg-gf-secondary text-gf-text placeholder:text-gf-text-secondary/75"
            />
          </div>
          <Button type="submit" variant="primary" size="sm">
            Search
          </Button>
        </form>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-gf-card border border-gf-border text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Schemes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-4 animate-fade-up"
              style={{ animationDelay: `${i * 55}ms` }}
            >
              <div className="flex justify-between">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-8 w-8" rounded="xl" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-16 w-full" rounded="xl" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : displayedSchemes.length === 0 ? (
        <div className="text-center py-16 bg-gf-card rounded-2xl border border-gf-border p-8 animate-fade-up shadow-card">
          <Landmark className="w-12 h-12 text-gf-text-secondary/60 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gf-text">No schemes found matching your criteria</h3>
          <p className="text-xs text-gf-text-secondary max-w-sm mx-auto mt-1 mb-4 leading-relaxed">
            {viewOnlySaved
              ? 'You have not bookmarked any schemes for your household yet.'
              : 'Try clearing the search query or selecting "All Categories".'}
          </p>
          {viewOnlySaved && (
            <Button variant="outline" size="sm" onClick={() => setViewOnlySaved(false)}>
              Browse All Schemes
            </Button>
          )}
        </div>
      ) : (
        <div
          key={`${selectedCategory}-${viewOnlySaved}`}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6"
        >
          {displayedSchemes.map((s, idx) => {
            const saved = getSavedItem(s.id);
            const isSaved = !!saved;

            return (
              <Card
                key={s.id}
                hoverable
                className="flex flex-col justify-between overflow-hidden animate-fade-up"
                style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
              >
                <CardHeader className="pb-3 border-b border-gf-border">
                  <div className="space-y-1 pr-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="emerald" size="sm">
                        {s.category}
                      </Badge>
                      <Badge variant="neutral" size="sm">
                        {s.sponsor}
                      </Badge>
                    </div>
                    <CardTitle className="text-base sm:text-lg leading-tight mt-1 text-gf-text">
                      {s.name}
                    </CardTitle>
                  </div>

                  <button
                    onClick={() => handleToggleBookmarkQuick(s)}
                    className={`p-2 rounded-xl transition-all duration-150 hover:scale-105 active:scale-95 ${
                      isSaved
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-500/25'
                        : 'bg-gf-muted text-gf-text-secondary hover:text-gf-text hover:bg-gf-border/60'
                    }`}
                    title={isSaved ? 'Bookmarked' : 'Bookmark Scheme'}
                  >
                    {isSaved ? (
                      <BookmarkCheck key="saved" className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-success-pop" />
                    ) : (
                      <Bookmark key="unsaved" className="w-4 h-4" />
                    )}
                  </button>
                </CardHeader>

                <CardContent className="space-y-3.5 pt-4">
                  <p className="text-xs text-gf-text-secondary leading-relaxed line-clamp-2">
                    {s.shortDescription}
                  </p>

                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-xs text-emerald-950 dark:text-emerald-100">
                    <span className="font-bold block text-emerald-900 dark:text-emerald-200 mb-0.5">
                      Key Benefit:
                    </span>
                    <p className="leading-snug">{s.benefits}</p>
                  </div>

                  <div className="text-xs text-gf-text-secondary">
                    <span className="font-bold text-gf-text block mb-0.5">Eligibility Summary:</span>
                    <p className="leading-relaxed line-clamp-2">{s.eligibilitySummary}</p>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-gf-text-secondary pt-1">
                    <span className="flex items-center gap-1 font-medium">
                      <FileText className="w-3.5 h-3.5 text-gf-text-secondary" />
                      {s.requiredDocuments.length} Required Documents
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      {s.eligibilityCriteria.length} Criteria Items
                    </span>
                  </div>

                  {isSaved && (
                    <div className="p-2.5 rounded-lg bg-gf-muted/80 border border-gf-border text-xs flex items-center justify-between animate-fade-in">
                      <span className="text-gf-text-secondary font-medium">Household Tracker:</span>
                      <span className="font-bold text-emerald-800 dark:text-emerald-300 bg-gf-card px-2 py-0.5 rounded border border-gf-border">
                        {saved.status}
                      </span>
                    </div>
                  )}
                </CardContent>

                <div className="px-5 sm:px-6 py-3.5 border-t border-gf-border bg-gf-muted/40 rounded-b-2xl flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedScheme(s);
                      setModalOpen(true);
                    }}
                    className="text-xs"
                  >
                    View Checklist & Docs
                  </Button>

                  <a
                    href={s.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gf-text-secondary hover:text-gf-accent transition-colors"
                  >
                    Official Portal <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Scheme Detail Modal */}
      <SchemeDetailModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        scheme={selectedScheme}
        savedItem={selectedScheme ? getSavedItem(selectedScheme.id) : null}
        onBookmarkChange={() => fetchSchemes()}
      />
    </div>
  );
};
