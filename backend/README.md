# Hospital Appointment System - Backend

Backend API for Multi-Hospital Doctor Appointment & Follow-Up Management System.

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite** (better-sqlite3) - Database
- **Winston** - Structured logging
- **REST API** - Architecture

## Features

- ✅ Multi-hospital support
- ✅ Doctor management per hospital
- ✅ Patient registration
- ✅ Appointment booking with time slot management
- ✅ Follow-up appointment linking
- ✅ Appointment history tracking
- ✅ Winston structured logging (JSON)
- ✅ Request ID tracking
- ✅ Response time logging

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js   # SQLite setup
│   │   ├── logger.js     # Winston config
│   │   └── env.js        # Environment config
│   ├── middleware/       # Express middleware
│   │   ├── requestId.js
│   │   ├── requestLogger.js
│   │   └── errorHandler.js
│   ├── models/           # Database models
│   │   ├── hospital.model.js
│   │   ├── doctor.model.js
│   │   ├── patient.model.js
│   │   └── appointment.model.js
│   ├── controllers/      # Business logic
│   ├── routes/           # API routes
│   ├── utils/            # Utilities
│   ├── app.js            # Express app
│   └── server.js         # Server entry
├── logs/                 # Winston logs
├── database/             # SQLite database
└── package.json
```

## Installation

```bash
cd backend
npm install
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development
DATABASE_PATH=./database/hospital.db
LOG_LEVEL=info
```

## Database Setup

Seed the database with initial data:

```bash
npm run seed
```

This will create:
- 2 hospitals
- 10 doctors (5 per hospital)
- 10 dummy patients
- Sample appointments

## Running the Application

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start at `http://localhost:5000`

## API Endpoints

### Hospitals
- `GET /api/hospitals` - Get all hospitals
- `GET /api/hospitals/:id` - Get hospital by ID
- `GET /api/hospitals/:id/doctors` - Get doctors in a hospital

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `GET /api/doctors/:id/available-slots?date=YYYY-MM-DD` - Get available time slots

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create new patient

### Appointments
- `POST /api/appointments` - Book new appointment
- `GET /api/appointments/:id` - Get appointment details
- `POST /api/appointments/:id/follow-up` - Book follow-up appointment
- `GET /api/appointments/patient/:patientId` - Get patient's appointment history
- `PUT /api/appointments/:id/summary` - Update summary & prescription
- `PUT /api/appointments/:id/status` - Update appointment status

## Logging

Winston logs are stored in:
- **Console** - Colored, human-readable format
- **logs/app.log** - JSON structured logs (all levels)
- **logs/error.log** - Error-only logs

Each log entry includes:
- Timestamp
- Log level
- Message
- Request ID
- Additional metadata

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Success message",
  "data": { ... },
  "requestId": "uuid"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "requestId": "uuid"
}
```

## Database Schema

### Tables
- **hospitals** - Hospital information
- **doctors** - Doctor details with hospital association
- **patients** - Patient records
- **appointments** - Appointment bookings with follow-up linking

## Development

### Adding New Routes
1. Create controller in `src/controllers/`
2. Create route file in `src/routes/`
3. Register route in `src/app.js`

### Adding Database Operations
1. Add methods to respective model in `src/models/`
2. Use in controllers

## Health Check

```bash
curl http://localhost:5000/health
```

## License

ISC
