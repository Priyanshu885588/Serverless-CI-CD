import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentAPI } from '../api/client';
import { formatDateTime, formatDate, getMinDate, getMaxDate } from '../utils/formatters';
import { STATUS_DISPLAY, STATUS_COLORS } from '../utils/constants';

function AppointmentSummary() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookingFollowUp, setBookingFollowUp] = useState(false);

  useEffect(() => {
    fetchAppointment();
  }, [appointmentId]);

  const fetchAppointment = async () => {
    try {
      setLoading(true);
      const response = await appointmentAPI.getById(appointmentId);
      setAppointment(response.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBookFollowUp = async (e) => {
    e.preventDefault();
    
    if (!followUpDate || !followUpTime) {
      alert('Please select date and time');
      return;
    }

    try {
      setBookingFollowUp(true);
      const response = await appointmentAPI.createFollowUp(appointmentId, {
        appointment_date: followUpDate,
        appointment_time: followUpTime,
      });
      
      // Navigate to the new follow-up appointment
      navigate(`/appointments/${response.data.id}`);
    } catch (err) {
      alert(`Failed to book follow-up: ${err.message}`);
    } finally {
      setBookingFollowUp(false);
    }
  };

  const viewPatientHistory = () => {
    if (appointment) {
      navigate(`/patients/${appointment.patient_id}/history`);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading appointment details...</div>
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

  if (!appointment) {
    return (
      <div className="container">
        <div className="error">
          <p>Appointment not found</p>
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

      <div className="page-header">
        <h1>📋 Appointment Summary</h1>
        <span
          className="status-badge"
          style={{ backgroundColor: STATUS_COLORS[appointment.status] }}
        >
          {STATUS_DISPLAY[appointment.status]}
        </span>
      </div>

      {/* Appointment Details */}
      <div className="summary-card">
        <h2>Appointment Details</h2>
        <div className="detail-row">
          <span className="label">Appointment ID:</span>
          <span className="value">#{appointment.id}</span>
        </div>
        <div className="detail-row">
          <span className="label">Date & Time:</span>
          <span className="value">
            {formatDateTime(appointment.appointment_date, appointment.appointment_time)}
          </span>
        </div>
        <div className="detail-row">
          <span className="label">Status:</span>
          <span className="value">{STATUS_DISPLAY[appointment.status]}</span>
        </div>
      </div>

      {/* Doctor Details */}
      <div className="summary-card">
        <h2>👨‍⚕️ Doctor Details</h2>
        <div className="detail-row">
          <span className="label">Name:</span>
          <span className="value">{appointment.doctor_name}</span>
        </div>
        <div className="detail-row">
          <span className="label">Degree:</span>
          <span className="value">{appointment.doctor_degree}</span>
        </div>
        <div className="detail-row">
          <span className="label">Specialization:</span>
          <span className="value">
            <span className="badge">{appointment.doctor_specialization}</span>
          </span>
        </div>
      </div>

      {/* Hospital Details */}
      <div className="summary-card">
        <h2>🏥 Hospital Details</h2>
        <div className="detail-row">
          <span className="label">Name:</span>
          <span className="value">{appointment.hospital_name}</span>
        </div>
        <div className="detail-row">
          <span className="label">Address:</span>
          <span className="value">{appointment.hospital_address}, {appointment.hospital_city}</span>
        </div>
      </div>

      {/* Patient Details */}
      <div className="summary-card">
        <h2>👤 Patient Details</h2>
        <div className="detail-row">
          <span className="label">Name:</span>
          <span className="value">{appointment.patient_name}</span>
        </div>
        <div className="detail-row">
          <span className="label">Phone:</span>
          <span className="value">{appointment.patient_phone}</span>
        </div>
        {appointment.patient_age && (
          <div className="detail-row">
            <span className="label">Age:</span>
            <span className="value">{appointment.patient_age} years</span>
          </div>
        )}
      </div>

      {/* Summary & Prescription (if completed) */}
      {appointment.status === 'completed' && (appointment.summary || appointment.prescription) && (
        <>
          {appointment.summary && (
            <div className="summary-card">
              <h2>📝 Summary</h2>
              <p>{appointment.summary}</p>
            </div>
          )}
          
          {appointment.prescription && (
            <div className="summary-card">
              <h2>💊 Prescription</h2>
              <p>{appointment.prescription}</p>
            </div>
          )}
        </>
      )}

      {/* Follow-ups */}
      {appointment.followUps && appointment.followUps.length > 0 && (
        <div className="summary-card">
          <h2>🔄 Follow-up Appointments</h2>
          {appointment.followUps.map((followUp) => (
            <div key={followUp.id} className="follow-up-item">
              <p>
                <strong>Appointment #{followUp.id}</strong> - {' '}
                {formatDateTime(followUp.appointment_date, followUp.appointment_time)}
              </p>
              <button
                className="btn btn-link"
                onClick={() => navigate(`/appointments/${followUp.id}`)}
              >
                View Details →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="action-buttons">
        {appointment.status === 'completed' && (
          <>
            {!showFollowUp ? (
              <button
                className="btn btn-primary"
                onClick={() => setShowFollowUp(true)}
              >
                📅 Book Follow-Up Appointment
              </button>
            ) : (
              <div className="follow-up-form">
                <h3>Book Follow-Up Appointment</h3>
                <form onSubmit={handleBookFollowUp}>
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="date"
                      value={followUpDate}
                      onChange={(e) => setFollowUpDate(e.target.value)}
                      min={getMinDate()}
                      max={getMaxDate()}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Time</label>
                    <input
                      type="time"
                      value={followUpTime}
                      onChange={(e) => setFollowUpTime(e.target.value)}
                      required
                    />
                  </div>
                  <div className="button-group">
                    <button type="submit" className="btn btn-primary" disabled={bookingFollowUp}>
                      {bookingFollowUp ? 'Booking...' : 'Book Follow-Up'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setShowFollowUp(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
        
        <button className="btn btn-secondary" onClick={viewPatientHistory}>
          📜 View Complete History
        </button>
      </div>
    </div>
  );
}

export default AppointmentSummary;
