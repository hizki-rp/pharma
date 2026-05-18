import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Package, AlertTriangle, Clock, Plus,
  ClipboardList, ArrowDownCircle, ArrowUpCircle,
  RefreshCw, ChevronDown, ChevronUp, Search, X, Check
} from 'lucide-react';
import { binsAPI, batchesAPI, movementsAPI, countAPI, referenceAPI } from '../services/api';
import type { Bin, MedicineBatch, StockMovement, CountSession, ReferenceMedicine } from '../types';

const MOVEMENT_ICONS: Record<string, { icon: typeof Package; color: string; label: string }> = {
  purchase:   { icon: ArrowDownCircle, color: 'text-green-600',  label: 'Purchase' },
  sale:       { icon: ArrowUpCircle,   color: 'text-blue-600',   label: 'Sale' },
  adjustment: { icon: RefreshCw,       color: 'text-purple-600', label: 'Adjustment' },
  expired:    { icon: AlertTriangle,   color: 'text-red-600',    label: 'Expired' },
  damaged:    { icon: AlertTriangle,   color: 'text-orange-600', label: 'Damaged' },
  return:     { icon: ArrowDownCircle, color: 'text-teal-600',   label: 'Return' },
  transfer:   { icon: RefreshCw,       color: 'text-slate-600',  label: 'Transfer' },
};

function ExpiryBadge({ status }: { status: string }) {
  if (status === 'expired')      return <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">Expired</span>;
  if (status === 'expiring_soon') return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">Expiring Soon</span>;
  return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">OK</span>;
}

interface AddBatchForm {
  medicine_name: string;
  generic_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: string;
  buy_price: string;
  sell_price: string;
  supplier: string;
  reference_medicine_id: number | null;
}

const EMPTY_BATCH: AddBatchForm = {
  medicine_name: '', generic_name: '', batch_number: '', expiry_date: '',
  quantity: '', buy_price: '', sell_price: '', supplier: '',
  reference_medicine_id: null,
};

interface AdjustForm { batch_id: number; type: string; qty: string; notes: string }

export function BinDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const binId = parseInt(id ?? '0');

  const [bin, setBin]                   = useState<Bin | null>(null);
  const [batches, setBatches]           = useState<MedicineBatch[]>([]);
  const [movements, setMovements]       = useState<StockMovement[]>([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');

  // Add batch modal
  const [showAddBatch, setShowAddBatch]     = useState(false);
  const [batchForm, setBatchForm]           = useState<AddBatchForm>(EMPTY_BATCH);
  const [refSearch, setRefSearch]           = useState('');
  const [refResults, setRefResults]         = useState<ReferenceMedicine[]>([]);
  const [savingBatch, setSavingBatch]       = useState(false);

  // Adjust stock modal
  const [adjustForm, setAdjustForm]         = useState<AdjustForm | null>(null);
  const [savingAdjust, setSavingAdjust]     = useState(false);

  // Count session
  const [session, setSession]               = useState<CountSession | null>(null);
  const [showCount, setShowCount]           = useState(false);
  const [countInputs, setCountInputs]       = useState<Record<number, string>>({});

  // Expand batch detail
  const [expandedBatch, setExpandedBatch]   = useState<number | null>(null);
  const [batchMovements, setBatchMovements] = useState<Record<number, StockMovement[]>>({});

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [binRes, movRes] = await Promise.all([
        binsAPI.getOne(binId),
        movementsAPI.getByBin(binId),
      ]);
      const binData = binRes.data.data;
      setBin(binData);
      setBatches(binData.batches ?? []);
      setMovements(movRes.data.data ?? []);
    } catch {
      setError('Failed to load bin data');
    } finally {
      setLoading(false);
    }
  }, [binId]);

  useEffect(() => { load(); }, [load]);

  // Reference search for add-batch form
  useEffect(() => {
    if (refSearch.length < 2) { setRefResults([]); return; }
    const timer = setTimeout(async () => {
      try {
        const res = await referenceAPI.search(refSearch);
        setRefResults(res.data.data ?? []);
      } catch { /* ignore */ }
    }, 300);
    return () => clearTimeout(timer);
  }, [refSearch]);

  const pickReference = (ref: ReferenceMedicine) => {
    setBatchForm(f => ({
      ...f,
      medicine_name: ref.medicine_name,
      generic_name: ref.generic_name ?? '',
      reference_medicine_id: ref.id,
    }));
    setRefSearch('');
    setRefResults([]);
  };

  const handleAddBatch = async () => {
    if (!batchForm.medicine_name || !batchForm.quantity) {
      setError('Medicine name and quantity are required');
      return;
    }
    try {
      setSavingBatch(true);
      setError('');
      await batchesAPI.create({
        ...batchForm,
        quantity: parseInt(batchForm.quantity),
        buy_price: parseFloat(batchForm.buy_price) || 0,
        sell_price: parseFloat(batchForm.sell_price) || 0,
        bin_id: binId,
      });
      setShowAddBatch(false);
      setBatchForm(EMPTY_BATCH);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to add batch');
    } finally {
      setSavingBatch(false);
    }
  };

  const handleAdjust = async () => {
    if (!adjustForm) return;
    const qty = parseInt(adjustForm.qty);
    if (!qty) { setError('Enter a valid quantity'); return; }
    try {
      setSavingAdjust(true);
      setError('');
      const isOut = ['sale', 'expired', 'damaged'].includes(adjustForm.type);
      await movementsAPI.create({
        batch_id: adjustForm.batch_id,
        movement_type: adjustForm.type,
        quantity_change: isOut ? -Math.abs(qty) : Math.abs(qty),
        notes: adjustForm.notes,
      });
      setAdjustForm(null);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to record movement');
    } finally {
      setSavingAdjust(false);
    }
  };

  const toggleBatchMovements = async (batchId: number) => {
    if (expandedBatch === batchId) { setExpandedBatch(null); return; }
    setExpandedBatch(batchId);
    if (!batchMovements[batchId]) {
      const res = await movementsAPI.getByBatch(batchId);
      setBatchMovements(m => ({ ...m, [batchId]: res.data.data ?? [] }));
    }
  };

  const startCount = async () => {
    try {
      const res = await countAPI.createSession({ bin_id: binId });
      const sessionRes = await countAPI.getSession(res.data.session_id);
      setSession(sessionRes.data.data);
      const inputs: Record<number, string> = {};
      (sessionRes.data.data.items ?? []).forEach((item: any) => {
        inputs[item.id] = '';
      });
      setCountInputs(inputs);
      setShowCount(true);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to start count session');
    }
  };

  const completeCount = async (applyAdjustments: boolean) => {
    if (!session) return;
    // Save any pending count inputs
    const updates = session.items?.filter(item => countInputs[item.id] !== '') ?? [];
    await Promise.all(updates.map(item =>
      countAPI.updateCount({ item_id: item.id, counted_qty: parseInt(countInputs[item.id] || '0') })
    ));
    await countAPI.completeSession({ session_id: session.id, apply_adjustments: applyAdjustments });
    setShowCount(false);
    setSession(null);
    load();
  };

  if (loading) return <div className="py-16 text-center text-muted-foreground">Loading bin…</div>;
  if (!bin)    return <div className="py-16 text-center text-muted-foreground">Bin not found.</div>;

  const totalQty     = batches.reduce((s, b) => s + b.quantity, 0);
  const expiredCount = batches.filter(b => b.expiry_status === 'expired').length;
  const expiringSoon = batches.filter(b => b.expiry_status === 'expiring_soon').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/bins')} className="rounded-lg p-2 hover:bg-accent">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-primary/10 px-3 py-1 font-mono font-bold text-primary">{bin.bin_code}</span>
            <h1 className="text-2xl font-bold">{bin.bin_name}</h1>
          </div>
          {bin.location_description && (
            <p className="mt-1 text-sm text-muted-foreground">{bin.location_description}</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={startCount}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-accent"
          >
            <ClipboardList className="h-4 w-4" /> Count
          </button>
          <button
            onClick={() => { setShowAddBatch(true); setError(''); }}
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Add Batch
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Units</p>
          <p className="mt-1 text-2xl font-bold text-green-600">{totalQty}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Expired</p>
          <p className="mt-1 text-2xl font-bold text-red-600">{expiredCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Expiring Soon</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{expiringSoon}</p>
        </div>
      </div>

      {/* Batches — digital bin card */}
      <div>
        <h2 className="mb-3 font-semibold">Stock in this Bin</h2>
        {batches.length === 0 ? (
          <div className="rounded-xl border bg-card py-12 text-center text-muted-foreground">
            No batches yet. Add stock using the button above.
          </div>
        ) : (
          <div className="space-y-2">
            {batches.map(batch => {
              const isExpanded = expandedBatch === batch.id;
              const batchMoves = batchMovements[batch.id] ?? [];

              return (
                <div key={batch.id} className="rounded-xl border bg-card overflow-hidden">
                  <div className="flex items-center gap-4 p-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{batch.medicine_name}</span>
                        <ExpiryBadge status={batch.expiry_status} />
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                        {batch.batch_number && <span>Batch: {batch.batch_number}</span>}
                        {batch.expiry_date  && <span>Expires: {batch.expiry_date}</span>}
                        {batch.supplier     && <span>Supplier: {batch.supplier}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold">{batch.quantity}</p>
                      <p className="text-xs text-muted-foreground">units</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => setAdjustForm({ batch_id: batch.id, type: 'sale', qty: '', notes: '' })}
                        className="rounded-lg border px-2.5 py-1.5 text-xs hover:bg-accent"
                      >
                        Adjust
                      </button>
                      <button
                        onClick={() => toggleBatchMovements(batch.id)}
                        className="rounded-lg border px-2.5 py-1.5 text-xs hover:bg-accent flex items-center gap-1"
                      >
                        History
                        {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </button>
                    </div>
                  </div>

                  {/* Bin card ledger */}
                  {isExpanded && (
                    <div className="border-t bg-muted/30 px-4 pb-4 pt-3">
                      <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Movement History</p>
                      {batchMoves.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No movements recorded.</p>
                      ) : (
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b text-muted-foreground">
                              <th className="pb-1.5 text-left font-medium">Date</th>
                              <th className="pb-1.5 text-left font-medium">Type</th>
                              <th className="pb-1.5 text-right font-medium">In</th>
                              <th className="pb-1.5 text-right font-medium">Out</th>
                              <th className="pb-1.5 text-right font-medium">Balance</th>
                              <th className="pb-1.5 text-left font-medium pl-3">Notes</th>
                            </tr>
                          </thead>
                          <tbody>
                            {batchMoves.map(m => {
                              const meta = MOVEMENT_ICONS[m.movement_type];
                              const isIn = m.quantity_change > 0;
                              return (
                                <tr key={m.id} className="border-b last:border-0">
                                  <td className="py-1.5 text-muted-foreground">
                                    {new Date(m.created_at).toLocaleDateString()}
                                  </td>
                                  <td className="py-1.5">
                                    <span className={`flex items-center gap-1 ${meta?.color ?? ''}`}>
                                      {meta && <meta.icon className="h-3 w-3" />}
                                      {meta?.label ?? m.movement_type}
                                    </span>
                                  </td>
                                  <td className="py-1.5 text-right text-green-600 font-medium">
                                    {isIn ? `+${m.quantity_change}` : '—'}
                                  </td>
                                  <td className="py-1.5 text-right text-red-600 font-medium">
                                    {!isIn ? Math.abs(m.quantity_change) : '—'}
                                  </td>
                                  <td className="py-1.5 text-right font-bold">{m.balance_after}</td>
                                  <td className="py-1.5 pl-3 text-muted-foreground">{m.notes}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent bin movements */}
      {movements.length > 0 && (
        <div>
          <h2 className="mb-3 font-semibold">Recent Activity</h2>
          <div className="rounded-xl border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Medicine</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Change</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Balance</th>
                </tr>
              </thead>
              <tbody>
                {movements.slice(0, 30).map(m => {
                  const meta = MOVEMENT_ICONS[m.movement_type];
                  return (
                    <tr key={m.id} className="border-t hover:bg-muted/30">
                      <td className="px-4 py-2.5 text-muted-foreground text-xs">
                        {new Date(m.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="font-medium">{m.medicine_name}</span>
                        {m.batch_number && <span className="ml-2 text-xs text-muted-foreground">{m.batch_number}</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`flex items-center gap-1.5 ${meta?.color ?? ''}`}>
                          {meta && <meta.icon className="h-3.5 w-3.5" />}
                          {meta?.label ?? m.movement_type}
                        </span>
                      </td>
                      <td className={`px-4 py-2.5 text-right font-medium ${m.quantity_change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold">{m.balance_after}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Batch Modal */}
      {showAddBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="my-auto w-full max-w-lg rounded-xl bg-card shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="font-semibold">Add Stock Batch to {bin.bin_name}</h2>
              <button onClick={() => { setShowAddBatch(false); setError(''); }} className="rounded p-1 hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              {error && <p className="text-sm text-red-600">{error}</p>}

              {/* Reference search */}
              <div className="relative">
                <label className="mb-1 block text-sm font-medium">Search Reference Medicine</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    value={refSearch}
                    onChange={e => setRefSearch(e.target.value)}
                    placeholder="Type to search LIDE database…"
                    className="w-full rounded-lg border bg-background pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {refResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-lg border bg-card shadow-lg max-h-48 overflow-y-auto">
                    {refResults.map(r => (
                      <button
                        key={r.id}
                        onClick={() => pickReference(r)}
                        className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
                      >
                        <div>
                          <span className="font-medium">{r.medicine_name}</span>
                          <span className="ml-2 text-xs text-muted-foreground">{r.strength} · {r.dosage_form}</span>
                          <div className="text-xs text-muted-foreground">{r.official_category}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium">Medicine Name *</label>
                  <input
                    value={batchForm.medicine_name}
                    onChange={e => setBatchForm(f => ({ ...f, medicine_name: e.target.value }))}
                    placeholder="e.g. Paracetamol 500mg"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Batch Number</label>
                  <input
                    value={batchForm.batch_number}
                    onChange={e => setBatchForm(f => ({ ...f, batch_number: e.target.value }))}
                    placeholder="PCM2026A"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Expiry Date</label>
                  <input
                    type="date"
                    value={batchForm.expiry_date}
                    onChange={e => setBatchForm(f => ({ ...f, expiry_date: e.target.value }))}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Quantity *</label>
                  <input
                    type="number"
                    value={batchForm.quantity}
                    onChange={e => setBatchForm(f => ({ ...f, quantity: e.target.value }))}
                    placeholder="100"
                    min="1"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Buy Price (ETB)</label>
                  <input
                    type="number"
                    value={batchForm.buy_price}
                    onChange={e => setBatchForm(f => ({ ...f, buy_price: e.target.value }))}
                    placeholder="0.00"
                    step="0.01"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Sell Price (ETB)</label>
                  <input
                    type="number"
                    value={batchForm.sell_price}
                    onChange={e => setBatchForm(f => ({ ...f, sell_price: e.target.value }))}
                    placeholder="0.00"
                    step="0.01"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-sm font-medium">Supplier</label>
                  <input
                    value={batchForm.supplier}
                    onChange={e => setBatchForm(f => ({ ...f, supplier: e.target.value }))}
                    placeholder="Supplier name"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button onClick={() => { setShowAddBatch(false); setError(''); }} className="rounded-lg border px-4 py-2 text-sm hover:bg-accent">
                Cancel
              </button>
              <button
                onClick={handleAddBatch}
                disabled={savingBatch}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {savingBatch ? 'Saving…' : <><Check className="h-4 w-4" /> Add Batch</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Adjust stock modal */}
      {adjustForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-card shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="font-semibold">Record Stock Movement</h2>
              <button onClick={() => setAdjustForm(null)} className="rounded p-1 hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 p-6">
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div>
                <label className="mb-1 block text-sm font-medium">Movement Type</label>
                <select
                  value={adjustForm.type}
                  onChange={e => setAdjustForm(f => f ? { ...f, type: e.target.value } : f)}
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="purchase">Purchase (add stock)</option>
                  <option value="sale">Sale (reduce stock)</option>
                  <option value="adjustment">Adjustment</option>
                  <option value="return">Return (add stock)</option>
                  <option value="expired">Mark Expired (remove)</option>
                  <option value="damaged">Damaged (remove)</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Quantity</label>
                <input
                  type="number"
                  value={adjustForm.qty}
                  onChange={e => setAdjustForm(f => f ? { ...f, qty: e.target.value } : f)}
                  placeholder="Enter quantity"
                  min="1"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Notes</label>
                <input
                  value={adjustForm.notes}
                  onChange={e => setAdjustForm(f => f ? { ...f, notes: e.target.value } : f)}
                  placeholder="Optional notes"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button onClick={() => setAdjustForm(null)} className="rounded-lg border px-4 py-2 text-sm hover:bg-accent">Cancel</button>
              <button
                onClick={handleAdjust}
                disabled={savingAdjust}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
              >
                {savingAdjust ? 'Saving…' : 'Record Movement'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Count session modal */}
      {showCount && session && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-card shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="font-semibold">Inventory Count — {bin.bin_name}</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{session.session_name}</p>
              </div>
              <button onClick={() => setShowCount(false)} className="rounded p-1 hover:bg-accent"><X className="h-4 w-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <p className="mb-4 text-sm text-muted-foreground">
                Enter the physically counted quantity for each batch. Leave blank to skip.
              </p>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-xs uppercase tracking-wide">
                    <th className="pb-2 text-left font-medium">Medicine</th>
                    <th className="pb-2 text-right font-medium">Expected</th>
                    <th className="pb-2 text-right font-medium">Counted</th>
                    <th className="pb-2 text-right font-medium">Diff</th>
                  </tr>
                </thead>
                <tbody>
                  {(session.items ?? []).map(item => {
                    const counted  = countInputs[item.id] !== '' ? parseInt(countInputs[item.id] || '0') : null;
                    const diff     = counted !== null ? counted - item.expected_qty : null;
                    return (
                      <tr key={item.id} className="border-b">
                        <td className="py-2.5">
                          <span className="font-medium">{item.medicine_name}</span>
                          {item.batch_number && <span className="ml-2 text-xs text-muted-foreground">{item.batch_number}</span>}
                        </td>
                        <td className="py-2.5 text-right">{item.expected_qty}</td>
                        <td className="py-2.5 text-right">
                          <input
                            type="number"
                            value={countInputs[item.id] ?? ''}
                            onChange={e => setCountInputs(c => ({ ...c, [item.id]: e.target.value }))}
                            placeholder="—"
                            min="0"
                            className="w-20 rounded border bg-background px-2 py-1 text-right text-sm outline-none focus:ring-1 focus:ring-primary/30"
                          />
                        </td>
                        <td className={`py-2.5 text-right font-medium ${diff === null ? '' : diff > 0 ? 'text-green-600' : diff < 0 ? 'text-red-600' : 'text-muted-foreground'}`}>
                          {diff === null ? '—' : diff > 0 ? `+${diff}` : diff}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-3 border-t px-6 py-4">
              <button onClick={() => setShowCount(false)} className="rounded-lg border px-4 py-2 text-sm hover:bg-accent">Cancel</button>
              <button
                onClick={() => completeCount(false)}
                className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
              >
                Complete (no adjustments)
              </button>
              <button
                onClick={() => completeCount(true)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Complete & Apply Adjustments
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
