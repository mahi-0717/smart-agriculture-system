import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Droplets, Plus, Trash2, Calculator, X, Check, Sprout, AlertTriangle } from 'lucide-react';
import { useStore } from '../store/useStore';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LandEntry {
  id: string;
  sectorName: string;
  cropId: string;
  acres: number;
  waterPerAcrePerDay: number; // liters
  createdAt: string;
}

// ─── Water need per acre constants (liters/acre/day) per crop type ─────────────
const WATER_RATE: Record<string, number> = {
  Cereal:    450,
  Vegetable: 700,
  Legume:    350,
  Fruit:     600,
  Other:     500,
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function LandCalc() {
  const { crops } = useStore();
  const [entries, setEntries] = useState<LandEntry[]>([
    {
      id: 'lc-1',
      sectorName: 'Sector Alpha-1',
      cropId: '1',
      acres: 12,
      waterPerAcrePerDay: 450,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'lc-2',
      sectorName: 'Greenhouse Omega',
      cropId: '3',
      acres: 5,
      waterPerAcrePerDay: 700,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LandEntry | null>(null);

  // ── Form state ──────────────────────────────────────────────────────────────
  const [form, setForm] = useState({
    sectorName: '',
    cropId: '',
    acres: '',
    waterPerAcrePerDay: '',
  });

  const openAdd = () => {
    setEditingEntry(null);
    setForm({ sectorName: '', cropId: '', acres: '', waterPerAcrePerDay: '' });
    setIsModalOpen(true);
  };

  const openEdit = (entry: LandEntry) => {
    setEditingEntry(entry);
    setForm({
      sectorName: entry.sectorName,
      cropId: entry.cropId,
      acres: String(entry.acres),
      waterPerAcrePerDay: String(entry.waterPerAcrePerDay),
    });
    setIsModalOpen(true);
  };

  const handleCropChange = (cropId: string) => {
    const crop = crops.find(c => c.id === cropId);
    const rate = crop ? (WATER_RATE[crop.type] ?? 500) : 500;
    setForm(f => ({ ...f, cropId, waterPerAcrePerDay: String(rate) }));
  };

  const handleSave = () => {
    if (!form.sectorName || !form.cropId || !form.acres || !form.waterPerAcrePerDay) return;
    if (editingEntry) {
      setEntries(prev =>
        prev.map(e =>
          e.id === editingEntry.id
            ? { ...e, ...form, acres: Number(form.acres), waterPerAcrePerDay: Number(form.waterPerAcrePerDay) }
            : e
        )
      );
    } else {
      setEntries(prev => [
        ...prev,
        {
          id: 'lc-' + Math.random().toString(36).substr(2, 9),
          sectorName: form.sectorName,
          cropId: form.cropId,
          acres: Number(form.acres),
          waterPerAcrePerDay: Number(form.waterPerAcrePerDay),
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Remove this land sector from the registry?')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const getCropName = (id: string) => crops.find(c => c.id === id)?.name ?? 'Unknown';
  const getCropType = (id: string) => crops.find(c => c.id === id)?.type ?? 'Other';

  // ── Aggregated stats ────────────────────────────────────────────────────────
  const totalAcres = useMemo(() => entries.reduce((s, e) => s + e.acres, 0), [entries]);
  const totalWaterPerDay = useMemo(
    () => entries.reduce((s, e) => s + e.acres * e.waterPerAcrePerDay, 0),
    [entries]
  );
  const totalWaterPerWeek = totalWaterPerDay * 7;
  const totalWaterPerMonth = totalWaterPerDay * 30;

  // ── Health-level badge colour ────────────────────────────────────────────────
  const statusColor: Record<string, string> = {
    Excellent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    Good:      'text-teal-400   bg-teal-500/10   border-teal-500/20',
    Fair:      'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    Poor:      'text-orange-400 bg-orange-500/10 border-orange-500/20',
    Critical:  'text-red-400    bg-red-500/10    border-red-500/20',
  };

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24">

      {/* ── Page Header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-500 bg-clip-text text-transparent tracking-tighter"
              style={{ textShadow: '0 0 20px rgba(251,191,36,0.4)' }}>
            Terra Matrix
          </h1>
          <p className="text-gray-400 mt-2 font-medium tracking-wide">
            Initialize land sectors · calculate hydration requirements per acre
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:shadow-[0_0_30px_rgba(251,191,36,0.6)] w-full md:w-auto"
        >
          <Plus size={20} /> <span className="hidden sm:inline">Register Sector</span>
        </button>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Land Area"      value={`${totalAcres} Acres`}            icon={<Map />}       color="amber" />
        <StatCard title="Water / Day"          value={`${(totalWaterPerDay/1000).toFixed(1)}k L`}   icon={<Droplets />}  color="sky" />
        <StatCard title="Water / Week"         value={`${(totalWaterPerWeek/1000).toFixed(1)}k L`}  icon={<Droplets />}  color="teal" />
        <StatCard title="Water / Month"        value={`${(totalWaterPerMonth/1000).toFixed(1)}k L`} icon={<Calculator />} color="orange" />
      </div>

      {/* ── Main Table / Cards ── */}
      {entries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-16 flex flex-col items-center justify-center text-center border-t border-l border-white/10"
        >
          <Map size={64} className="text-amber-500/30 mb-4" />
          <p className="text-2xl font-black text-white mb-2">No Sectors Registered</p>
          <p className="text-gray-500 mb-6">Initialize your first land sector to begin hydration calculations.</p>
          <button
            onClick={openAdd}
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all"
          >
            <Plus size={18} /> Register Sector
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl border-t border-l border-white/10 overflow-hidden relative"
        >
          {/* glow blob */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -mr-48 -mt-48 pointer-events-none" />

          {/* Table header */}
          <div className="hidden md:grid grid-cols-6 gap-4 px-8 py-4 border-b border-white/5 text-xs font-bold text-gray-500 uppercase tracking-widest">
            <span className="col-span-2">Sector / Crop</span>
            <span className="text-center">Acres</span>
            <span className="text-center">L / Acre / Day</span>
            <span className="text-center">Total / Day</span>
            <span className="text-center">Actions</span>
          </div>

          <div className="divide-y divide-white/5">
            <AnimatePresence>
              {entries.map((entry, i) => {
                const crop = crops.find(c => c.id === entry.cropId);
                const dailyTotal = entry.acres * entry.waterPerAcrePerDay;
                const health = crop?.healthStatus ?? 'Good';

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i * 0.04 }}
                    className="grid grid-cols-1 md:grid-cols-6 gap-4 px-8 py-6 hover:bg-white/[0.02] transition-colors group items-center"
                  >
                    {/* Sector + Crop */}
                    <div className="col-span-2 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                        <Sprout size={18} className="text-amber-400" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-white">{entry.sectorName}</p>
                        <p className="text-xs text-amber-400 font-mono">{getCropName(entry.cropId)}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-gray-500 uppercase tracking-widest">{getCropType(entry.cropId)}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor[health] ?? ''}`}>
                            {health}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Acres */}
                    <div className="text-center">
                      <p className="text-2xl font-black text-white">{entry.acres}</p>
                      <p className="text-xs text-gray-500">acres</p>
                    </div>

                    {/* L / acre / day */}
                    <div className="text-center">
                      <p className="text-2xl font-black text-sky-400">{entry.waterPerAcrePerDay}</p>
                      <p className="text-xs text-gray-500">L/acre/day</p>
                    </div>

                    {/* Total / day */}
                    <div className="text-center">
                      <p className="text-2xl font-black text-emerald-400">{(dailyTotal / 1000).toFixed(2)}k</p>
                      <p className="text-xs text-gray-500">L/day total</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => openEdit(entry)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-500/40 text-gray-400 hover:text-amber-400 transition-all"
                        title="Edit"
                      >
                        <Calculator size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 text-gray-400 hover:text-red-400 transition-all"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Summary footer */}
          <div className="px-8 py-5 border-t border-white/10 bg-black/20 flex flex-wrap gap-6 items-center justify-between">
            <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">
              {entries.length} sector{entries.length !== 1 ? 's' : ''} registered
            </p>
            <div className="flex flex-wrap gap-6">
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-widest">Total Daily Need</p>
                <p className="text-lg font-black text-amber-400">{(totalWaterPerDay / 1000).toFixed(2)}k L</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-widest">Monthly Projection</p>
                <p className="text-lg font-black text-white">{(totalWaterPerMonth / 1000).toFixed(1)}k L</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="glass-card w-full max-w-lg rounded-3xl p-8 relative z-10 border-t border-l border-white/20 shadow-2xl"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 text-gray-400 hover:text-white p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>

              <h2 className="text-3xl font-black text-white mb-2">
                {editingEntry ? 'Recalibrate Sector' : 'Register Land Sector'}
              </h2>
              <p className="text-gray-400 mb-8 font-mono text-sm border-b border-white/10 pb-4">
                {editingEntry ? 'Modify sector parameters' : 'Initialize a new land sector with hydration data'}
              </p>

              <div className="space-y-6">
                {/* Sector name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Sector / Field Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sector Alpha-1"
                    value={form.sectorName}
                    onChange={e => setForm(f => ({ ...f, sectorName: e.target.value }))}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50 focus:bg-black/60 transition-all font-mono"
                  />
                </div>

                {/* Crop select */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Assigned Crop
                  </label>
                  <select
                    value={form.cropId}
                    onChange={e => handleCropChange(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50 appearance-none font-mono"
                  >
                    <option value="" disabled>Select Crop Specimen...</option>
                    {crops.map(c => (
                      <option key={c.id} value={c.id}>[{c.type}] {c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Acres + Water rate side by side */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                      Land Area (Acres)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 10"
                      min="0.1"
                      step="0.1"
                      value={form.acres}
                      onChange={e => setForm(f => ({ ...f, acres: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-amber-500/50 transition-all font-mono text-xl font-black"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                      Water / Acre / Day (L)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 450"
                      min="1"
                      value={form.waterPerAcrePerDay}
                      onChange={e => setForm(f => ({ ...f, waterPerAcrePerDay: e.target.value }))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-sky-500/50 transition-all font-mono text-xl font-black"
                    />
                  </div>
                </div>

                {/* Live calculation preview */}
                {form.acres && form.waterPerAcrePerDay && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20"
                  >
                    <p className="text-xs text-amber-400 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Calculator size={14} /> Live Calculation
                    </p>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-lg font-black text-white">
                          {((Number(form.acres) * Number(form.waterPerAcrePerDay)) / 1000).toFixed(2)}k L
                        </p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest">Per Day</p>
                      </div>
                      <div>
                        <p className="text-lg font-black text-white">
                          {((Number(form.acres) * Number(form.waterPerAcrePerDay) * 7) / 1000).toFixed(2)}k L
                        </p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest">Per Week</p>
                      </div>
                      <div>
                        <p className="text-lg font-black text-white">
                          {((Number(form.acres) * Number(form.waterPerAcrePerDay) * 30) / 1000).toFixed(1)}k L
                        </p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest">Per Month</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="pt-6 flex justify-end gap-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 rounded-xl text-gray-400 hover:text-white font-bold transition-colors"
                  >
                    Abort
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!form.sectorName || !form.cropId || !form.acres || !form.waterPerAcrePerDay}
                    className="bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-black px-8 py-3 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(251,191,36,0.4)] hover:shadow-[0_0_30px_rgba(251,191,36,0.6)]"
                  >
                    <Check size={20} /> {editingEntry ? 'Update Sector' : 'Initialize Sector'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Stat Card (same pattern as Irrigation page) ─────────────────────────────
function StatCard({ title, value, icon, color }: { title: string; value: string; icon: React.ReactElement; color: string }) {
  const glowMap: Record<string, string> = {
    amber:  'glow-box-amber',
    sky:    'glow-box-blue',
    teal:   'glow-box',
    orange: 'glow-box-red',
  };
  const textMap: Record<string, string> = {
    amber:  'text-amber-400',
    sky:    'text-sky-400',
    teal:   'text-teal-400',
    orange: 'text-orange-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card rounded-3xl p-6 border-t border-l border-white/10 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 ${glowMap[color] ?? ''}`}
    >
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-300 group-hover:scale-110 transform ${textMap[color] ?? 'text-white'}`}>
        {React.cloneElement(icon, { size: 80 } as any)}
      </div>
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-center mb-4 shadow-lg ${textMap[color] ?? 'text-white'}`}>
          {icon}
        </div>
        <h3 className="text-gray-400 font-medium text-sm tracking-wider uppercase mb-1">{title}</h3>
        <p className="text-3xl font-black text-white tracking-tight">{value}</p>
      </div>
    </motion.div>
  );
}
