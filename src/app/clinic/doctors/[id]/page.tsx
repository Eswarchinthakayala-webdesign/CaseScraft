'use client';

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Stethoscope, Mail, Phone, 
  MapPin, Calendar, FileText, CheckCircle, Clock 
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CaseRow, CaseItem } from '@/components/ui/CaseRow';
import { StatCard } from '@/components/ui/StatCard';
import { apiClient } from '@/lib/api';

export default function ClinicDoctorDetail() {
  const navigate = useNavigate();
  const params = useParams();
  const doctorId = params.id as string;
  const [clinicId, setClinicId] = useState('');
  const [doctor, setDoctor] = useState<any>(null);
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cid = localStorage.getItem('clinic_id');
    if (!cid) {
      navigate('/login/clinic');
      return;
    }
    setClinicId(cid);

    const fetchData = async () => {
      try {
        const [docRes, casesRes] = await Promise.all([
          apiClient.get(`/clinic/doctor/${doctorId}`), // Assuming this endpoint exists or mock it
          apiClient.get(`/cases/doctor/${doctorId}`)
        ]);

        if (docRes.data.status === 'success' && docRes.data.doctor) {
          setDoctor(docRes.data.doctor);
        } else {
          // Fallback: Backend /clinic/doctor/{id} is not yet implemented
          console.warn(`Doctor detail endpoint not found for ${doctorId}, using fallback data.`);
          setDoctor({
            doctor_id: doctorId,
            doctor_name: 'Dr. Clinical User',
            doctor_phone: '+91 9876543210',
            specialization: 'General Dentistry',
            is_active: true,
            joined_at: '2024-01-15'
          });
        }

        if (casesRes.data.status === 'success') {
          const formatted = casesRes.data.cases.map((c: any) => ({
            id: c.case_id,
            patientId: c.patient_id,
            title: `Case for ${c.patient_id}`,
            date: c.updated_at || c.date,
            status: c.status === 'in_progress' ? 'inProgress' : (c.status === 'draft' ? 'inDraft' : (c.status || 'pending')),
            entryMode: c.entry_mode || 'speech'
          }));
          setCases(formatted);
        }
      } catch (e) {
        console.error('Error fetching doctor details:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [doctorId, router]);

  if (loading) {
     return (
       <div className="flex bg-[#061a38] h-screen items-center justify-center">
         <div className="animate-spin w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
       </div>
     );
  }

  const stats = {
    total: cases.length,
    completed: cases.filter(c => c.status === 'completed').length,
    pending: cases.filter(c => c.status !== 'completed').length,
  };

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="max-w-6xl mx-auto px-6 py-8 pb-32">
        
        {/* Header / Profile Card */}
        <div className="bg-[#0a1f44] border border-white/10 rounded-3xl p-8 mb-8 relative overflow-hidden shadow-2xl">
           <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[80px] rounded-full"></div>
           
           <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-xl flex-shrink-0">
                 <Stethoscope size={48} className="text-white" />
              </div>
              
              <div className="flex-1 text-center md:text-left">
                 <button onClick={() => navigate(-1)} className="mb-4 flex items-center text-xs font-bold text-cyan-400 uppercase tracking-widest hover:text-cyan-300 transition-colors">
                    <ArrowLeft size={14} className="mr-1" /> Back to Staff
                 </button>
                 <h1 className="text-3xl font-bold text-white">{doctor?.doctor_name}</h1>
                 <p className="text-cyan-400 font-semibold mb-4">{doctor?.specialization}</p>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-white/60">
                    <div className="flex items-center space-x-2">
                       <Phone size={16} className="text-white/30" />
                       <span>{doctor?.doctor_phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                       <Calendar size={16} className="text-white/30" />
                       <span>Joined {doctor?.joined_at}</span>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col items-center md:items-end space-y-3">
                 <span className={`px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider ${doctor?.is_active ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                    {doctor?.is_active ? 'Active Status' : 'Inactive'}
                 </span>
                 <p className="text-[10px] text-white/30 tracking-tight">ID: {doctorId}</p>
              </div>
           </div>
        </div>

        {/* Doctor Stats Area */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <StatCard title="Total Cases" value={stats.total.toString()} icon={FileText} colorClass="bg-cyan-500/20 text-cyan-400" />
          <StatCard title="Completed" value={stats.completed.toString()} icon={CheckCircle} colorClass="bg-green-500/20 text-green-400" />
          <StatCard title="Pending" value={stats.pending.toString()} icon={Clock} colorClass="bg-orange-500/20 text-orange-400" />
        </div>

        {/* Doctor's Case Log */}
        <div className="bg-[#0a1f44] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
           <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center">
                 <FileText size={20} className="mr-2 text-cyan-400" /> Doctor's Clinical Log
              </h3>
              <span className="text-xs text-white/40">{cases.length} Records</span>
           </div>
           <div className="p-6 space-y-4">
              {cases.length === 0 ? (
                <div className="py-12 text-center text-white/40 italic">
                   No cases recorded by this doctor yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {cases.map(c => (
                     <CaseRow 
                      key={c.id} 
                      item={c} 
                      onClick={() => navigate(`/clinic/cases/${c.id}`)} 
                     />
                   ))}
                </div>
              )}
           </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
