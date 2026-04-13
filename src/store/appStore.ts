import { create } from 'zustand';

export type Role = 'Doctor' | 'Clinic';
export type ScreenState = 'landing' | 'doctorLogin' | 'clinicLogin' | 'clinicRegister' | 'dashboard';

interface AppState {
  screen: ScreenState;
  setScreen: (screen: ScreenState) => void;
  clinicId: string | null;
  setClinicId: (id: string | null) => void;
  doctorId: string | null;
  setDoctorId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  screen: 'landing',
  setScreen: (screen) => set({ screen }),
  clinicId: typeof window !== 'undefined' ? localStorage.getItem('clinicId') : null,
  setClinicId: (id) => {
    if (id) {
        localStorage.setItem('clinicId', id);
    } else {
        localStorage.removeItem('clinicId');
    }
    set({ clinicId: id });
  },
  doctorId: typeof window !== 'undefined' ? localStorage.getItem('doctorId') : null,
  setDoctorId: (id) => {
    if (id) {
        localStorage.setItem('doctorId', id);
    } else {
        localStorage.removeItem('doctorId');
    }
    set({ doctorId: id });
  },
}));
