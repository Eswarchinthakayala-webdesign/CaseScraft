'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

export default function AddPatientPage() {
  const navigate = useNavigate();
  const [clinicId, setClinicId] = useState('');
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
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
  const isValid = name.trim().length > 0 && isValidPhone(phone);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setIsSubmitting(true);
    
    const addPatient = async () => {
      try {
        const res = await apiClient.post('/patient/create', {
          clinic_id: clinicId,
          patient_name: name,
          phone_number: phone,
          city: city,
          state: state
        });
        if (res.data.status === 'success') {
          setCreatedId(res.data.patient_id);
        } else {
          alert(`Failed: ${res.data.message}`);
        }
      } catch (err: any) {
        console.error('Error adding patient', err);
        alert(`Error: ${err.response?.data?.message || err.message}`);
      } finally {
        setIsSubmitting(false);
      }
    };

    addPatient();
  };

  const copyCreds = () => {
    if (createdId) {
      navigator.clipboard.writeText(createdId);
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
            <h1 className="text-3xl font-bold tracking-tight">New Patient</h1>
            <p className="text-cyan-400 font-medium mt-1">Generate an ID for a new clinic patient</p>
          </div>
        </div>

        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="bg-[#0a1f44]/80 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-xl space-y-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-white/80 ml-1">Patient Name <span className="text-red-400">*</span></label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none" />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-white/80 ml-1">Phone Number <span className="text-red-400">*</span></label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required className={`w-full bg-white/5 border ${phone && !isValidPhone(phone) ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none`} placeholder="10-digit mobile number" />
                {phone && !isValidPhone(phone) && <p className="text-red-400 text-xs mt-1">Must be exactly 10 digits starting with 6-9</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-white/80 ml-1">City</label>
                  <input type="text" value={city} onChange={e => setCity(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-white/80 ml-1">State</label>
                  <input type="text" value={state} onChange={e => setState(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500 focus:outline-none" />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isValid || isSubmitting}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex justify-center items-center"
            >
              {isSubmitting ? <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div> : 'Save & Generate ID'}
            </button>
          </form>

          {createdId && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-3xl p-8 shadow-xl animate-in zoom-in-95 slide-in-from-bottom-4">
              <h3 className="text-sm font-bold text-green-400/80 mb-2 uppercase tracking-wide">
                Generated Patient ID
              </h3>
              
              <div className="flex justify-between items-center bg-white/5 rounded-xl px-6 py-4 border border-white/10 mb-4">
                <span className="font-bold text-2xl tracking-widest">{createdId}</span>
                <button
                  onClick={copyCreds}
                  className={`p-3 rounded-xl transition-all ${copied ? 'bg-green-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                >
                  {copied ? <CheckCircle2 size={24} /> : <Copy size={24} />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

