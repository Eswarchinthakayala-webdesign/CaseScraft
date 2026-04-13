'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Search, Trash2, ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

interface DoctorCaseItem {
  caseId: string;
  patientId: string;
  patientName: string | null;
  status: string;
  updatedAt: string;
}

export default function DoctorCasesPage() {
  const navigate = useNavigate();
  const [doctorId, setDoctorId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [cases, setCases] = useState<DoctorCaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  const statuses = ['All', 'Completed', 'Draft', 'InProgress', 'Pending'];

  useEffect(() => {
    const did = localStorage.getItem('doctor_id');
    if (!did) {
      navigate('/login/doctor');
      return;
    }
    setDoctorId(did);

    const fetchCases = async (id: string) => {
      try {
        const res = await apiClient.get(`/cases/doctor/${id}`);
        if (res.data.status === 'success') {
          const formattedCases = res.data.cases.map((c: any) => ({
            caseId: c.case_id,
            patientId: c.patient_id,
            patientName: c.patient_name || null,
            status: c.status === 'in_progress' ? 'InProgress' : c.status.charAt(0).toUpperCase() + c.status.slice(1),
            updatedAt: c.updated_at || c.date
          }));
          setCases(formattedCases);
        }
      } catch (error) {
        console.error('Failed to load cases', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCases(did);
  }, [navigate]);

  const filtered = cases.filter(c => {
    const matchStatus = selectedStatus === 'All' || c.status === selectedStatus;
    const matchSearch =
      searchText === '' ||
      c.caseId.toLowerCase().includes(searchText.toLowerCase()) ||
      c.patientId.toLowerCase().includes(searchText.toLowerCase()) ||
      (c.patientName && c.patientName.toLowerCase().includes(searchText.toLowerCase()));

    return matchStatus && matchSearch;
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Completed': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Draft': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'InProgress': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Pending': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-white/10 text-white/70 border-white/20';
    }
  };

  const deleteCase = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm('Are you sure you want to delete this case?')) {
      try {
        const res = await apiClient.delete(`/cases/${id}`);
        if (res.data.status === 'success') {
          setCases(cases.filter(c => c.caseId !== id));
        } else {
          alert('Failed to delete case');
        }
      } catch (error) {
        console.error('Delete case error', error);
        alert('An error occurred deleting the case');
      }
    }
  };

  return (
    <DashboardLayout role="doctor" idStr={doctorId}>
      <div className="max-w-5xl mx-auto px-6 py-8 pb-32">
        <div className="flex items-center space-x-4 mb-8">
            <button 
                onClick={() => navigate('/doctor/dashboard')}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-white/10"
            >
                <ArrowLeft size={20} />
            </button>
            <div>
                <h1 className="text-3xl font-bold tracking-tight">All Cases</h1>
                <p className="text-cyan-400 font-medium mt-1">Review and manage your complete historical case log</p>
            </div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <input 
              type="text" 
              placeholder="Search Case ID or Patient..." 
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full bg-[#0a1f44]/80 border border-white/10 rounded-2xl pl-12 pr-4 py-4 text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-500 transition-all shadow-lg"
            />
          </div>

          <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
            {statuses.map(s => (
              <button
                key={s}
                onClick={() => setSelectedStatus(s)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                  selectedStatus === s 
                    ? 'bg-white/20 text-white' 
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-[#0a1f44] border border-white/10 rounded-3xl shadow-xl p-16 text-center text-white/50">
            <FileText size={48} className="mx-auto mb-4 text-white/20" />
            <h3 className="text-xl font-bold text-white/80 mb-2">No cases found</h3>
            <p>Try changing your filters or search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(c => (
              <div 
                key={c.caseId} 
                onClick={() => navigate(`/doctor/case/${c.caseId}`)}
                className="bg-[#0a1f44] border border-white/10 hover:border-cyan-500/30 rounded-2xl p-5 shadow-lg flex flex-col transition-all group cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                <div className="flex items-center justify-between mb-4">
                    <div className="p-2 rounded-lg bg-white/5 group-hover:bg-cyan-500/10 transition-colors">
                        <FileText size={20} className="text-white/60 group-hover:text-cyan-400" />
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${getStatusColor(c.status)}`}>
                        {c.status}
                    </span>
                </div>
                
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-1">{c.caseId}</h3>
                <p className="text-sm text-white/60 mb-4 flex-1">Patient: {c.patientName || c.patientId}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <span className="text-xs text-white/40">{c.updatedAt}</span>
                  <button 
                    onClick={(e) => deleteCase(c.caseId, e)}
                    className="p-1.5 text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

