'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Search, UserPlus, ChevronRight, Trash2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

interface Doctor {
  id: string;
  name: string;
  phone: string;
  specialization: string;
  active: boolean;
}

export default function ClinicDoctorsPage() {
  const navigate = useNavigate();
  const [clinicId, setClinicId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cid = localStorage.getItem('clinic_id');
    if (!cid) {
      navigate('/login/clinic');
      return;
    }
    setClinicId(cid);

    const fetchDoctors = async (id: string) => {
      try {
        const res = await apiClient.get(`/clinic/doctors?clinic_id=${id}`);
        if (res.data.status === 'success') {
          const formatted = res.data.doctors.map((d: any) => ({
            id: d.doctor_id,
            name: d.doctor_name,
            phone: d.doctor_phone,
            specialization: d.specialization,
            active: d.is_active
          }));
          setDoctors(formatted);
        }
      } catch (err) {
        console.error('Error fetching doctors', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors(cid);
  }, [navigate]);

  const filtered = doctors.filter(d => 
    d.id.toLowerCase().includes(searchText.toLowerCase()) ||
    d.name.toLowerCase().includes(searchText.toLowerCase()) ||
    d.specialization.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleDeleteDoctor = async (e: React.MouseEvent, docId: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to remove this doctor?')) return;
    try {
      const res = await apiClient.delete(`/clinic/doctor/${docId}`);
      if (res.data.status === 'success') {
        setDoctors(prev => prev.filter(d => d.id !== docId));
      } else {
        alert(res.data.message || 'Failed to delete doctor');
      }
    } catch (err: any) {
      alert(`Error deleting doctor: ${err?.response?.data?.message || err.message}`);
    }
  };

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="max-w-5xl mx-auto px-6 py-8 pb-32">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Doctors</h1>
            <p className="text-cyan-400 font-medium mt-1">Manage your clinic staff</p>
          </div>
          <button 
            onClick={() => navigate('/clinic/doctors/add')}
            className="mt-4 md:mt-0 flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all hover:scale-105"
          >
            <UserPlus size={20} className="mr-2" />
            Add Doctor
          </button>
        </div>

        <div className="relative mb-8">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input 
            type="text" 
            placeholder="Search by ID, name, or specialization..." 
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full bg-[#0a1f44]/80 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500 transition-all shadow-lg"
          />
        </div>

        <div className="bg-[#0a1f44] border border-white/10 rounded-3xl shadow-xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
            <h2 className="text-lg font-bold flex items-center">
              <Stethoscope size={20} className="mr-2 text-cyan-400" />
              Doctor Directory
            </h2>
            {loading && <div className="animate-spin w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full"></div>}
          </div>

          <div className="divide-y divide-white/5">
            {!loading && filtered.length === 0 ? (
              <div className="p-12 text-center text-white/50">
                No doctors found.
              </div>
            ) : (
              filtered.map(doc => (
                <div 
                  key={doc.id} 
                  onClick={() => navigate(`/clinic/doctors/${doc.id}`)}
                  className="flex items-center justify-between p-6 hover:bg-white/5 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-cyan-500/50 transition-colors">
                      <Stethoscope size={24} className="text-white/70 group-hover:text-cyan-400 transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">{doc.name}</h3>
                      <p className="text-sm text-white/60">ID: {doc.id} • {doc.specialization}</p>
                      <p className="text-xs text-white/40 mt-1">Phone: {doc.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 mr-2 rounded-full text-xs font-bold border ${doc.active ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-orange-500/20 text-orange-400 border-orange-500/30'}`}>
                      {doc.active ? 'Active' : 'Inactive'}
                    </span>
                    <button 
                      onClick={(e) => handleDeleteDoctor(e, doc.id)}
                      className="p-2 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Remove Doctor"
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

