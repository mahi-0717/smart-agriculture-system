import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Leaf, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useStore();
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      login({
        id: 'user-' + Math.random().toString(36).substr(2, 9),
        name: 'Commander Shepard',
        email: 'admin@nexus.ag',
        role: 'admin',
        farmName: 'Sector 7G Alpha'
      }, 'mock-jwt-token-12345');
      navigate('/');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Insane Background Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none animate-float"></div>
      
      {/* Tech Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10"
      >
        <div className="glass-card rounded-[2rem] p-8 md:p-12 border-t border-l border-white/20 shadow-[0_0_50px_rgba(45,212,191,0.15)] relative overflow-hidden">
          {/* Decorative Corner Lines */}
          <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-teal-500/50 rounded-tl-[2rem]"></div>
          <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-teal-500/50 rounded-br-[2rem]"></div>

          <div className="text-center mb-10">
            <motion.div 
              initial={{ rotate: -90, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-20 h-20 bg-gradient-to-br from-teal-400 to-emerald-600 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(45,212,191,0.5)] glow-box relative"
            >
              <div className="absolute inset-0 bg-white/20 rounded-2xl animate-ping opacity-20"></div>
              <Leaf size={40} className="text-black relative z-10" />
            </motion.div>
            <h1 className="text-4xl font-black tracking-tighter text-white mb-2">NEXUS<span className="text-teal-400">AG</span></h1>
            <p className="text-gray-400 font-mono text-sm uppercase tracking-widest flex items-center justify-center gap-2">
              <ShieldCheck size={14} className="text-teal-400" /> Secure Terminal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {isRegistering && (
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-gray-500 group-focus-within:text-teal-400 transition-colors font-mono text-xs">ID</span>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Operator Alias"
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 focus:bg-black/60 transition-all font-mono text-sm"
                  />
                </div>
              )}
              
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="text-gray-500 group-focus-within:text-teal-400 transition-colors" size={18} />
                </div>
                <input 
                  type="email" 
                  placeholder="System Identification (Email)"
                  required
                  defaultValue="admin@nexus.ag"
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 focus:bg-black/60 transition-all font-mono text-sm"
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="text-gray-500 group-focus-within:text-teal-400 transition-colors" size={18} />
                </div>
                <input 
                  type="password" 
                  placeholder="Access Code (Password)"
                  required
                  defaultValue="password123"
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:border-teal-500/50 focus:bg-black/60 transition-all font-mono text-sm"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-black font-black py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(45,212,191,0.4)] hover:shadow-[0_0_30px_rgba(45,212,191,0.6)] disabled:opacity-70 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  {isRegistering ? 'Initialize Operator' : 'Establish Connection'} 
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-gray-400 hover:text-white text-sm font-medium transition-colors border-b border-transparent hover:border-white/20 pb-1"
            >
              {isRegistering ? 'Return to Access Portal' : 'Request New Operator ID'}
            </button>
          </div>
        </div>

        {/* Fake console text below */}
        <div className="mt-8 text-center text-[10px] font-mono text-teal-500/30 opacity-70">
          <p>Initializing connection to server node [7G.Alpha]...</p>
          <p>Handshake established. Awaiting authentication.</p>
          <p>MERN.Stack.Simulation_Engine_v4.2.0</p>
        </div>
      </motion.div>
    </div>
  );
}
