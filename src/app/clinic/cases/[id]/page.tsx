'use client';

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle2, 
  Activity, Layers, ChevronRight, ChevronLeft,
  Stethoscope, Scissors, Ruler, ClipboardList, Thermometer
} from 'lucide-react';
import { LabeledTextField, LabeledTextEditor, YesNoRow } from '@/components/forms/FormFields';
import { ArchView, Tooth } from '@/components/forms/ArchView';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

const PAGES = [
  { id: 'case_history', title: 'Case History', icon: <Stethoscope size={18} /> },
  { id: 'dental_status', title: 'Dental Status', icon: <Activity size={18} /> },
  { id: 'surgical', title: 'Surgical', icon: <Scissors size={18} /> },
  { id: 'pdi', title: 'PDI / Missing Teeth', icon: <Layers size={18} /> },
  { id: 'ortho', title: 'Ortho Assessment', icon: <Ruler size={18} /> },
  { id: 'perio', title: 'Periodontal', icon: <ClipboardList size={18} /> },
  { id: 'soft_tissue', title: 'Soft Tissue', icon: <Thermometer size={18} /> },
];

const INITIAL_UPPER_TEETH: Tooth[] = [
  "18","17","16","15","14","13","12","11",
  "21","22","23","24","25","26","27","28"
].map(n => ({ number: n, condition: 'normal' }));

const INITIAL_LOWER_TEETH: Tooth[] = [
  "48","47","46","45","44","43","42","41",
  "31","32","33","34","35","36","37","38"
].map(n => ({ number: n, condition: 'normal' }));

export default function ClinicCaseReview() {
  const navigate = useNavigate();
  const params = useParams();
  const caseId = params.id as string;
  const [clinicId, setClinicId] = useState('');
  
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const [upperTeeth, setUpperTeeth] = useState<Tooth[]>(INITIAL_UPPER_TEETH);
  const [lowerTeeth, setLowerTeeth] = useState<Tooth[]>(INITIAL_LOWER_TEETH);

  const [form, setForm] = useState<any>({
    chief_complaint: '',
    presenting_illness: '',
    past_medical_history: '',
    medication: '',
    diet: 'veg',
    status: 'Pending'
  });

  useEffect(() => {
    const cid = localStorage.getItem('clinic_id');
    if (!cid) {
      navigate('/login/clinic');
      return;
    }
    setClinicId(cid);

    const fetchCase = async () => {
      try {
        const res = await apiClient.get(`/cases/form/${caseId}`);
        if (res.data.status === 'success' && res.data.form) {
          setForm(res.data.form);
          if (res.data.form.individual_tooth_variations) {
            try {
              const toothData = JSON.parse(res.data.form.individual_tooth_variations);
              if (toothData.upper) setUpperTeeth(toothData.upper);
              if (toothData.lower) setLowerTeeth(toothData.lower);
            } catch (e) {}
          }
        }
      } catch (e) {
        console.error('Error fetching case:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchCase();
  }, [caseId, router]);

  if (loading) {
    return (
      <div className="flex bg-[#061a38] h-screen items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const currentPage = PAGES[currentPageIdx];

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="flex h-full bg-[#061a38] text-white overflow-hidden">
        
        {/* LEFT PANE: Navigation */}
        <div className="w-[300px] h-full flex flex-col bg-[#0a1f44]/50 backdrop-blur-xl border-r border-white/10 relative z-20">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <button onClick={() => navigate(-1)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition text-cyan-400 border border-white/10">
              <ArrowLeft size={18} />
            </button>
            <div className="text-right">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block">Review Case</span>
              <h2 className="text-sm font-bold truncate ml-2 max-w-[150px]">{caseId}</h2>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
            {PAGES.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setCurrentPageIdx(idx)}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all
                  ${currentPageIdx === idx 
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                    : 'text-white/50 hover:bg-white/5 hover:text-white border border-transparent'}
                `}
              >
                <div className={`${currentPageIdx === idx ? 'text-cyan-400' : 'text-white/30'}`}>
                  {p.icon}
                </div>
                <span className="text-sm font-semibold flex-1 text-left">{p.title}</span>
              </button>
            ))}
          </div>

          <div className="p-6 border-t border-white/10 bg-white/5">
             <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-white/50 uppercase tracking-widest font-bold">Status</span>
                <span className="px-3 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-full text-[10px] font-bold uppercase">
                  {form.status || 'Draft'}
                </span>
             </div>
             <p className="text-[10px] text-white/30 leading-relaxed italic">
               Administrator Review Mode: All fields are read-only to preserve doctor's clinical documentation.
             </p>
          </div>
        </div>

        {/* RIGHT PANE: Form Content */}
        <div className="flex-1 h-full overflow-y-auto bg-[#041126] flex flex-col">
          <div className="sticky top-0 z-10 px-8 py-6 bg-[#041126]/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between">
             <div className="flex items-center space-x-3">
               <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">{currentPage.icon}</div>
               <h1 className="text-xl font-bold">{currentPage.title}</h1>
             </div>
             
             <div className="flex space-x-2">
               <button 
                 disabled={currentPageIdx === 0}
                 onClick={() => setCurrentPageIdx(p => p - 1)}
                 className="p-2 bg-white/5 hover:bg-white/10 rounded-lg disabled:opacity-30 border border-white/10"
               >
                 <ChevronLeft size={20} />
               </button>
               <button 
                 disabled={currentPageIdx === PAGES.length - 1}
                 onClick={() => setCurrentPageIdx(p => p + 1)}
                 className="p-2 bg-white/5 hover:bg-white/10 rounded-lg disabled:opacity-30 border border-white/10"
               >
                 <ChevronRight size={20} />
               </button>
             </div>
          </div>

          <div className="flex-1 max-w-4xl w-full mx-auto p-8 pb-32">
            {/* Read-Only Content Render */}
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <section className="p-8 bg-[#0a1f44]/50 border border-white/10 rounded-3xl relative shadow-xl">
                 <h3 className="text-xs font-bold mb-6 text-white/40 uppercase tracking-widest">Section Details</h3>
                 
                 {/* This would ideally map all fields relevant to the current page */}
                 {currentPage.id === 'dental_status' ? (
                   <div className="space-y-8">
                     <ArchView upperTeeth={upperTeeth} lowerTeeth={lowerTeeth} readOnly />
                     <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                        <p className="text-xs font-bold text-cyan-400 uppercase mb-2">Treatment Suggestions</p>
                        <p className="text-sm text-white/80">{form.treatment_suggestions || 'Not provided'}</p>
                     </div>
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Dynamically show fields for the page */}
                      {Object.keys(form).filter(k => !['individual_tooth_variations', 'id', 'case_id', 'doctor_id', 'patient_id', 'clinic_id', 'status', 'created_at', 'updated_at'].includes(k)).slice(currentPageIdx * 8, (currentPageIdx + 1) * 8).map(key => (
                        <div key={key} className="bg-white/5 p-4 rounded-xl border border-white/5">
                          <p className="text-[10px] font-bold text-white/40 uppercase mb-1">{key.replace(/_/g, ' ')}</p>
                          <p className="text-sm text-white/90">{form[key] || '—'}</p>
                        </div>
                      ))}
                   </div>
                 )}
              </section>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
