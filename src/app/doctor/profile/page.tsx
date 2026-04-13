'use client';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Phone, LogOut, ArrowLeft, Tag } from 'lucide-react';

export default function DoctorProfile() {
  const navigate = useNavigate();
  const [doctorId, setDoctorId] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [doctorPhone, setDoctorPhone] = useState('');
  const [specialization, setSpecialization] = useState('');

  useEffect(() => {
    const did = localStorage.getItem('doctor_id');
    if (!did) {
      navigate('/');
    } else {
      setDoctorId(did);
      setDoctorName(localStorage.getItem('doctor_name') || 'Medical Professional');
      setDoctorPhone(localStorage.getItem('doctor_phone') || 'No contact provided');
      setSpecialization(localStorage.getItem('specialization') || 'General Practitioner');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('doctor_id');
    localStorage.removeItem('doctor_name');
    localStorage.removeItem('doctor_phone');
    localStorage.removeItem('specialization');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#061a38] text-white">
      <div className="max-w-md mx-auto px-6 py-12 space-y-8">
        <button onClick={() => navigate(-1)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
          <ArrowLeft size={24} />
        </button>

        <div className="flex flex-col items-center space-y-4">
          <div className="w-24 h-24 rounded-full bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <Stethoscope size={40} className="text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-center">{doctorName}</h1>
          <p className="text-white/70">ID: {doctorId}</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center space-x-4 pb-4 border-b border-white/10">
            <Tag className="text-white/60" size={20} />
            <div className="flex flex-col">
              <span className="text-xs text-white/50 font-semibold mb-0.5">Specialization</span>
              <span className="text-sm">{specialization}</span>
            </div>
          </div>
          <div className="flex items-center space-x-4 pb-4 border-b border-white/10">
            <Phone className="text-white/60" size={20} />
            <div className="flex flex-col">
              <span className="text-xs text-white/50 font-semibold mb-0.5">Contact Number</span>
              <span className="text-sm">{doctorPhone}</span>
            </div>
          </div>

          <div className="flex items-center justify-end pt-2">
            <button onClick={handleLogout} className="flex items-center text-red-400 hover:text-red-300 font-semibold transition">
              <LogOut size={18} className="mr-2" /> Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

