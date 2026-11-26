import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';
import CaregiverLayout from '../layouts/CaregiverLayout.jsx';
import PatientLayout from '../layouts/PatientLayout.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import LandingPage from '../pages/LandingPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import CaregiverAnalytics from '../pages/caregiver/CaregiverAnalytics.jsx';
import CaregiverDashboard from '../pages/caregiver/CaregiverDashboard.jsx';
import CaregiverGames from '../pages/caregiver/CaregiverGames.jsx';
import CaregiverMemories from '../pages/caregiver/CaregiverMemories.jsx';
import CaregiverPatientDetails from '../pages/caregiver/CaregiverPatientDetails.jsx';
import CaregiverPatients from '../pages/caregiver/CaregiverPatients.jsx';
import CaregiverReminders from '../pages/caregiver/CaregiverReminders.jsx';
import CaregiverSettings from '../pages/caregiver/CaregiverSettings.jsx';
import PatientActivities from '../pages/patient/PatientActivities.jsx';
import PatientDashboard from '../pages/patient/PatientDashboard.jsx';
import PatientGames from '../pages/patient/PatientGames.jsx';
import PatientHelp from '../pages/patient/PatientHelp.jsx';
import PatientMemories from '../pages/patient/PatientMemories.jsx';
import PatientReminders from '../pages/patient/PatientReminders.jsx';
import PatientVoice from '../pages/patient/PatientVoice.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route
        path="/caregiver"
        element={
          <ProtectedRoute>
            <CaregiverLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/caregiver/dashboard" replace />} />
        <Route path="dashboard" element={<CaregiverDashboard />} />
        <Route path="patients" element={<CaregiverPatients />} />
        <Route path="patients/:patientId" element={<CaregiverPatientDetails />} />
        <Route path="memories" element={<CaregiverMemories />} />
        <Route path="games" element={<CaregiverGames />} />
        <Route path="reminders" element={<CaregiverReminders />} />
        <Route path="analytics" element={<CaregiverAnalytics />} />
        <Route path="settings" element={<CaregiverSettings />} />
      </Route>

      <Route path="/patient" element={<PatientLayout />}>
        <Route index element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="dashboard" element={<PatientDashboard />} />
        <Route path="games" element={<PatientGames />} />
        <Route path="activities" element={<PatientActivities />} />
        <Route path="reminders" element={<PatientReminders />} />
        <Route path="memories" element={<PatientMemories />} />
        <Route path="assistant" element={<PatientVoice />} />
        <Route path="help" element={<PatientHelp />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
