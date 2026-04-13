'use client';

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, User, Phone, MapPin, Calendar, 
  FileText, PlusCircle, Clock, ChevronRight
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CaseRow, CaseItem } from '@/components/ui/CaseRow';
import { apiClient } from '@/lib/api';

export default function ClinicPatientDetail() {
  const navigate = useNavigate();
  const params = useParams();
  const patientId = params.id as string;
  const [clinicId, setClinicId] = useState('');
  const [patient, setPatient] = useState<any>(null);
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
        // Since there's no direct patient details endpoint, we fetch the list and find the patient
        const [patientsRes, casesRes] = await Promise.all([
          apiClient.get(`/patient/list?clinic_id=${cid}`),
          apiClient.get(`/cases/clinic/${cid}`)
        ]);

        if (patientsRes.data.status === 'success') {
          const foundPatient = patientsRes.data.patients.find((p: any) => p.patient_id === patientId);
          if (foundPatient) {
            setPatient(foundPatient);
          } else {
            // Fallback if not found in list (should not happen if ID is valid)
            setPatient({
              patient_id: patientId,
              patient_name: 'Patient Record Sample',
              phone_number: '+91 88888 88888',
              city: 'Unknown',
              state: 'Unknown'
            });
          }
        }

        if (casesRes.data.status === 'success') {
          const filtered = casesRes.data.cases
            .filter((c: any) => c.patient_id === patientId)
            .map((c: any) => ({
              id: c.case_id,
              patientId: c.patient_id,
              title: `Consultation - ${c.doctor_id || 'Case ' + c.case_id}`,
              date: c.updated_at || c.date,
              status: c.status === 'in_progress' ? 'inProgress' : (c.status === 'draft' ? 'inDraft' : (c.status || 'pending')),
              entryMode: c.entry_mode || 'speech'
            }));
          setCases(filtered);
        }
      } catch (e) {
        console.error('Error fetching patient details:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [patientId, router]);

  if (loading) {
     return (
       <div className="flex bg-[#061a38] h-screen items-center justify-center">
         <div className="animate-spin w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
       </div>
     );
  }

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="max-w-6xl mx-auto px-6 py-8 pb-32">
        
        {/* Header / Patient Card */}
        <div className="bg-[#0a1f44] border border-white/10 rounded-3xl p-8 mb-8 relative overflow-hidden shadow-2xl">
           <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] rounded-full"></div>
           
           <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-400 to-cyan-600 flex items-center justify-center shadow-xl">
                 <User size={48} className="text-white" />
              </div>
              
              <div className="flex-1 text-center md:text-left">
                 <button onClick={() => navigate(-1)} className="mb-4 flex items-center text-xs font-bold text-blue-400 uppercase tracking-widest hover:text-blue-300 transition-colors">
                    <ArrowLeft size={14} className="mr-1" /> Back to Directory
                 </button>
                 <h1 className="text-3xl font-bold text-white">{patient?.patient_name}</h1>
                 <p className="text-blue-400 font-medium mb-4 flex items-center justify-center md:justify-start">
                   <MapPin size={14} className="mr-1" /> {patient?.city}, {patient?.state}
                 </p>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-white/60">
                    <div className="flex items-center space-x-2">
                       <Phone size={16} className="text-white/30" />
                       <span>{patient?.phone_number}</span>
                    </div>
                  </div>
               </div>

              <div className="flex flex-col items-center md:items-end space-y-3">
                 <div className="bg-white/5 px-4 py-2 rounded-xl text-center border border-white/10">
                    <span className="text-[10px] font-bold text-white/40 uppercase block mb-1">Clinic ID</span>
                    <span className="text-sm font-bold text-white font-mono">{patientId}</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Patient's Case History */}
        <div className="bg-[#0a1f44] border border-white/10 rounded-3xl overflow-hidden shadow-xl">
           <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center">
                 <Clock size={20} className="mr-2 text-blue-400" /> Clinical History
              </h3>
              <span className="text-xs text-white/40">{cases.length} Consultations</span>
           </div>
           <div className="p-6 space-y-4">
              {cases.length === 0 ? (
                <div className="py-12 text-center text-white/40 italic">
                   No clinical history found for this patient.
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
