'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, ArrowLeft, Copy, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

export default function AddDoctorPage() {
  const navigate = useNavigate();
  const [clinicId, setClinicId] = useState('');
  
  const [doctorName, setDoctorName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialization, setSpecialization] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentials, setCredentials] = useState<{ id: string; pass: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const cid = localStorage.getItem('clinic_id');
    if (!cid) {
      navigate('/login/clinic');
      return;
    }
    setClinicId(cid);
  }, [navigate]);

  const isValidPhone = (p: string) => /^[6-9]\d{9}$/.test(p);
  const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const isValid = doctorName.trim().length > 2 && isValidPhone(phone) && isValidEmail(email) && specialization.trim().length > 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setIsSubmitting(true);
    
    const addDoctor = async () => {
      try {
        const res = await apiClient.post('/clinic/add-doctor', {
          clinic_id: clinicId,
          doctor_name: doctorName,
          doctor_phone: phone,
          doctor_email: email,
          specialization: specialization
        });
        if (res.data.status === 'success') {
          setCredentials({
            id: res.data.doctor_id,
            pass: res.data.password
          });
        } else {
          alert(`Failed: ${res.data.message}`);
        }
      } catch (err: any) {
        console.error('Error adding doctor', err);
        alert(`Error: ${err.response?.data?.message || err.message}`);
      } finally {
        setIsSubmitting(false);
      }
    };

    addDoctor();
  };

  const copyCreds = () => {
    if (credentials) {
      navigator.clipboard.writeText(`Doctor ID: ${credentials.id}\nPassword: ${credentials.pass}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="max-w-2xl mx-auto px-6 py-8 pb-32">
        <div className="flex items-center space-x-4 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition border border-white/10">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Register Doctor</h1>
            <p className="text-cyan-400 font-medium mt-1">Add a new doctor to your clinic staff</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#0a1f44]/80 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-xl space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white/80 ml-1">Doctor Name</label>
              <input type="text" value={doctorName} onChange={e => setDoctorName(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none" />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white/80 ml-1">Phone Number</label>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required className={`w-full bg-white/5 border ${phone && !isValidPhone(phone) ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none`} placeholder="10-digit mobile number" />
              {phone && !isValidPhone(phone) && <p className="text-red-400 text-xs mt-1">Must be exactly 10 digits starting with 6-9</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white/80 ml-1">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={`w-full bg-white/5 border ${email && !isValidEmail(email) ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none`} placeholder="name@domain.com" />
              {email && !isValidEmail(email) && <p className="text-red-400 text-xs mt-1">Please enter a valid email address</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-white/80 ml-1">Specialization</label>
              <input type="text" value={specialization} onChange={e => setSpecialization(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none" />
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex justify-center items-center"
          >
            {isSubmitting ? <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div> : 'Generate Credentials'}
          </button>
        </form>

        {credentials && (
          <div className="mt-8 bg-green-500/10 border border-green-500/30 rounded-3xl p-8 shadow-xl animate-in zoom-in-95 slide-in-from-bottom-4">
            <h3 className="text-lg font-bold text-green-400 flex items-center mb-6">
              <CheckCircle2 size={24} className="mr-2" /> Doctor Successfully Registered
            </h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center py-3 border-b border-green-500/20">
                <span className="text-white/60">Doctor ID</span>
                <span className="font-bold text-lg">{credentials.id}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-green-500/20">
                <span className="text-white/60">Password</span>
                <span className="font-bold text-lg font-mono">{credentials.pass}</span>
              </div>
            </div>

            <button
              onClick={copyCreds}
              className={`w-full py-4 rounded-xl font-bold flex justify-center items-center transition-all ${
                copied ? 'bg-green-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              {copied ? <><CheckCircle2 size={20} className="mr-2" /> Copied</> : <><Copy size={20} className="mr-2" /> Copy Credentials</>}
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

