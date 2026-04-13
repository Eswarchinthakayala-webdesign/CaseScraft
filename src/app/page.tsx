'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSearch, Stethoscope, Building2, PlusCircle } from 'lucide-react';
import { Role } from '@/store/appStore';

export default function LandingPage() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<Role>('Doctor');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleContinue = () => {
    if (selectedRole === 'Doctor') {
      navigate('/login/doctor');
    } else {
      navigate('/login/clinic');
    }
  };

  const handleRegister = () => {
    navigate('/login/clinic/register');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#101434] via-[#1d4a91] to-[#4ab0d1] text-white flex flex-col justify-center items-center py-12">

      {/* Animated Glow Layer */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -translate-x-32 -translate-y-32"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-cyan-400/15 rounded-full blur-3xl translate-x-32 translate-y-32"></div>
        <div className={`absolute top-1/2 left-1/4 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl transition-transform duration-3000 ease-in-out ${mounted ? 'translate-y-20' : 'translate-y-0'}`}></div>
      </div>

      <main className="relative z-10 w-full max-w-md px-6 flex flex-col space-y-10 mt-10">

        {/* Header Section */}
        <div className="flex flex-col items-center space-y-4">
          <div className={`relative w-28 h-28 flex items-center justify-center rounded-full bg-white/10 border border-white/20 shadow-[0_0_30px_rgba(34,211,238,0.3)] transition-transform duration-3000 ease-in-out ${mounted ? '-translate-y-2' : 'translate-y-2'}`}>
            <div className="absolute inset-0 rounded-full border border-white/20 animate-pulse scale-110 opacity-50"></div>
            <FileSearch size={48} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight rounded-sm">CaseCraft</h1>
          <p className="text-white/80 text-sm">AI-Enabled Smart Case Documentation</p>
        </div>

        {/* Card Section */}
        <div className="p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl shadow-xl flex flex-col space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-white/95">Choose Login Type</h2>
            <div className="flex space-x-3">
              {(['Doctor', 'Clinic'] as Role[]).map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`flex-1 py-3 rounded-2xl text-sm font-semibold border transition-all duration-300 ${selectedRole === role
                      ? 'bg-white text-black border-white'
                      : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                    }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleContinue}
            className="w-full py-4 bg-white text-black font-semibold rounded-2xl shadow-[0_10px_20px_rgba(0,0,0,0.15)] flex justify-center items-center space-x-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {selectedRole === 'Doctor' ? <Stethoscope size={20} /> : <Building2 size={20} />}
            <span>Continue as {selectedRole}</span>
          </button>

          {selectedRole === 'Clinic' && (
            <button
              onClick={handleRegister}
              className="w-full py-4 bg-white/15 text-white font-semibold rounded-2xl border border-white/30 flex justify-center items-center space-x-2 transition-transform hover:scale-[1.02] active:scale-[0.98] animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              <PlusCircle size={20} />
              <span>Register Your Clinic</span>
            </button>
          )}

          <div className="pt-2 border-t border-white/20 flex flex-col items-center space-y-1">
            <p className="text-xs text-white/80 text-center">
              {selectedRole === 'Doctor'
                ? "Doctors get credentials from their clinic."
                : "Clinics can register and create doctor credentials."}
            </p>
            <p className="text-[10px] text-white/60">Secure login • Privacy first</p>
          </div>
        </div>
      </main>

      <div className="flex-1 min-h-[40px]"></div>

      {/* Footer Section */}
      <div className={`mt-auto w-full max-w-md px-6 pb-8 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
        <div className="relative overflow-hidden bg-gradient-to-br from-white/15 to-white/5 border border-white/20 rounded-3xl p-4 flex items-center space-x-4 shadow-[0_10px_18px_rgba(34,211,238,0.15)] group">
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"></div>

          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-white to-cyan-100/20 border border-white/30 shadow-lg flex items-center justify-center relative flex-shrink-0 animate-pulse-slow">
            <div className="text-cyan-800 font-extrabold text-xl">SE</div>
          </div>

          <div className="flex flex-col z-10">
            <span className="text-[11px] font-medium text-white/80">Powered by</span>
            <span className="text-[17px] font-black tracking-widest text-white">SIMATS ENGINEERING</span>
            <span className="text-[10.5px] font-medium text-cyan-300">Innovation • Research • Technology</span>
          </div>
        </div>
      </div>

    </div>
  );
}

