'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Lock, ArrowLeft, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAppStore } from '@/store/appStore';

export default function DoctorLoginPage() {
  const navigate = useNavigate();
  const setGlobalDoctorId = useAppStore((state) => state.setDoctorId);
  const [doctorId, setDoctorId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !password) return;
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/login', {
        doctor_id: doctorId,
        password: password
      });

      if (response.data.status === 'success') {
        setGlobalDoctorId(doctorId);
        localStorage.setItem('doctor_id', doctorId);
        localStorage.setItem('doctor_name', response.data.doctor_name || '');
        localStorage.setItem('doctor_phone', response.data.doctor_phone || '');
        localStorage.setItem('specialization', response.data.specialization || '');
        navigate('/doctor/dashboard');
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#101434] via-[#1d4a91] to-[#4ab0d1] text-white flex flex-col justify-center items-center py-12 px-6">
      <button 
        onClick={() => navigate(-1)}
        className="absolute top-12 left-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
      >
        <ArrowLeft size={24} />
      </button>

      <div className="w-full max-w-md space-y-8 z-10 flex flex-col pt-8">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-24 h-24 flex items-center justify-center rounded-full bg-white/10 border border-white/20 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <Stethoscope size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Doctor Login</h1>
          <p className="text-white/80 text-sm text-center">Access your cases and start documentation.</p>
        </div>

        <form onSubmit={handleLogin} className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white/90 ml-1">Doctor ID</label>
              <div className="bg-white/10 border border-white/20 rounded-2xl flex items-center px-4 py-3 focus-within:border-white focus-within:bg-white/15 transition-all">
                <Stethoscope size={18} className="text-white/60 mr-3" />
                <input 
                  type="text" 
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  placeholder="Enter Doctor ID (e.g. DOC456)"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/40 text-base"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white/90 ml-1">Password</label>
              <div className="bg-white/10 border border-white/20 rounded-2xl flex items-center px-4 py-3 focus-within:border-white focus-within:bg-white/15 transition-all">
                <Lock size={18} className="text-white/60 mr-3" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/40 text-base"
                  required
                />
              </div>
              <button type="button" onClick={() => navigate('/login/doctor/forgot-password')} className="inline-block mt-2 ml-1 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors">
                Forgot Password?
              </button>
            </div>
          </div>

          {error && <p className="text-red-300 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-white text-black font-semibold rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex justify-center items-center space-x-2 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <span>Login as Doctor</span>}
          </button>
        </form>
      </div>
    </div>
  );
}

