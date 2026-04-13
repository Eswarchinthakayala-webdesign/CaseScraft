'use client';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Users, FileText, CheckCircle, Clock } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { CaseRow, CaseItem } from '@/components/ui/CaseRow';
import { apiClient } from '@/lib/api';

interface ClinicDashboardStats {
  status: string;
  total_doctors: number;
  total_patients: number;
  total_cases: number;
  completed: number;
  in_progress: number;
}

export default function ClinicDashboard() {
  const navigate = useNavigate();
  const [clinicId, setClinicId] = useState('');
  const [stats, setStats] = useState<ClinicDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentCases, setRecentCases] = useState<CaseItem[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  useEffect(() => {
    const cid = localStorage.getItem('clinic_id');
    if (!cid) {
      navigate('/login/clinic');
      return;
    }
    setClinicId(cid || '');

    const loadDashboard = async (id: string) => {
      try {
        const res = await apiClient.get(`/clinic/dashboard/${id}`);
        if (res.data.status === 'success') {
          setStats(res.data);
        }
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchRecentCases = async (id: string) => {
      setLoadingRecent(true);
      try {
        const res = await apiClient.get(`/cases/clinic/${id}`);
        if (res.data.status === 'success') {
          const formatted = res.data.cases.slice(0, 5).map((c: any) => ({
            id: c.case_id,
            patientId: c.patient_id,
            title: `Case for ${c.patient_id}`,
            date: c.updated_at || c.date,
            status: c.status === 'in_progress' ? 'inProgress' : (c.status === 'draft' ? 'inDraft' : (c.status || 'pending')),
            entryMode: c.entry_mode || 'speech'
          }));
          setRecentCases(formatted);
        }
      } catch (err) {
        console.error('Failed to fetch recent cases', err);
      } finally {
        setLoadingRecent(false);
      }
    };

    loadDashboard(cid);
    fetchRecentCases(cid);
  }, [navigate]);

  const chartData = stats ? [
    { name: 'Doctors', value: stats.total_doctors, color: '#a855f7' },
    { name: 'Patients', value: stats.total_patients, color: '#06b6d4' },
    { name: 'Cases', value: stats.total_cases, color: '#3b82f6' },
  ] : [];

  const pieData = stats ? [
    { name: 'Completed', value: stats.completed, color: '#22c55e' },
    { name: 'In Progress', value: stats.in_progress, color: '#f97316' },
    { name: 'Other', value: stats.total_cases - stats.completed - stats.in_progress, color: '#64748b' }
  ].filter(d => d.value > 0) : [];

  return (
    <DashboardLayout role="clinic" idStr={clinicId}>
      <div className="max-w-7xl mx-auto px-6 py-8 pb-24">
        {/* Header */}
        <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-500">
          <h1 className="text-3xl font-bold tracking-tight">Clinic Overview</h1>
          <p className="text-cyan-400 font-medium mt-1">Real-time metrics and administration</p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full"></div>
          </div>
        ) : stats ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <StatCard title="Doctors" value={stats.total_doctors.toString()} icon={Stethoscope} colorClass="bg-purple-500/20 text-purple-400 shadow-[0_4px_12px_rgba(168,85,247,0.3)]" />
              <StatCard title="Patients" value={stats.total_patients.toString()} icon={Users} colorClass="bg-cyan-500/20 text-cyan-400 shadow-[0_4px_12px_rgba(6,182,212,0.3)]" />
              <StatCard title="Cases" value={stats.total_cases.toString()} icon={FileText} colorClass="bg-blue-500/20 text-blue-400 shadow-[0_4px_12px_rgba(59,130,246,0.3)]" />
              <StatCard title="Completed" value={stats.completed.toString()} icon={CheckCircle} colorClass="bg-green-500/20 text-green-400 shadow-[0_4px_12px_rgba(34,197,94,0.3)]" />
              <StatCard title="In Progress" value={stats.in_progress.toString()} icon={Clock} colorClass="bg-orange-500/20 text-orange-400 shadow-[0_4px_12px_rgba(249,115,22,0.3)]" />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0a1f44] border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <h3 className="text-lg font-bold mb-6 text-white/90">Registration Metrics</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#ffffff60" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        cursor={{ fill: '#ffffff10' }}
                        contentStyle={{ backgroundColor: '#0a1f44', borderColor: '#ffffff20', borderRadius: '12px', color: '#fff' }} 
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#0a1f44] border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <h3 className="text-lg font-bold mb-6 text-white/90">Case Completion Status</h3>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0a1f44', borderColor: '#ffffff20', borderRadius: '12px', color: '#fff' }} 
                        itemStyle={{ color: '#fff' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recent Case Activity */}
            <div className="mt-12 bg-[#0a1f44] border border-white/10 rounded-3xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
               <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
                 <div className="flex items-center space-x-3">
                   <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                     <FileText size={20} />
                   </div>
                   <h3 className="text-xl font-bold">Recent Case Activity</h3>
                 </div>
                 <button 
                  onClick={() => navigate('/clinic/cases')}
                  className="text-sm font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  View All Cases
                </button>
               </div>
               
               <div className="p-6 space-y-4">
                 {loadingRecent ? (
                   <div className="flex justify-center py-10">
                     <div className="animate-spin w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full"></div>
                   </div>
                 ) : recentCases.length === 0 ? (
                   <div className="py-10 text-center text-white/40 italic text-sm">
                     No recent cases recorded.
                   </div>
                 ) : (
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {recentCases.map(c => (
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
        ) : null}
      </div>
    </DashboardLayout>
  );
}

