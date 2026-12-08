import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, X, Check } from 'lucide-react';
import { useStore, Crop } from '../store/useStore';
import clsx from 'clsx';

export default function Crops() {
  const { crops, addCrop, updateCrop, deleteCrop } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);

  const filteredCrops = crops.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (crop: Crop) => {
    setEditingCrop(crop);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Eradicate crop record from database?')) {
      deleteCrop(id);
    }
  };

  return (
    <div className="p-6 md:p-10 min-h-screen pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 bg-clip-text text-transparent tracking-tighter text-glow">
            Flora Database
          </h1>
          <p className="text-gray-400 mt-2 font-medium tracking-wide">Manage, monitor, and mutate sector specimens</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 glass rounded-xl border-white/10 overflow-hidden focus-within:border-teal-500/50 transition-colors">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search specimens..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent border-none py-2.5 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none"
            />
          </div>
          <button 
            onClick={() => { setEditingCrop(null); setIsModalOpen(true); }}
            className="bg-teal-500 hover:bg-teal-400 text-black font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(45,212,191,0.4)] hover:shadow-[0_0_30px_rgba(45,212,191,0.6)]"
          >
            <Plus size={20} /> <span className="hidden sm:inline">Initialize Entity</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredCrops.map((crop, i) => (
            <motion.div
              key={crop.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-3xl p-6 border-t border-l border-white/10 relative overflow-hidden group hover:-translate-y-2 transition-transform duration-300"
            >
              <div className={clsx(
                "absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -mr-16 -mt-16 transition-all duration-700 opacity-20 group-hover:opacity-40",
                crop.healthStatus === 'Excellent' ? 'bg-emerald-500' :
                crop.healthStatus === 'Good' ? 'bg-teal-500' :
                crop.healthStatus === 'Fair' ? 'bg-yellow-500' :
                crop.healthStatus === 'Poor' ? 'bg-orange-500' : 'bg-red-500'
              )}></div>

              <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">{crop.name}</h3>
                  <span className="text-xs font-mono text-teal-400 bg-teal-500/10 px-2 py-1 rounded-md mt-1 inline-block border border-teal-500/20">
                    {crop.type} • {crop.location}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(crop)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors backdrop-blur-md">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(crop.id)} className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors backdrop-blur-md">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-4 relative z-10 mt-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Vitality</span>
                  <span className={clsx(
                    "text-sm font-bold px-2.5 py-1 rounded-full border",
                    crop.healthStatus === 'Excellent' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' :
                    crop.healthStatus === 'Good' ? 'text-teal-400 border-teal-500/30 bg-teal-500/10' :
                    crop.healthStatus === 'Fair' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' :
                    crop.healthStatus === 'Poor' ? 'text-orange-400 border-orange-500/30 bg-orange-500/10' : 
                    'text-red-400 border-red-500/30 bg-red-500/10 animate-pulse'
                  )}>
                    {crop.healthStatus}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">H₂O Need</span>
                  <span className="text-white font-mono text-sm">{crop.waterRequirement} L/d</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Yield Est.</span>
                  <span className="text-white font-mono text-sm">{crop.expectedYield} T</span>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-gray-400 text-xs">Soil Moisture</span>
                    <span className="text-cyan-400 text-xs font-bold">{crop.moisture}%</span>
                  </div>
                  <div className="w-full bg-black/50 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-cyan-400 h-1.5 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.5)]" 
                      style={{ width: `${crop.moisture}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modal for Create/Edit */}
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
              className="glass-card w-full max-w-2xl rounded-3xl p-8 relative z-10 border-t border-l border-white/20 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 text-gray-400 hover:text-white p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-3xl font-black text-white mb-2">
                {editingCrop ? 'Reconfigure Entity' : 'Initialize New Entity'}
              </h2>
              <p className="text-gray-400 mb-8 font-mono text-sm border-b border-white/10 pb-4">
                [SYS_ID: {editingCrop ? editingCrop.id : 'PENDING'}]
              </p>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const data = {
                    name: formData.get('name') as string,
                    type: formData.get('type') as string,
                    healthStatus: formData.get('healthStatus') as any,
                    waterRequirement: Number(formData.get('waterRequirement')),
                    location: formData.get('location') as string,
                    plantedDate: formData.get('plantedDate') as string,
                    expectedYield: Number(formData.get('expectedYield')),
                    moisture: Number(formData.get('moisture')),
                  };
                  
                  if (editingCrop) {
                    updateCrop(editingCrop.id, data);
                  } else {
                    addCrop(data);
                  }
                  setIsModalOpen(false);
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField label="Specimen Name" name="name" defaultValue={editingCrop?.name} required />
                  <InputField label="Classification Type" name="type" defaultValue={editingCrop?.type} required />
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Vitality Status</label>
                    <select 
                      name="healthStatus" 
                      defaultValue={editingCrop?.healthStatus || 'Good'}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-teal-500/50 appearance-none"
                    >
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                      <option value="Poor">Poor</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                  
                  <InputField label="Sector Location" name="location" defaultValue={editingCrop?.location} required />
                  <InputField label="H₂O Req (L/day)" name="waterRequirement" type="number" defaultValue={editingCrop?.waterRequirement} required />
                  <InputField label="Expected Yield (Tons)" name="expectedYield" type="number" step="0.1" defaultValue={editingCrop?.expectedYield} required />
                  <InputField label="Current Moisture (%)" name="moisture" type="number" min="0" max="100" defaultValue={editingCrop?.moisture} required />
                  <InputField label="Implantation Date" name="plantedDate" type="date" defaultValue={editingCrop?.plantedDate || new Date().toISOString().split('T')[0]} required />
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
                    className="bg-teal-500 hover:bg-teal-400 text-black font-black px-8 py-3 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(45,212,191,0.4)] hover:shadow-[0_0_30px_rgba(45,212,191,0.6)]"
                  >
                    <Check size={20} /> {editingCrop ? 'Commit Changes' : 'Execute Creation'}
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

function InputField({ label, ...props }: any) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">{label}</label>
      <input 
        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 focus:bg-black/60 transition-all font-mono text-sm"
        {...props} 
      />
    </div>
  );
}
