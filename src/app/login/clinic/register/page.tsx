'use client';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Phone, Lock, MapPin, Map, Hash, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function ClinicRegisterPage() {
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [form, setForm] = useState({
    clinic_name: '',
    clinic_phone: '',
    clinic_email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    password: '',
    confirm_password: ''
  });

  const updateField = (key: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validations
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    if (form.clinic_phone.length !== 10 || !/^[6-9]/.test(form.clinic_phone)) {
      setError('Phone number must be 10 digits and start with 6, 7, 8, or 9');
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.post('/clinic/register', {
        clinic_name: form.clinic_name,
        clinic_phone: form.clinic_phone,
        clinic_email: form.clinic_email,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        password: form.password
      });

      if (response.data.status === 'success') {
        setSuccess('Clinic registered successfully! Redirecting to login...');
        setTimeout(() => {
          navigate('/login/clinic');
        }, 2000);
      } else {
        setError(response.data.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#101434] via-[#1d4a91] to-[#4ab0d1] text-white flex flex-col justify-center items-center py-12 px-6">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-500/10 blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full translate-x-1/2 translate-y-1/2"></div>

      <button 
        onClick={() => navigate(-1)}
        className="absolute top-8 left-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors z-20"
      >
        <ArrowLeft size={24} />
      </button>

      <div className="w-full max-w-2xl space-y-8 z-10 py-8">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-20 h-20 flex items-center justify-center rounded-full bg-white/10 border border-white/20 shadow-lg">
            <Building2 size={36} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Register Your Clinic</h1>
          <p className="text-white/60 text-sm text-center max-w-sm">
            Join CaseCraft to streamline your clinical documentation and staff management.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-2xl text-red-300 text-sm text-center animate-in fade-in zoom-in-95">
            {error}
          </div>
        )}

        {success && (
          <div className="p-4 bg-green-500/20 border border-green-500/30 rounded-2xl text-green-300 text-sm text-center animate-in fade-in zoom-in-95 flex items-center justify-center">
            <CheckCircle2 size={18} className="mr-2" />
            {success}
          </div>
        )}

        <form onSubmit={handleRegister} className="p-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-[2.5rem] shadow-2xl space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Clinic Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Clinic Name</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Building2 size={18} className="text-white/40 mr-3" />
                <input 
                  type="text" 
                  value={form.clinic_name}
                  onChange={(e) => updateField('clinic_name', e.target.value)}
                  placeholder="e.g. Apollo Dental"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>

            {/* Clinic Phone */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Clinic Phone</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Phone size={18} className="text-white/40 mr-3" />
                <input 
                  type="tel" 
                  value={form.clinic_phone}
                  onChange={(e) => updateField('clinic_phone', e.target.value)}
                  placeholder="10-digit mobile number"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            {/* Clinic Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Clinic Email</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Mail size={18} className="text-white/40 mr-3" />
                <input 
                  type="email" 
                  value={form.clinic_email}
                  onChange={(e) => updateField('clinic_email', e.target.value)}
                  placeholder="clinic@example.com"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>

            {/* Pincode */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Pincode</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Hash size={18} className="text-white/40 mr-3" />
                <input 
                  type="text" 
                  value={form.pincode}
                  onChange={(e) => updateField('pincode', e.target.value)}
                  placeholder="6-digit Pincode"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  maxLength={6}
                  required
                />
              </div>
            </div>

            {/* Address */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Full Address</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <MapPin size={18} className="text-white/40 mr-3" />
                <input 
                  type="text" 
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Street, Area, Landmark"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">City</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Map size={18} className="text-white/40 mr-3" />
                <input 
                  type="text" 
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="City"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>

            {/* State */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">State</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Map size={18} className="text-white/40 mr-3" />
                <input 
                  type="text" 
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="State"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Create Password</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Lock size={18} className="text-white/40 mr-3" />
                <input 
                  type="password" 
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="••••••••"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Confirm Password</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl flex items-center px-4 py-3 focus-within:border-white/40 transition-all">
                <Lock size={18} className="text-white/40 mr-3" />
                <input 
                  type="password" 
                  value={form.confirm_password}
                  onChange={(e) => updateField('confirm_password', e.target.value)}
                  placeholder="••••••••"
                  className="bg-transparent border-none outline-none w-full text-white placeholder:text-white/20 text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
             <div className="text-[10px] text-white/40 mb-6 px-2">
                By registering, you agree to follow clinical data security standards. Password must contain an uppercase letter, a number, and a special character.
             </div>
             
             <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-white text-[#1d4a91] font-bold rounded-2xl shadow-xl flex justify-center items-center space-x-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100 group"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : (
                  <>
                    <span>Register Clinic</span>
                    <CheckCircle2 size={20} className="opacity-0 group-hover:opacity-100 transition-opacity ml-2" />
                  </>
                )}
              </button>
          </div>
        </form>
        
        <p className="text-center text-white/60 text-sm">
          Already registered?{' '}
          <button onClick={() => navigate('/login/clinic')} className="text-white font-bold hover:underline">
            Login here
          </button>
        </p>
      </div>
    </div>
  );
}

