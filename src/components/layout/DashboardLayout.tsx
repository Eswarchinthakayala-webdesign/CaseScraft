import React, { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Building2, Stethoscope, FileText, User, LogOut, Settings, LayoutDashboard } from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

interface DashboardLayoutProps {
  children: ReactNode;
  role: 'clinic' | 'doctor';
  idStr: string;
}

export function DashboardLayout({ children, role, idStr }: DashboardLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const clinicNav: NavItem[] = [
    { name: 'Overview', href: '/clinic/dashboard', icon: LayoutDashboard },
    { name: 'Doctors', href: '/clinic/doctors', icon: Stethoscope },
    { name: 'Patients', href: '/clinic/patients', icon: User },
    { name: 'All Cases', href: '/clinic/cases', icon: FileText },
    { name: 'Profile', href: '/clinic/profile', icon: Building2 },
  ];

  const doctorNav: NavItem[] = [
    { name: 'Workspace', href: '/doctor/dashboard', icon: LayoutDashboard },
    { name: 'All Cases', href: '/doctor/cases', icon: FileText },
    { name: 'My Profile', href: '/doctor/profile', icon: User },
  ];

  const navItems = role === 'clinic' ? clinicNav : doctorNav;

  const handleLogout = () => {
    localStorage.removeItem('clinic_id');
    localStorage.removeItem('doctor_id');
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-[#061a38] text-white overflow-hidden">
      {/* Background gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] translate-y-1/4 -translate-x-1/4"></div>
      </div>

      {/* Sidebar */}
      <aside className="relative z-10 w-64 bg-[#0a1f44]/80 backdrop-blur-xl border-r border-white/10 flex flex-col hidden md:flex">
        <div className="p-6 pb-2 border-b border-white/10 flex items-center space-x-3">
          <div className={`p-2 rounded-xl bg-gradient-to-br ${role === 'clinic' ? 'from-cyan-400 to-blue-500' : 'from-blue-400 to-indigo-500'} shadow-lg`}>
            {role === 'clinic' ? <Building2 size={24} className="text-white" /> : <Stethoscope size={24} className="text-white" />}
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">CaseCraft</h2>
            <p className="text-xs text-cyan-400 font-semibold uppercase tracking-wider">{role}</p>
          </div>
        </div>

        <div className="px-4 py-6 flex-1 overflow-y-auto space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.href)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all font-semibold ${
                  isActive 
                    ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_4px_20px_rgba(6,182,212,0.15)] border border-cyan-500/30' 
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-cyan-400' : 'text-white/50'} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="bg-white/5 rounded-2xl p-4 flex items-center space-x-3 mb-4 border border-white/10">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-cyan-400">
              {idStr.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
              <span className="text-sm font-bold text-white truncate">{idStr}</span>
              <span className="text-xs text-white/50">Online</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors font-semibold"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 bg-[#0a1f44]/80 backdrop-blur-md border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className={`p-1.5 rounded-lg bg-gradient-to-br ${role === 'clinic' ? 'from-cyan-400 to-blue-500' : 'from-blue-400 to-indigo-500'}`}>
              {role === 'clinic' ? <Building2 size={20} className="text-white" /> : <Stethoscope size={20} className="text-white" />}
            </div>
            <span className="font-bold text-lg">CaseCraft</span>
          </div>
          <button onClick={handleLogout} className="p-2 text-white/70 hover:text-red-400">
            <LogOut size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

