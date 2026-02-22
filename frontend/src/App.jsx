import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HospitalList from './pages/HospitalList';
import DoctorList from './pages/DoctorList';
import BookingPage from './pages/BookingPage';
import AppointmentSummary from './pages/AppointmentSummary';
import AppointmentHistory from './pages/AppointmentHistory';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <div className="container">
            <h1 className="app-title">🏥 Hospital Appointment System</h1>
            <p className="app-subtitle">Multi-Hospital Doctor Appointment & Follow-Up Management</p>
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<HospitalList />} />
            <Route path="/hospitals/:hospitalId/doctors" element={<DoctorList />} />
            <Route path="/book/:doctorId" element={<BookingPage />} />
            <Route path="/appointments/:appointmentId" element={<AppointmentSummary />} />
            <Route path="/patients/:patientId/history" element={<AppointmentHistory />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <div className="container">
            <p>&copy; 2026 Hospital Appointment System. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
