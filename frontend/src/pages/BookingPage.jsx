import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI, patientAPI, appointmentAPI } from '../api/client';
import { formatDate, getMinDate, getMaxDate } from '../utils/formatters';

function BookingPage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  
  const [doctor, setDoctor] = useState(null);
  const [patients, setPatients] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, [doctorId]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDate]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [doctorResponse, patientsResponse] = await Promise.all([
        doctorAPI.getById(doctorId),
        patientAPI.getAll(),
      ]);
      setDoctor(doctorResponse.data);
      setPatients(patientsResponse.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const response = await doctorAPI.getAvailableSlots(doctorId, selectedDate);
      setAvailableSlots(response.data.availableSlots);
      setSelectedTime(''); // Reset selected time when date changes
    } catch (err) {
      console.error('Error fetching slots:', err);
      setAvailableSlots([]);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    
    if (!selectedPatient || !selectedDate || !selectedTime) {
      alert('Please fill all fields');
      return;
    }

    try {
      setBooking(true);
      const response = await appointmentAPI.create({
        patient_id: parseInt(selectedPatient),
        doctor_id: parseInt(doctorId),
        appointment_date: selectedDate,
        appointment_time: selectedTime,
      });
      
      // Navigate to appointment summary
      navigate(`/appointments/${response.data.id}`);
    } catch (err) {
      alert(`Booking failed: ${err.message}`);
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">Loading booking information...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error">
          <p>Error: {error}</p>
          <button onClick={() => navigate(-1)}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ marginBottom: '1rem' }}>
        ← Back
      </button>

      <div className="page-header">
        <h1>📅 Book Appointment</h1>
      </div>

      {doctor && (
        <div className="info-card">
          <h3>👨‍⚕️ {doctor.name}</h3>
          <p>{doctor.degree}</p>
          <p className="badge">{doctor.specialization}</p>
          <p className="text-secondary">{doctor.hospital_name}</p>
        </div>
      )}

      <form onSubmit={handleBooking} className="form-card">
        <div className="form-group">
          <label htmlFor="patient">Select Patient *</label>
          <select
            id="patient"
            value={selectedPatient}
            onChange={(e) => setSelectedPatient(e.target.value)}
            required
          >
            <option value="">-- Select Patient --</option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name} - {patient.phone}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Select Date *</label>
          <input
            type="date"
            id="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={getMinDate()}
            max={getMaxDate()}
            required
          />
        </div>

        {selectedDate && (
          <div className="form-group">
            <label htmlFor="time">Select Time Slot *</label>
            {availableSlots.length > 0 ? (
              <div className="time-slots">
                {availableSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    className={`time-slot ${selectedTime === slot ? 'selected' : ''}`}
                    onClick={() => setSelectedTime(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-secondary">No available slots for this date</p>
            )}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={booking || !selectedPatient || !selectedDate || !selectedTime}
        >
          {booking ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </div>
  );
}

export default BookingPage;
