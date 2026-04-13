'use client';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Phone, LogOut, ArrowLeft } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function ClinicProfile() {
  const navigate = useNavigate();
  const [clinicId, setClinicId] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    const id = localStorage.getItem('clinic_id');
    if (!id) {
      navigate('/');
    } else {
      setClinicId(id);
      setClinicName(localStorage.getItem('clinic_name') || 'Clinic Administrator');
      setEmail(localStorage.getItem('clinic_email') || 'contact@clinic.com');
      setPhone(localStorage.getItem('clinic_phone') || 'No contact provided');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('clinic_id');
    localStorage.removeItem('clinic_name');
    localStorage.removeItem('clinic_email');
    localStorage.removeItem('clinic_phone');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#101434] text-white">
      <div className="max-w-md mx-auto px-6 py-12 space-y-8">
        <button onClick={() => navigate(-1)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
          <ArrowLeft size={24} />
        </button>

        <div className="flex flex-col items-center space-y-4">
          <div className="w-24 h-24 rounded-full bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <Building2 size={40} className="text-cyan-400" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-center">{clinicName}</h1>
          <p className="text-white/70">ID: {clinicId}</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center space-x-4 pb-4 border-b border-white/10">
            <Mail className="text-white/60" size={20} />
            <div className="flex flex-col">
              <span className="text-xs text-white/50 font-semibold mb-0.5">Email</span>
              <span className="text-sm">{email}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4 pb-4 border-b border-white/10">
            <Phone className="text-white/60" size={20} />
            <div className="flex flex-col">
              <span className="text-xs text-white/50 font-semibold mb-0.5">Contact Number</span>
              <span className="text-sm">{phone}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-white/30 italic">Patient & Doctor management active</span>
            <button onClick={handleLogout} className="flex items-center text-red-400 hover:text-red-300 font-semibold transition">
              <LogOut size={18} className="mr-2" /> Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

