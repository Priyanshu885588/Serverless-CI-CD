import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentAPI } from '../api/client';
import { formatDateTime } from '../utils/formatters';
import { STATUS_DISPLAY, STATUS_COLORS } from '../utils/constants';

function AppointmentHistory() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [patientId]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await appointmentAPI.getPatientHistory(patientId);
      setPatient(response.data.patient);
      setAppointments(response.data.appointments);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderAppointmentCard = (appointment, level = 0) => {
    const hasFollowUps = appointment.followUps && appointment.followUps.length > 0;
    
    return (
      <div key={appointment.id} style={{ marginLeft: `${level * 2}rem` }}>
        <div className="timeline-item">
          <div className="timeline-marker" style={{ backgroundColor: STATUS_COLORS[appointment.status] }}></div>
          <div className="timeline-content">
            <div className="timeline-header">
              <h3>
                {level > 0 && '🔄 '}
                Appointment #{appointment.id}
                {appointment.parent_appointment_id && ' (Follow-up)'}
              </h3>
              <span
                className="status-badge"
                style={{ backgroundColor: STATUS_COLORS[appointment.status] }}
              >
                {STATUS_DISPLAY[appointment.status]}
              </span>
            </div>
            
            <p className="timeline-date">
              📅 {formatDateTime(appointment.appointment_date, appointment.appointment_time)}
            </p>
            
            <div className="timeline-details">
              <p><strong>Doctor:</strong> {appointment.doctor_name}</p>
              <p><strong>Specialization:</strong> <span className="badge">{appointment.doctor_specialization}</span></p>
              <p><strong>Hospital:</strong> {appointment.hospital_name}</p>
              
              {appointment.summary && (
                <div className="timeline-summary">
                  <p><strong>Summary:</strong></p>
                  <p>{appointment.summary}</p>
                </div>
              )}
              
              {appointment.prescription && (
                <div className="timeline-prescription">
                  <p><strong>Prescription:</strong></p>
                  <p>{appointment.prescription}</p>
                </div>
              )}
            </div>
            
            <button
              className="btn btn-link"
              onClick={() => navigate(`/appointments/${appointment.id}`)}
            >
              View Full Details →
            </button>
          </div>
        </div>
        
        {/* Render follow-ups */}
        {hasFollowUps && (
          <div className="follow-ups">
            {appointment.followUps.map((followUp) => renderAppointmentCard(followUp, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading appointment history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">
          <p>Error: {error}</p>
          <button onClick={() => navigate('/')}>Go to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginBottom: '1rem' }}>
        ← Home
      </button>

      {patient && (
        <div className="page-header">
          <h1>📜 Appointment History</h1>
          <div className="patient-info">
            <h2>👤 {patient.name}</h2>
            <p>📞 {patient.phone}</p>
            {patient.email && <p>✉️ {patient.email}</p>}
            {patient.age && <p>Age: {patient.age} years</p>}
          </div>
        </div>
      )}

      {appointments.length > 0 ? (
        <div className="timeline">
          {appointments.map((appointment) => renderAppointmentCard(appointment))}
        </div>
      ) : (
        <div className="empty-state">
          <p>No appointment history found for this patient</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Book First Appointment
          </button>
        </div>
      )}
    </div>
  );
}

export default AppointmentHistory;
