import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, Plus, AlertTriangle, Clock, Search,
  ChevronRight, Layers, Edit2, Trash2, X, Check
} from 'lucide-react';
import { binsAPI } from '../services/api';
import type { Bin } from '../types';

const CATEGORY_COLORS: Record<string, string> = {
  'Pain Relief':         'bg-red-100 text-red-700 border-red-200',
  'Antibiotics':         'bg-amber-100 text-amber-700 border-amber-200',
  'Syrups & Liquids':    'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Injectables':         'bg-indigo-100 text-indigo-700 border-indigo-200',
  'Pediatrics':          'bg-pink-100 text-pink-700 border-pink-200',
  'Fast Moving':         'bg-teal-100 text-teal-700 border-teal-200',
  'Chronic Disease':     'bg-purple-100 text-purple-700 border-purple-200',
  'Antimalarials':       'bg-orange-100 text-orange-700 border-orange-200',
  'Vitamins & Supplements': 'bg-lime-100 text-lime-700 border-lime-200',
  'Dermatology':         'bg-cyan-100 text-cyan-700 border-cyan-200',
  'Cold Chain':          'bg-blue-100 text-blue-700 border-blue-200',
  'Respiratory':         'bg-sky-100 text-sky-700 border-sky-200',
  'GI & Antacids':       'bg-stone-100 text-stone-700 border-stone-200',
  'Antiparasitics':      'bg-green-100 text-green-700 border-green-200',
};

function categoryClass(name: string) {
  return CATEGORY_COLORS[name] ?? 'bg-slate-100 text-slate-700 border-slate-200';
}

interface BinFormData {
  bin_code: string;
  bin_name: string;
  category_name: string;
  location_description: string;
}

const EMPTY_FORM: BinFormData = { bin_code: '', bin_name: '', category_name: '', location_description: '' };

export function BinCards() {
  const [bins, setBins]           = useState<Bin[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [showForm, setShowForm]   = useState(false);
  const [editBin, setEditBin]     = useState<Bin | null>(null);
  const [form, setForm]           = useState<BinFormData>(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [deleteId, setDeleteId]   = useState<number | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await binsAPI.getAll();
      setBins(res.data.data ?? []);
    } catch {
      setError('Failed to load bins');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditBin(null); setForm(EMPTY_FORM); setShowForm(true); setError(''); };
  const openEdit   = (bin: Bin) => {
    setEditBin(bin);
    setForm({
      bin_code: bin.bin_code,
      bin_name: bin.bin_name,
      category_name: bin.category_name ?? '',
      location_description: bin.location_description ?? '',
    });
    setShowForm(true);
    setError('');
  };

  const handleSave = async () => {
    if (!form.bin_code.trim() || !form.bin_name.trim()) {
      setError('Bin code and name are required');
      return;
    }
    try {
      setSaving(true);
      setError('');
      if (editBin) {
        await binsAPI.update({ id: editBin.id, ...form });
      } else {
        await binsAPI.create(form);
      }
      setShowForm(false);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await binsAPI.delete(id);
      setDeleteId(null);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Delete failed');
      setDeleteId(null);
    }
  };

  const filtered = bins.filter(b =>
    b.bin_code.toLowerCase().includes(search.toLowerCase()) ||
    b.bin_name.toLowerCase().includes(search.toLowerCase()) ||
    (b.category_name ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const totalBins     = bins.length;
  const totalQty      = bins.reduce((s, b) => s + Number(b.total_qty), 0);
  const expiredBins   = bins.filter(b => Number(b.expired_batches) > 0).length;
  const expiringSoon  = bins.filter(b => Number(b.expiring_soon) > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bin Cards</h1>
          <p className="text-sm text-muted-foreground mt-1">Physical shelf and cabinet inventory tracking</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New Bin
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Bins',    value: totalBins,    icon: Layers,        color: 'text-blue-600'  },
          { label: 'Total Items',   value: totalQty,     icon: Package,       color: 'text-green-600' },
          { label: 'Expired',       value: expiredBins,  icon: AlertTriangle, color: 'text-red-600'   },
          { label: 'Expiring Soon', value: expiringSoon, icon: Clock,         color: 'text-amber-600' },
        ].map(s => (
          <div key={s.label} className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <s.icon className={`h-4 w-4 ${s.color}`} />
              {s.label}
            </div>
            <p className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search bins by code, name, or category…"
          className="w-full rounded-lg border bg-background pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Bins grid */}
      {loading ? (
        <div className="py-16 text-center text-muted-foreground">Loading bins…</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          {search ? 'No bins match your search.' : 'No bins yet. Create your first bin above.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(bin => {
            const hasExpired    = Number(bin.expired_batches) > 0;
            const hasExpiring   = Number(bin.expiring_soon) > 0;

            return (
              <div key={bin.id} className="group relative rounded-xl border bg-card p-5 hover:shadow-md transition-shadow">
                {/* Action buttons */}
                <div className="absolute right-3 top-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(bin)}
                    className="rounded p-1 hover:bg-accent text-muted-foreground"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteId(bin.id)}
                    className="rounded p-1 hover:bg-red-50 text-muted-foreground hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-sm shrink-0">
                    {bin.bin_code}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{bin.bin_name}</h3>
                    {bin.category_name && (
                      <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${categoryClass(bin.category_name)}`}>
                        {bin.category_name}
                      </span>
                    )}
                  </div>
                </div>

                {bin.location_description && (
                  <p className="mt-2 text-xs text-muted-foreground truncate">{bin.location_description}</p>
                )}

                {/* Stats row */}
                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <div className="flex gap-4 text-sm">
                    <span className="text-muted-foreground">
                      <span className="font-semibold text-foreground">{bin.batch_count}</span> batches
                    </span>
                    <span className="text-muted-foreground">
                      <span className="font-semibold text-foreground">{bin.total_qty}</span> units
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {hasExpired && (
                      <span className="flex items-center gap-0.5 rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                        <AlertTriangle className="h-3 w-3" />{bin.expired_batches}
                      </span>
                    )}
                    {hasExpiring && !hasExpired && (
                      <span className="flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                        <Clock className="h-3 w-3" />{bin.expiring_soon}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to={`/bins/${bin.id}`}
                  className="mt-3 flex items-center justify-center gap-1 rounded-lg border border-primary/30 py-1.5 text-xs font-medium text-primary hover:bg-primary/5 transition-colors"
                >
                  View Bin Card <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-card shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="font-semibold">{editBin ? 'Edit Bin' : 'New Bin'}</h2>
              <button onClick={() => setShowForm(false)} className="rounded p-1 hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Bin Code *</label>
                  <input
                    value={form.bin_code}
                    onChange={e => setForm(f => ({ ...f, bin_code: e.target.value.toUpperCase() }))}
                    placeholder="A-01"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Bin Name *</label>
                  <input
                    value={form.bin_name}
                    onChange={e => setForm(f => ({ ...f, bin_name: e.target.value }))}
                    placeholder="Pain Relief Shelf"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Category</label>
                <input
                  value={form.category_name}
                  onChange={e => setForm(f => ({ ...f, category_name: e.target.value }))}
                  placeholder="e.g. Antibiotics, Pain Relief, Fast Moving"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Location Description</label>
                <textarea
                  value={form.location_description}
                  onChange={e => setForm(f => ({ ...f, location_description: e.target.value }))}
                  placeholder="e.g. Front shelf, top row, left side"
                  rows={2}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {saving ? 'Saving…' : <><Check className="h-4 w-4" /> Save Bin</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-card p-6 shadow-xl">
            <h3 className="font-semibold">Delete Bin?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This will permanently remove the bin. Bins with active stock cannot be deleted.
            </p>
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)} className="rounded-lg border px-4 py-2 text-sm hover:bg-accent">
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
