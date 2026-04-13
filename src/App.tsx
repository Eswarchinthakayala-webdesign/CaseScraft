import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Pages
import LandingPage from './app/page';
import ClinicDashboard from './app/clinic/dashboard/page';
import ClinicCases from './app/clinic/cases/page';
import ClinicCaseDetail from './app/clinic/cases/[id]/page';
import ClinicDoctors from './app/clinic/doctors/page';
import ClinicDoctorAdd from './app/clinic/doctors/add/page';
import ClinicDoctorDetail from './app/clinic/doctors/[id]/page';
import ClinicPatients from './app/clinic/patients/page';
import ClinicPatientAdd from './app/clinic/patients/add/page';
import ClinicPatientDetail from './app/clinic/patients/[id]/page';
import ClinicProfile from './app/clinic/profile/page';

import DoctorDashboard from './app/doctor/dashboard/page';
import DoctorCases from './app/doctor/cases/page';
import DoctorCaseDetail from './app/doctor/case/[id]/page';
import DoctorProfile from './app/doctor/profile/page';

import ClinicLogin from './app/login/clinic/page';
import ClinicForgotPassword from './app/login/clinic/forgot-password/page';
import ClinicRegister from './app/login/clinic/register/page';
import DoctorLogin from './app/login/doctor/page';
import DoctorForgotPassword from './app/login/doctor/forgot-password/page';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        {/* Login Routes */}
        <Route path="/login/clinic" element={<ClinicLogin />} />
        <Route path="/login/clinic/forgot-password" element={<ClinicForgotPassword />} />
        <Route path="/login/clinic/register" element={<ClinicRegister />} />
        <Route path="/login/doctor" element={<DoctorLogin />} />
        <Route path="/login/doctor/forgot-password" element={<DoctorForgotPassword />} />

        {/* Clinic Routes */}
        <Route path="/clinic/dashboard" element={<ClinicDashboard />} />
        <Route path="/clinic/cases" element={<ClinicCases />} />
        <Route path="/clinic/cases/:id" element={<ClinicCaseDetail />} />
        <Route path="/clinic/doctors" element={<ClinicDoctors />} />
        <Route path="/clinic/doctors/add" element={<ClinicDoctorAdd />} />
        <Route path="/clinic/doctors/:id" element={<ClinicDoctorDetail />} />
        <Route path="/clinic/patients" element={<ClinicPatients />} />
        <Route path="/clinic/patients/add" element={<ClinicPatientAdd />} />
        <Route path="/clinic/patients/:id" element={<ClinicPatientDetail />} />
        <Route path="/clinic/profile" element={<ClinicProfile />} />

        {/* Doctor Routes */}
        <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor/cases" element={<DoctorCases />} />
        <Route path="/doctor/case/:id" element={<DoctorCaseDetail />} />
        <Route path="/doctor/profile" element={<DoctorProfile />} />
      </Routes>
    </Router>
  );
}

export default App;
