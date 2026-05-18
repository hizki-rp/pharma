import { useEffect, useState, useCallback } from 'react';
import {
  Search, BookOpen, Plus, Filter, X, ChevronDown, Check, Tag
} from 'lucide-react';
import { referenceAPI } from '../services/api';
import type { ReferenceMedicine } from '../types';

const DOSAGE_FORM_COLORS: Record<string, string> = {
  'Tablet':      'bg-blue-100 text-blue-700',
  'Capsule':     'bg-purple-100 text-purple-700',
  'Syrup':       'bg-emerald-100 text-emerald-700',
  'Suspension':  'bg-teal-100 text-teal-700',
  'Injection':   'bg-red-100 text-red-700',
  'Infusion':    'bg-orange-100 text-orange-700',
  'Cream':       'bg-pink-100 text-pink-700',
  'Ointment':    'bg-rose-100 text-rose-700',
  'Eye Drops':   'bg-cyan-100 text-cyan-700',
  'Eye Ointment':'bg-sky-100 text-sky-700',
  'Inhaler':     'bg-indigo-100 text-indigo-700',
  'Lotion':      'bg-lime-100 text-lime-700',
  'Solution':    'bg-amber-100 text-amber-700',
  'Sachet':      'bg-yellow-100 text-yellow-700',
};

function dosageFormClass(form: string) {
  return DOSAGE_FORM_COLORS[form] ?? 'bg-slate-100 text-slate-700';
}

interface AddRefForm {
  medicine_name: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  manufacturer: string;
  official_category: string;
  barcode: string;
  aliases_text: string;
}

const EMPTY_FORM: AddRefForm = {
  medicine_name: '', generic_name: '', strength: '', dosage_form: '',
  manufacturer: '', official_category: '', barcode: '', aliases_text: '',
};

const DOSAGE_FORMS = ['Tablet','Capsule','Syrup','Suspension','Injection','Infusion',
  'Cream','Ointment','Eye Drops','Eye Ointment','Inhaler','Lotion','Solution','Sachet','Powder','Suppository'];

export function ReferenceMedicines() {
  const [medicines, setMedicines]   = useState<ReferenceMedicine[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading]       = useState(true);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [pages, setPages]           = useState(1);

  const [search, setSearch]         = useState('');
  const [searchMode, setSearchMode] = useState(false);
  const [searchResults, setSearchResults] = useState<ReferenceMedicine[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const [selectedCat, setSelectedCat]   = useState('');
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState<AddRefForm>(EMPTY_FORM);
  const [saving, setSaving]             = useState(false);
  const [error, setError]               = useState('');
  const [successMsg, setSuccessMsg]     = useState('');

  const [selected, setSelected]         = useState<ReferenceMedicine | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await referenceAPI.getAll({ category: selectedCat || undefined, page, limit: 50 });
      setMedicines(res.data.data ?? []);
      setTotal(res.data.total ?? 0);
      setPages(res.data.pages ?? 1);

      if (categories.length === 0) {
        const sugRes = await referenceAPI.suggestions();
        const cats = (sugRes.data.categories ?? []).map((c: any) => c.official_category as string);
        setCategories(cats);
      }
    } catch {
      setError('Failed to load reference medicines');
    } finally {
      setLoading(false);
    }
  }, [selectedCat, page, categories.length]);

  useEffect(() => { load(); }, [load]);

  // Debounced search
  useEffect(() => {
    if (search.length < 2) { setSearchMode(false); setSearchResults([]); return; }
    setSearchMode(true);
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await referenceAPI.search(search);
        setSearchResults(res.data.data ?? []);
      } catch { /* ignore */ }
      finally { setSearchLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleSave = async () => {
    if (!form.medicine_name.trim()) { setError('Medicine name is required'); return; }
    try {
      setSaving(true);
      setError('');
      const aliases = form.aliases_text.split(',').map(s => s.trim()).filter(Boolean);
      await referenceAPI.create({ ...form, alias_list: aliases });
      setShowForm(false);
      setForm(EMPTY_FORM);
      setSuccessMsg('Medicine added to reference database');
      setTimeout(() => setSuccessMsg(''), 3000);
      setPage(1);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const displayList = searchMode ? searchResults : medicines;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Reference Medicines
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            LIDE Ethiopia medicine intelligence database — {total.toLocaleString()} medicines
          </p>
        </div>
        <button
          onClick={() => { setShowForm(true); setError(''); }}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Medicine
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <Check className="h-4 w-4" />{successMsg}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Search + filter bar */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, generic name, or alias…"
            className="w-full rounded-lg border bg-background pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <select
            value={selectedCat}
            onChange={e => { setSelectedCat(e.target.value); setPage(1); }}
            className="rounded-lg border bg-background pl-9 pr-8 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 appearance-none min-w-44"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Results info */}
      {searchMode && (
        <p className="text-sm text-muted-foreground">
          {searchLoading ? 'Searching…' : `${searchResults.length} results for "${search}"`}
        </p>
      )}

      {/* Medicine list */}
      {loading && !searchMode ? (
        <div className="py-16 text-center text-muted-foreground">Loading…</div>
      ) : displayList.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          {searchMode ? 'No medicines found matching your search.' : 'No medicines in this category.'}
        </div>
      ) : (
        <div className="rounded-xl border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Medicine</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Generic Name</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Strength</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Form</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Category</th>
              </tr>
            </thead>
            <tbody>
              {displayList.map(med => (
                <tr
                  key={med.id}
                  onClick={() => setSelected(med)}
                  className="border-t hover:bg-muted/30 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium">{med.medicine_name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{med.generic_name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{med.strength}</td>
                  <td className="px-4 py-3">
                    {med.dosage_form && (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${dosageFormClass(med.dosage_form)}`}>
                        {med.dosage_form}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{med.official_category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!searchMode && pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {pages} · {total} medicines
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-accent"
            >
              Previous
            </button>
            <button
              disabled={page === pages}
              onClick={() => setPage(p => p + 1)}
              className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-40 hover:bg-accent"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Medicine detail sidebar */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
          <div className="h-full w-full max-w-sm bg-card shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="font-semibold">Medicine Details</h2>
              <button onClick={() => setSelected(null)} className="rounded p-1 hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <h3 className="text-lg font-bold">{selected.medicine_name}</h3>
                {selected.generic_name && (
                  <p className="text-sm text-muted-foreground mt-1">{selected.generic_name}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {selected.dosage_form && (
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${dosageFormClass(selected.dosage_form)}`}>
                    {selected.dosage_form}
                  </span>
                )}
                {selected.strength && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {selected.strength}
                  </span>
                )}
              </div>

              {[
                { label: 'Official Category', value: selected.official_category },
                { label: 'Manufacturer',      value: selected.manufacturer },
                { label: 'Country',           value: selected.country },
                { label: 'Barcode',           value: selected.barcode },
              ].map(row => row.value ? (
                <div key={row.label}>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{row.label}</p>
                  <p className="mt-0.5 text-sm">{row.value}</p>
                </div>
              ) : null)}

              {selected.alias_list && selected.alias_list.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                    <Tag className="h-3 w-3" /> Known As
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.alias_list.map(a => (
                      <span key={a} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary">{a}</span>
                    ))}
                  </div>
                </div>
              )}

              {selected.ai_tags && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">AI Tags</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{selected.ai_tags}</p>
                </div>
              )}

              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  Reference ID: {selected.id} · Added {selected.created_at ? new Date(selected.created_at).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add medicine modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="my-auto w-full max-w-lg rounded-xl bg-card shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="font-semibold">Add Reference Medicine</h2>
              <button onClick={() => setShowForm(false)} className="rounded p-1 hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 p-6">
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium">Medicine Name *</label>
                  <input
                    value={form.medicine_name}
                    onChange={e => setForm(f => ({ ...f, medicine_name: e.target.value }))}
                    placeholder="e.g. Paracetamol Tablet"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Generic Name</label>
                  <input
                    value={form.generic_name}
                    onChange={e => setForm(f => ({ ...f, generic_name: e.target.value }))}
                    placeholder="Paracetamol"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Strength</label>
                  <input
                    value={form.strength}
                    onChange={e => setForm(f => ({ ...f, strength: e.target.value }))}
                    placeholder="500mg"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Dosage Form</label>
                  <select
                    value={form.dosage_form}
                    onChange={e => setForm(f => ({ ...f, dosage_form: e.target.value }))}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    <option value="">Select form</option>
                    {DOSAGE_FORMS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Official Category</label>
                  <input
                    value={form.official_category}
                    onChange={e => setForm(f => ({ ...f, official_category: e.target.value }))}
                    placeholder="e.g. Analgesics"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                    list="cats"
                  />
                  <datalist id="cats">
                    {categories.map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Manufacturer</label>
                  <input
                    value={form.manufacturer}
                    onChange={e => setForm(f => ({ ...f, manufacturer: e.target.value }))}
                    placeholder="Manufacturer name"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium">Barcode</label>
                  <input
                    value={form.barcode}
                    onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))}
                    placeholder="Scan or enter barcode"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium">
                    Known Aliases
                    <span className="ml-1 text-xs font-normal text-muted-foreground">(comma separated)</span>
                  </label>
                  <input
                    value={form.aliases_text}
                    onChange={e => setForm(f => ({ ...f, aliases_text: e.target.value }))}
                    placeholder="Panadol, Acetaminophen, PCM"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm hover:bg-accent">Cancel</button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {saving ? 'Saving…' : <><Check className="h-4 w-4" /> Add to Database</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
