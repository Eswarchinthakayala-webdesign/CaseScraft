'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, ArrowLeft, Loader2, KeyRound, Lock } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function ClinicForgotPassword() {
  const navigate = useNavigate();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [clinicId, setClinicId] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicId) return;

    setLoading(true);
    setError('');

    try {
      const response = await apiClient.post('/clinic/forgot-password/send-otp', {
        clinic_id: clinicId
      });

      if (response.data.status === 'success') {
        setStep(2);
        setSuccess('OTP sent successfully to the registered clinical email address.');
      } else {
        setError(response.data.message || 'Verification failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || !newPassword) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await apiClient.post('/clinic/forgot-password/reset', {
        clinic_id: clinicId,
        otp: otp,
        new_password: newPassword
      });

      if (response.data.status === 'success') {
        setSuccess('Password reset successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login/clinic');
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to reset password');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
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

      <div className="w-full max-w-md space-y-8 z-10 flex flex-col">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-24 h-24 flex items-center justify-center rounded-full bg-white/10 border border-white/20 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <KeyRound size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-center">Reset Password</h1>
          <p className="text-white/80 text-sm text-center">
            {step === 1 ? 'Enter your Clinic ID to receive an OTP.' : 'Verify OTP and set a new password.'}
          </p>
        </div>

        {success && <div className="p-4 bg-green-500/20 border border-green-500/30 rounded-xl text-green-300 text-sm text-center">{success}</div>}
        {error && <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm text-center">{error}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl space-y-6">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white text-black font-semibold rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex justify-center items-center space-x-2 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : <span>Send Reset OTP</span>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl space-y-6">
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

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-white/90 ml-1">New Password</label>
                <div className="bg-white/10 border border-white/20 rounded-2xl flex items-center px-4 py-3 focus-within:border-white focus-within:bg-white/15 transition-all">
                  <Lock size={18} className="text-white/60 mr-3" />
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password"
                    className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/40 text-base"
                    required
                  />
                </div>
                <p className="text-xs text-white/50 px-2 mt-2">
                  Must be at least 6 characters, containing an uppercase letter, a number, and a special character.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-white text-black font-semibold rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex justify-center items-center space-x-2 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : <span>Reset Password</span>}
            </button>
            <button
              type="button"
              onClick={() => { setStep(1); setOtp(''); setError(''); setSuccess(''); }}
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

