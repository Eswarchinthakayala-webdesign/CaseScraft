'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAppStore } from '@/store/appStore';

export default function ClinicLoginPage() {
  const navigate = useNavigate();
  const setGlobalClinicId = useAppStore((state) => state.setClinicId);
  
  const [step, setStep] = useState<1 | 2>(1);
  const [clinicId, setClinicId] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicId || !password) return;
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/clinic/send-otp', {
        clinic_id: clinicId,
        password: password
      });

      if (response.data.status === 'success') {
        setStep(2);
      } else {
        setError(response.data.message || 'Verification failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;

    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/clinic/verify-otp', {
        clinic_id: clinicId,
        otp: otp
      });

      if (response.data.status === 'success') {
        setGlobalClinicId(clinicId);
        localStorage.setItem('clinic_id', clinicId);
        localStorage.setItem('clinic_name', response.data.clinic_name || '');
        localStorage.setItem('clinic_email', response.data.clinic_email || '');
        localStorage.setItem('clinic_phone', response.data.clinic_phone || '');
        navigate('/clinic/dashboard');
      } else {
        setError(response.data.message || 'Invalid OTP');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred during verification');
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
            <Building2 size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Clinic Login</h1>
          <p className="text-white/80 text-sm text-center">
            {step === 1 ? 'Manage your doctors, patients, and cases.' : 'Enter the OTP sent to your registered email.'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-white/90 ml-1">Clinic ID</label>
                <div className="bg-white/10 border border-white/20 rounded-2xl flex items-center px-4 py-3 focus-within:border-white focus-within:bg-white/15 transition-all">
                  <Building2 size={18} className="text-white/60 mr-3" />
                  <input 
                    type="text" 
                    value={clinicId}
                    onChange={(e) => setClinicId(e.target.value)}
                    placeholder="Enter Clinic ID (e.g. CLI123)"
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
                <button type="button" onClick={() => navigate('/login/clinic/forgot-password')} className="inline-block mt-2 ml-1 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors">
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
              {loading ? <Loader2 size={20} className="animate-spin" /> : <span>Send OTP</span>}
            </button>

            <div className="text-center">
              <p className="text-white/60 text-sm">
                Don't have a clinic account?{' '}
                <button 
                  type="button" 
                  onClick={() => navigate('/login/clinic/register')} 
                  className="text-white font-bold hover:underline"
                >
                  Register Now
                </button>
              </p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-white/90 ml-1">Verification OTP</label>
                <div className="bg-white/10 border border-white/20 rounded-2xl flex items-center px-4 py-3 focus-within:border-white focus-within:bg-white/15 transition-all">
                  <KeyRound size={18} className="text-white/60 mr-3" />
                  <input 
                    type="text" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/40 text-base tracking-widest"
                    maxLength={6}
                    required
                  />
                </div>
              </div>
            </div>

            {error && <p className="text-red-300 text-sm text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white text-black font-semibold rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex justify-center items-center space-x-2 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : <span>Verify & Login</span>}
            </button>
            <button
              type="button"
              onClick={() => { setStep(1); setOtp(''); setError(''); }}
              disabled={loading}
              className="w-full mt-2 py-2 text-white/80 hover:text-white text-sm"
            >
              Go Back
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

