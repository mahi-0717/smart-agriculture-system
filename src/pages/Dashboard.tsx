import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Cell, PieChart, Pie } from 'recharts';
import { Droplets, Sprout, CloudRain, AlertTriangle, Activity, ThermometerSun, Wind, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import clsx from 'clsx';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const { crops, waterLogs } = useStore();

  const totalCrops = crops.length;
  const criticalCrops = crops.filter(c => c.healthStatus === 'Critical' || c.healthStatus === 'Poor').length;
  
  const totalWaterUsage = useMemo(() => {
    return waterLogs.slice(0, totalCrops * 7).reduce((acc, log) => acc + log.amount, 0); // Last 7 days approx
  }, [waterLogs, totalCrops]);

  const avgMoisture = useMemo(() => {
    if (!crops.length) return 0;
    return crops.reduce((acc, c) => acc + c.moisture, 0) / crops.length;
  }, [crops]);

  // Aggregate water data for charts
  const waterChartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const dayLogs = waterLogs.filter(log => log.date.startsWith(date));
      const total = dayLogs.reduce((acc, log) => acc + log.amount, 0);
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        amount: total,
      };
    });
  }, [waterLogs]);

  const cropTypeData = useMemo(() => {
    const types: Record<string, number> = {};
    crops.forEach(c => { types[c.type] = (types[c.type] || 0) + 1; });
    return Object.entries(types).map(([name, value]) => ({ name, value }));
  }, [crops]);
  
  const COLORS = ['#2dd4bf', '#38bdf8', '#a855f7', '#f43f5e', '#facc15'];

  const radarData = crops.map(c => ({
    subject: c.name,
    A: c.moisture,
    B: c.expectedYield * 10,
    fullMark: 100,
  }));

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="p-6 md:p-10 min-h-screen pb-24"
    >
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent tracking-tighter text-glow">
            Command Center
          </h1>
          <p className="text-gray-400 mt-2 font-medium tracking-wide">Real-time telemetry & geospatial field analysis</p>
        </div>
        <div className="hidden md:flex gap-4">
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2 border-teal-500/30 glow-box">
            <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></div>
            <span className="text-sm font-semibold text-teal-300">System Online</span>
          </div>
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2 border-blue-500/30 glow-box-blue">
            <CloudRain size={16} className="text-blue-400" />
            <span className="text-sm font-semibold text-blue-300">Precipitation: 0%</span>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          icon={<Sprout size={28} className="text-emerald-400" />} 
          title="Active Sectors" 
          value={totalCrops} 
          subtitle="Monitored fields" 
          glow="glow-box" 
          trend="+12%" 
        />
        <StatCard 
          icon={<Droplets size={28} className="text-blue-400" />} 
          title="Hydration Volume" 
          value={`${(totalWaterUsage / 1000).toFixed(1)}k L`} 
          subtitle="7-day consumption" 
          glow="glow-box-blue"
          trend="-5%"
          trendDown
        />
        <StatCard 
          icon={<Activity size={28} className="text-purple-400" />} 
          title="Avg Soil Moisture" 
          value={`${avgMoisture.toFixed(1)}%`} 
          subtitle="Optimal range: 60-80%" 
          glow="glow-box-purple"
          trend="+2.1%"
        />
        <StatCard 
          icon={<AlertTriangle size={28} className={criticalCrops > 0 ? "text-rose-400 animate-pulse" : "text-gray-400"} />} 
          title="Critical Alerts" 
          value={criticalCrops} 
          subtitle="Requires immediate action" 
          glow={criticalCrops > 0 ? "glow-box-red" : "glow-box"}
          trend={criticalCrops > 0 ? "Urgent" : "Clear"}
          trendDown={criticalCrops === 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2 glass-card rounded-3xl p-6 border-t border-l border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -mr-32 -mt-32 transition-all duration-700 group-hover:bg-teal-500/20"></div>
          
          <div className="flex justify-between items-center mb-6 relative z-10">
            <div>
              <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2">
                <Zap className="text-teal-400" size={20} /> Hydro-Consumption Matrix
              </h3>
              <p className="text-sm text-gray-400 mt-1">Daily water distribution across all sectors</p>
            </div>
            <select className="bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-teal-500/50">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          
          <div className="h-[300px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={waterChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#2dd4bf' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#2dd4bf" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Environmental Conditions */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 border-t border-l border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32 transition-all duration-700 group-hover:bg-blue-500/20"></div>
          
          <h3 className="text-xl font-bold text-gray-100 flex items-center gap-2 mb-6 relative z-10">
            <ThermometerSun className="text-blue-400" size={20} /> Microclimate Sensors
          </h3>
          
          <div className="space-y-6 relative z-10">
            <SensorRow icon={<ThermometerSun />} label="Ambient Temp" value="28.4°C" status="Optimal" color="text-amber-400" barColor="bg-amber-400" progress={65} />
            <SensorRow icon={<Wind />} label="Wind Velocity" value="12 km/h" status="Normal" color="text-sky-400" barColor="bg-sky-400" progress={30} />
            <SensorRow icon={<Droplets />} label="Humidity" value="42%" status="Low" color="text-blue-400" barColor="bg-blue-400" progress={42} />
            <SensorRow icon={<Zap />} label="Solar Radiation" value="840 W/m²" status="High" color="text-purple-400" barColor="bg-purple-400" progress={84} />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 border-t border-l border-white/10">
           <h3 className="text-xl font-bold text-gray-100 mb-6">Crop Viability Analysis</h3>
           <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Moisture (%)" dataKey="A" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.5} />
                <Radar name="Yield Potential" dataKey="B" stroke="#a855f7" fill="#a855f7" fillOpacity={0.5} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Crop Distribution Pie */}
        <motion.div variants={itemVariants} className="glass-card rounded-3xl p-6 border-t border-l border-white/10">
          <h3 className="text-xl font-bold text-gray-100 mb-6">Biodiversity Distribution</h3>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cropTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {cropTypeData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center absolute text */}
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-black text-white">{totalCrops}</span>
              <span className="text-xs text-gray-400 uppercase tracking-widest">Species</span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, title, value, subtitle, glow, trend, trendDown }: any) {
  return (
    <motion.div variants={itemVariants} className={clsx("glass-panel p-6 rounded-3xl relative overflow-hidden group transition-all duration-300 hover:-translate-y-1", glow)}>
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-300 group-hover:scale-110 transform">
        {React.cloneElement(icon, { size: 80 })}
      </div>
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-2xl bg-black/50 border border-white/10 flex items-center justify-center mb-4 shadow-lg">
          {icon}
        </div>
        <h3 className="text-gray-400 font-medium text-sm tracking-wider uppercase mb-1">{title}</h3>
        <div className="flex items-end gap-3 mb-2">
          <p className="text-3xl font-black text-white tracking-tight">{value}</p>
          <span className={clsx("text-sm font-bold mb-1", trendDown ? "text-emerald-400" : "text-rose-400")}>
            {trend}
          </span>
        </div>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>
    </motion.div>
  );
}

function SensorRow({ icon, label, value, status, color, barColor, progress }: any) {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-3">
          <div className={clsx("p-2 rounded-lg bg-black/40 border border-white/5", color)}>
            {React.cloneElement(icon, { size: 16 })}
          </div>
          <span className="text-sm font-medium text-gray-300">{label}</span>
        </div>
        <div className="text-right">
          <span className="text-sm font-bold text-white block">{value}</span>
          <span className={clsx("text-xs", color)}>{status}</span>
        </div>
      </div>
      <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          className={clsx("h-full rounded-full", barColor)} 
        />
      </div>
    </div>
  );
}
