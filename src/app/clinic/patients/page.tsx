'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Search, UserPlus, ChevronRight, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

interface Patient {
  id: string;
  name: string;
  phone: string;
  city: string;
  state: string;
}

export default function ClinicPatientsPage() {
  const navigate = useNavigate();
  const [clinicId, setClinicId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cid = localStorage.getItem('clinic_id');
    if (!cid) {
      navigate('/login/clinic');
      return;
    }
    setClinicId(cid);

    const fetchPatients = async (id: string) => {
      try {
        const res = await apiClient.get(`/patient/list?clinic_id=${id}`);
        if (res.data.status === 'success') {
          const formatted = res.data.patients.map((p: any) => ({
            id: p.patient_id,
            name: p.patient_name,
            phone: p.phone_number,
            city: p.city,
            state: p.state
          }));
          setPatients(formatted);
        }
      } catch (err) {
        console.error('Error fetching patients', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPatients(cid);
  }, [navigate]);

  const filtered = patients.filter(p => 
    p.id.toLowerCase().includes(searchText.toLowerCase()) ||
    p.name.toLowerCase().includes(searchText.toLowerCase()) ||
    p.phone.includes(searchText)
  );

  const handleDeletePatient = async (e: React.MouseEvent, patId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to remove this patient?')) return;
    try {
      const res = await apiClient.delete(`/patient/${patId}`);
      if (res.data.status === 'success') {
        setPatients(prev => prev.filter(p => p.id !== patId));
      } else {
        alert(res.data.message || 'Failed to delete patient');
      }
    } catch (err: any) {
      alert(`Error deleting patient: ${err?.response?.data?.message || err.message}`);
    }
  };

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="max-w-5xl mx-auto px-6 py-8 pb-32">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Patients</h1>
            <p className="text-cyan-400 font-medium mt-1">Manage patient records</p>
          </div>
          <button 
            onClick={() => navigate('/clinic/patients/add')}
            className="mt-4 md:mt-0 flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all hover:scale-105"
          >
            <UserPlus size={20} className="mr-2" />
            Generate Patient ID
          </button>
        </div>

        <div className="relative mb-8">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input 
            type="text" 
            placeholder="Search by ID, name, or phone..." 
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full bg-[#0a1f44]/80 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500 transition-all shadow-lg"
          />
        </div>

        <div className="bg-[#0a1f44] border border-white/10 rounded-3xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
            <h2 className="text-lg font-bold flex items-center">
              <User size={20} className="mr-2 text-cyan-400" />
              Patient Directory
            </h2>
            {loading && <div className="animate-spin w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full"></div>}
          </div>

          <div className="divide-y divide-white/5">
            {!loading && filtered.length === 0 ? (
              <div className="p-12 text-center text-white/50">
                No patients found.
              </div>
            ) : (
              filtered.map(pat => (
                <div 
                  key={pat.id} 
                  onClick={() => navigate(`/clinic/patients/${pat.id}`)}
                  className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-cyan-500/50 transition-colors">
                      <User size={20} className="text-white/70 group-hover:text-cyan-400 transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">{pat.name}</h3>
                      <p className="text-sm text-white/60">ID: {pat.id} • {pat.phone}</p>
                      {(pat.city || pat.state) && (
                        <p className="text-xs text-white/40 mt-1">{pat.city}{pat.city && pat.state ? ', ' : ''}{pat.state}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={(e) => handleDeletePatient(e, pat.id)}
                      className="p-2 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Remove Patient"
                    >
                      <Trash2 size={20} />
                    </button>
                    <ChevronRight size={20} className="text-white/30 group-hover:text-white/80 transition-colors" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}

