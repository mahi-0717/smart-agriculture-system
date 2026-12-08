import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Activity, X, Check, CloudRain, Sun, Wind, Gauge } from 'lucide-react';
import { useStore } from '../store/useStore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

export default function Irrigation() {
  const { waterLogs, crops, addWaterLog } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Stats
  const totalLogs = waterLogs.length;
  const recentLogs = waterLogs.slice(0, 10);
  const totalVolume = waterLogs.reduce((acc, log) => acc + log.amount, 0);

  // Group by date for chart
  const chartData = [...waterLogs]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-14)
    .map(log => ({
      date: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      amount: log.amount
    }));

  const getCropName = (id: string) => crops.find(c => c.id === id)?.name || 'Unknown Entity';

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-blue-400 via-sky-400 to-indigo-500 bg-clip-text text-transparent tracking-tighter text-glow">
            Hydro-Control Center
          </h1>
          <p className="text-gray-400 mt-2 font-medium tracking-wide">Manage irrigation cycles & analyze fluid consumption</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-500 hover:bg-blue-400 text-black font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] w-full md:w-auto"
        >
          <Droplets size={20} /> <span className="hidden sm:inline">Initiate Flow</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatPanel title="Total Fluid Dispersion" value={`${(totalVolume / 1000).toFixed(1)}k L`} icon={<Droplets />} color="blue" />
        <StatPanel title="Active Cycles" value={totalLogs} icon={<Activity />} color="sky" />
        <StatPanel title="System Pressure" value="4.2 Bar" icon={<Gauge />} color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass-card rounded-3xl p-6 border-t border-l border-white/10 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32 transition-all duration-700 group-hover:bg-blue-500/20"></div>
          
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
            <Activity className="text-blue-400" size={20} /> Flow Volume History
          </h3>
          
          <div className="h-[350px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorFlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Logs & Weather */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-3xl p-6 border-t border-l border-white/10"
          >
            <h3 className="text-lg font-bold text-white mb-4">Atmospheric Forecast</h3>
            <div className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5 mb-4">
              <div className="flex items-center gap-4">
                <Sun className="text-yellow-400" size={32} />
                <div>
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">Current</p>
                  <p className="text-xl font-black text-white">32°C / Arid</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center gap-3">
                <CloudRain className="text-blue-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Precipitation</p>
                  <p className="text-sm font-bold text-white">0% (48h)</p>
                </div>
              </div>
              <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center gap-3">
                <Wind className="text-sky-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Wind</p>
                  <p className="text-sm font-bold text-white">14 km/h SE</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card rounded-3xl p-6 border-t border-l border-white/10 max-h-[400px] overflow-y-auto"
          >
            <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-between sticky top-0 bg-[#0a0a0a]/80 backdrop-blur-md z-10 py-2 border-b border-white/10">
              Recent Logs
              <span className="text-xs font-mono bg-blue-500/20 text-blue-400 px-2 py-1 rounded-md">LIVE</span>
            </h3>
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log.id} className="p-4 rounded-2xl bg-black/40 border border-white/5 hover:bg-white/5 transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block mb-1">
                        {log.method} Method
                      </span>
                      <p className="text-sm font-bold text-white">{getCropName(log.cropId)}</p>
                    </div>
                    <span className="text-lg font-black text-white bg-blue-500/10 px-2 py-1 rounded-lg border border-blue-500/20">
                      {log.amount}L
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500 font-mono">
                      {new Date(log.date).toLocaleString()}
                    </span>
                    <Droplets size={14} className="text-gray-600 group-hover:text-blue-400 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Manual Entry Modal */}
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
              
              <h2 className="text-3xl font-black text-white mb-2">Initiate Flow Sequence</h2>
              <p className="text-gray-400 mb-8 font-mono text-sm border-b border-white/10 pb-4">
                Manual Override Interface
              </p>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  addWaterLog({
                    cropId: formData.get('cropId') as string,
                    amount: Number(formData.get('amount')),
                    date: new Date().toISOString(),
                    method: formData.get('method') as any,
                    notes: formData.get('notes') as string
                  });
                  setIsModalOpen(false);
                }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Target Entity</label>
                  <select 
                    name="cropId" 
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none font-mono"
                  >
                    <option value="" disabled selected>Select Specimen...</option>
                    {crops.map(c => <option key={c.id} value={c.id}>[{c.id.substring(0,4)}] {c.name}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Dispersion Volume (Liters)</label>
                  <input 
                    type="number" 
                    name="amount" 
                    required 
                    min="1"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-black/60 transition-all font-mono text-xl font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Delivery Method</label>
                  <select 
                    name="method" 
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none font-mono"
                  >
                    <option value="Drip">Drip Matrix</option>
                    <option value="Sprinkler">Aerosol Sprinkler</option>
                    <option value="Manual">Manual Dispersion</option>
                    <option value="Flood">Submersion (Flood)</option>
                  </select>
                </div>

                <div className="pt-6 flex justify-end gap-4 border-t border-white/10">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 rounded-xl text-gray-400 hover:text-white font-bold transition-colors"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit" 
                    className="bg-blue-500 hover:bg-blue-400 text-black font-black px-8 py-3 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)]"
                  >
                    <Check size={20} /> Execute Flow
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatPanel({ title, value, icon, color }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card rounded-3xl p-6 border-t border-l border-white/10 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300 glow-box-${color === 'blue' ? 'blue' : color === 'sky' ? 'blue' : 'purple'}`}
    >
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-300 group-hover:scale-110 transform text-${color}-400`}>
        {React.cloneElement(icon, { size: 80 })}
      </div>
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-center mb-4 shadow-lg text-${color}-400`}>
          {icon}
        </div>
        <h3 className="text-gray-400 font-medium text-sm tracking-wider uppercase mb-1">{title}</h3>
        <p className="text-3xl font-black text-white tracking-tight">{value}</p>
      </div>
    </motion.div>
  );
}
