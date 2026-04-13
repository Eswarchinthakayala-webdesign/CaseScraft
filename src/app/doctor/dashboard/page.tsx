'use client';

import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle, Clock, Pencil, Search, PlusCircle, Sparkles, TrendingUp, Calendar } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { CaseRow, CaseItem } from '@/components/ui/CaseRow';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { apiClient } from '@/lib/api';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [doctorId, setDoctorId] = useState('');
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New Case Modal State
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [newCasePatientId, setNewCasePatientId] = useState('');
  const [validatedPatientName, setValidatedPatientName] = useState<string | null>(null);
  const [newCaseLoading, setNewCaseLoading] = useState(false);
  const [newCaseError, setNewCaseError] = useState('');
  const [currentTip, setCurrentTip] = useState(0);

  // Stats calculation
  const stats = useMemo(() => {
    return {
      total: cases.length,
      completed: cases.filter(c => c.status === 'completed').length,
      pending: cases.filter(c => c.status === 'pending' || c.status === 'inProgress' || c.status === 'inDraft').length,
      inDraft: cases.filter(c => c.status === 'inDraft').length
    };
  }, [cases]);

  // Dynamic Tips
  const tips = useMemo(() => [
    stats.pending > 0 
      ? `You have ${stats.pending} active record${stats.pending > 1 ? 's' : ''} needing follow-up.`
      : "No active records needing follow-up. All caught up!",
    "Review today's completed documentation before signing out.",
    "The new Speech AI parser handles clinical terminology flawlessly.",
    "Keep drafts updated to avoid losing context."
  ], [stats.pending]);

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
          const formatted = res.data.cases.map((c: any) => ({
            id: c.case_id,
            patientId: c.patient_name || c.patient_id,
            title: c.patient_name ? `Case for ${c.patient_name}` : 'Consultation',
            date: c.date,
            status: c.status === 'in_progress' ? 'inProgress' : (c.status || 'inDraft'),
            entryMode: c.entry_mode || 'speech'
          }));
          setCases(formatted);
        }
      } catch (err) {
        console.error('Error fetching cases', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCases(did);

    const interval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % tips.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [navigate, tips.length]);

  const handleValidatePatient = async () => {
    if (!newCasePatientId.trim()) return;
    setNewCaseLoading(true);
    setNewCaseError('');
    setValidatedPatientName(null);
    try {
      const res = await apiClient.post('/cases/verify-patient', {
        doctor_id: doctorId,
        patient_id: newCasePatientId,
        entry_mode: 'speech'
      });
      if (res.data.status === 'success') {
        setValidatedPatientName(res.data.patient_name);
      } else {
        setNewCaseError(res.data.message || 'Validation failed');
      }
    } catch (e: any) {
      setNewCaseError(`Error validating patient: ${e.response?.data?.message || e.message}`);
    } finally {
      setNewCaseLoading(false);
    }
  };

  const handleStartDocumentation = async () => {
    if (!newCasePatientId.trim() || !validatedPatientName) return;
    setNewCaseLoading(true);
    setNewCaseError('');
    try {
      const res = await apiClient.post('/cases/start', {
        doctor_id: doctorId,
        patient_id: newCasePatientId,
        entry_mode: 'speech'
      });
      if (res.data.status === 'success') {
        setShowNewCaseModal(false);
        navigate(`/doctor/case/${res.data.case_id}`);
      } else {
        setNewCaseError(res.data.message || 'Failed to start case');
      }
    } catch (e: any) {
      setNewCaseError(`Error starting case: ${e.response?.data?.message || e.message}`);
    } finally {
      setNewCaseLoading(false);
    }
  };

  return (
    <DashboardLayout role="doctor" idStr={doctorId}>
      <div className="max-w-6xl mx-auto px-6 py-8 pb-32">
        {/* Header Options */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Doctor Workspace</h1>
            <p className="text-cyan-400 font-medium mt-1">Manage cases, notes, and documentation</p>
          </div>
          
          <button 
            onClick={() => {
              setNewCasePatientId('');
              setValidatedPatientName(null);
              setNewCaseError('');
              setShowNewCaseModal(true);
            }}
            className="mt-4 md:mt-0 flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-[0_4px_15px_rgba(6,182,212,0.4)] transition-all hover:scale-105 active:scale-95 group"
          >
            <PlusCircle size={20} className="mr-2 group-hover:rotate-90 transition-transform duration-300" />
            New Case Entry
          </button>
        </div>

        {/* Tip Bar */}
        <div className="flex items-center space-x-4 p-4 bg-[#0a1f44] border border-cyan-500/20 rounded-2xl mb-8 animate-in fade-in slide-in-from-bottom-2 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)] flex-shrink-0">
            <Sparkles size={18} className="text-white" />
          </div>
          <div className="flex flex-col flex-1 h-10 justify-center">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Assistant AI Tip</span>
            <div className="relative h-5 overflow-hidden w-full mt-0.5">
              {tips.map((tip, index) => (
                <span 
                  key={index} 
                  className={`absolute left-0 text-sm font-medium text-white/90 transition-all duration-500 ${currentTip === index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
                >
                  {tip}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 animate-in zoom-in-95 duration-700">
          <StatCard title="Total Cases" value={stats.total.toString()} icon={FileText} colorClass="bg-cyan-500/20 text-cyan-400 shadow-[0_4px_12px_rgba(6,182,212,0.3)]" />
          <StatCard title="Completed" value={stats.completed.toString()} icon={CheckCircle} colorClass="bg-green-500/20 text-green-400 shadow-[0_4px_12px_rgba(34,197,94,0.3)]" />
          <StatCard title="Pending Review" value={stats.pending.toString()} icon={Clock} colorClass="bg-orange-500/20 text-orange-400 shadow-[0_4px_12px_rgba(249,115,22,0.3)]" />
          <StatCard title="In Draft" value={stats.inDraft.toString()} icon={Pencil} colorClass="bg-blue-500/20 text-blue-400 shadow-[0_4px_12px_rgba(59,130,246,0.3)]" />
        </div>

        {/* Main Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Cases Section */}
          <div className="lg:col-span-2 flex flex-col space-y-4">
            <div className="flex justify-between items-center mb-2 bg-[#0a1f44] p-4 rounded-t-2xl border-b border-white/5">
              <div className="flex items-center space-x-2">
                <Calendar size={18} className="text-cyan-400" />
                <h2 className="text-lg font-bold">Recent Case Log</h2>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-20 bg-[#0a1f44]/50 rounded-b-2xl">
                <div className="animate-spin w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
              </div>
            ) : cases.length === 0 ? (
              <div className="py-24 flex flex-col items-center text-center text-white/50 bg-[#0a1f44]/30 rounded-b-2xl border-x border-b border-white/10 group">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <FileText size={32} className="text-white/20" />
                </div>
                <p className="font-semibold text-white/70">No cases found in your log.</p>
                <p className="text-sm">Start your first documentation entry above.</p>
              </div>
            ) : (
              <div className="space-y-3 bg-[#0a1f44]/30 p-2 rounded-b-2xl border-x border-b border-white/10 pb-4">
                {cases.map((item) => (
                  <CaseRow 
                    key={item.id} 
                    item={item} 
                    onClick={() => navigate(`/doctor/case/${item.id}`)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats Panel */}
          <div className="lg:col-span-1 border border-white/10 rounded-3xl bg-gradient-to-b from-[#0a1f44] to-transparent p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full"></div>
            
            <h3 className="text-lg font-bold mb-6 flex items-center">
              <TrendingUp size={18} className="mr-2 text-purple-400" /> Activity Metrics
            </h3>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/70">Completion Rate</span>
                  <span className="font-bold text-green-400">
                    {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2.5">
                  <div 
                    className="bg-green-500 h-2.5 rounded-full transition-all duration-1000" 
                    style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/70">Cases in Draft</span>
                  <span className="font-bold text-blue-400">{stats.inDraft}</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2.5">
                  <div 
                    className="bg-blue-500 h-2.5 rounded-full transition-all duration-1000" 
                    style={{ width: `${stats.total > 0 ? (stats.inDraft / stats.total) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>

      {/* New Case Entry Modal */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0f172a] border border-cyan-500/30 rounded-2xl w-full max-w-md p-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] flex flex-col space-y-4">
            <h2 className="text-xl font-bold text-white mb-2">Start New Case</h2>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70">Patient ID</label>
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  value={newCasePatientId}
                  onChange={(e) => {
                    setNewCasePatientId(e.target.value);
                    setValidatedPatientName(null); // reset validation on change
                  }}
                  placeholder="e.g. PT12345"
                  className="flex-1 bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white outline-none focus:border-cyan-500 transition-colors"
                />
                <button
                  onClick={handleValidatePatient}
                  disabled={newCaseLoading || !newCasePatientId.trim()}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
                >
                  {newCaseLoading && !validatedPatientName ? '...' : 'Verify'}
                </button>
              </div>
            </div>

            {newCaseError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                {newCaseError}
              </div>
            )}

            {validatedPatientName && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex flex-col space-y-1">
                <span className="text-xs text-green-400 font-bold uppercase tracking-wider">Patient Verified</span>
                <span className="text-lg font-medium text-white">{validatedPatientName}</span>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-white/10 mt-2">
              <button 
                onClick={() => setShowNewCaseModal(false)}
                className="px-4 py-2 text-white/70 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleStartDocumentation}
                disabled={!validatedPatientName || newCaseLoading}
                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all shadow-[0_4px_10px_rgba(6,182,212,0.3)] disabled:opacity-50 disabled:grayscale"
              >
                {newCaseLoading && validatedPatientName ? 'Starting...' : 'Start Case'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

