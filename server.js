const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Port configuration
const PORT = process.env.PORT || 3000;

// ========================
// Mock Database
// ========================

const patients = {
  'rajesh.kumar@email.com': {
    id: 'PAT-2026-001',
    email: 'rajesh.kumar@email.com',
    password: 'demo123',
    name: 'Rajesh Kumar',
    phone: '+91-98765-43210',
    dateOfBirth: '1985-06-15',
    bloodType: 'O+',
    verified: true,
    linkedHospitals: 3,
    lastLogin: new Date()
  }
};

const records = {
  'rajesh.kumar@email.com': [
    {
      id: 'REC-001',
      type: 'Blood Test Report',
      hospital: 'Apollo Hospital',
      date: new Date(2026, 0, 2),
      encryptionStatus: 'encrypted',
      verified: true,
      accessStatus: 'only-you',
      hash: 'a3f5c8e2d9b1f4e6',
      details: 'Comprehensive blood test including CBC, liver function, kidney function tests.'
    },
    {
      id: 'REC-002',
      type: 'X-Ray Imaging',
      hospital: 'Max Healthcare',
      date: new Date(2025, 11, 25),
      encryptionStatus: 'encrypted',
      verified: true,
      accessStatus: 'only-you',
      hash: 'b4g6d9f3e0c2a7h5',
      details: 'Chest X-Ray showing normal findings. No abnormalities detected.'
    },
    {
      id: 'REC-003',
      type: 'Prescription',
      hospital: 'Apollo Hospital',
      date: new Date(2025, 11, 15),
      encryptionStatus: 'encrypted',
      verified: true,
      accessStatus: 'only-you',
      hash: 'c5h7e0g4f1d3b8i6',
      details: 'Prescribed medications for routine follow-up.'
    },
    {
      id: 'REC-004',
      type: 'Consultation Notes',
      hospital: 'Fortis Hospital',
      date: new Date(2025, 10, 28),
      encryptionStatus: 'encrypted',
      verified: true,
      accessStatus: 'only-you',
      hash: 'd6i8f1h5g2e4c9j7',
      details: 'General health checkup. Patient in good health condition.'
    }
  ]
};

const permissions = {
  'rajesh.kumar@email.com': [
    {
      id: 'PERM-001',
      doctorName: 'Dr. Rajesh Rao',
      type: 'doctor',
      hospital: 'Apollo Hospital',
      grantedDate: new Date(2026, 1, 1),
      expiryDate: new Date(2026, 3, 1),
      status: 'active',
      recordsAccess: 'all',
      accessLog: []
    },
    {
      id: 'PERM-002',
      doctorName: 'Dr. Priya Sharma',
      type: 'doctor',
      hospital: 'Max Healthcare',
      grantedDate: new Date(2026, 0, 15),
      expiryDate: new Date(2026, 1, 15),
      status: 'active',
      recordsAccess: 'specific',
      accessLog: []
    }
  ]
};

const accessHistory = {
  'rajesh.kumar@email.com': [
    {
      id: 'LOG-001',
      action: 'access',
      actor: 'Dr. Rajesh Rao',
      recordId: 'REC-001',
      timestamp: new Date(2026, 1, 3, 10, 15),
      status: 'success'
    },
    {
      id: 'LOG-002',
      action: 'grant',
      actor: 'System',
      recipient: 'Dr. Priya Sharma',
      timestamp: new Date(2026, 1, 1, 14, 30),
      duration: '30 days'
    }
  ]
};

// ========================
// Authentication Routes
// ========================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password required'
    });
  }

  const patient = patients[email];
  
  if (!patient || patient.password !== password) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  // Update last login
  patient.lastLogin = new Date();

  res.json({
    success: true,
    message: 'Login successful',
    token: Buffer.from(email).toString('base64'),
    patient: {
      id: patient.id,
      email: patient.email,
      name: patient.name,
      verified: patient.verified
    }
  });
});

app.post('/api/auth/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// ========================
// Patient Routes
// ========================

app.get('/api/patient/profile', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const patient = patients[decodedEmail];

  if (!patient) {
    return res.status(404).json({ success: false, message: 'Patient not found' });
  }

  res.json({
    success: true,
    patient
  });
});

// ========================
// Records Routes
// ========================

app.get('/api/records', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const patientRecords = records[decodedEmail] || [];

  res.json({
    success: true,
    records: patientRecords
  });
});

app.get('/api/records/:id', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const patientRecords = records[decodedEmail] || [];
  const record = patientRecords.find(r => r.id === req.params.id);

  if (!record) {
    return res.status(404).json({ success: false, message: 'Record not found' });
  }

  res.json({
    success: true,
    record
  });
});

app.post('/api/records/search', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const { query, filters } = req.body;
  const decodedEmail = Buffer.from(email, 'base64').toString();
  let patientRecords = records[decodedEmail] || [];

  // Search
  if (query) {
    const lowerQuery = query.toLowerCase();
    patientRecords = patientRecords.filter(r =>
      r.type.toLowerCase().includes(lowerQuery) ||
      r.hospital.toLowerCase().includes(lowerQuery)
    );
  }

  // Filter by hospital
  if (filters?.hospital) {
    patientRecords = patientRecords.filter(r => r.hospital === filters.hospital);
  }

  // Filter by type
  if (filters?.type) {
    patientRecords = patientRecords.filter(r => r.type === filters.type);
  }

  // Sort
  if (filters?.sort === 'oldest') {
    patientRecords.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else {
    patientRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  res.json({
    success: true,
    records: patientRecords,
    count: patientRecords.length
  });
});

// ========================
// Permissions Routes
// ========================

app.get('/api/permissions', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const patientPermissions = permissions[decodedEmail] || [];

  // Separate active and expired
  const now = new Date();
  const active = patientPermissions.filter(p => new Date(p.expiryDate) > now);
  const expired = patientPermissions.filter(p => new Date(p.expiryDate) <= now);

  res.json({
    success: true,
    active,
    expired,
    total: patientPermissions.length
  });
});

app.post('/api/permissions/grant', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const { doctorName, type, hospital, duration } = req.body;

  if (!doctorName || !type || !hospital || !duration) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields'
    });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const newPermission = {
    id: 'PERM-' + Date.now(),
    doctorName,
    type,
    hospital,
    grantedDate: new Date(),
    expiryDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000),
    status: 'active',
    recordsAccess: 'all',
    accessLog: []
  };

  if (!permissions[decodedEmail]) {
    permissions[decodedEmail] = [];
  }
  permissions[decodedEmail].push(newPermission);

  // Log in access history
  if (!accessHistory[decodedEmail]) {
    accessHistory[decodedEmail] = [];
  }
  accessHistory[decodedEmail].push({
    id: 'LOG-' + Date.now(),
    action: 'grant',
    actor: 'System',
    recipient: doctorName,
    timestamp: new Date(),
    duration: `${duration} days`
  });

  res.json({
    success: true,
    message: 'Access granted successfully',
    permission: newPermission
  });
});

app.post('/api/permissions/:id/revoke', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const patientPermissions = permissions[decodedEmail] || [];
  const permission = patientPermissions.find(p => p.id === req.params.id);

  if (!permission) {
    return res.status(404).json({ success: false, message: 'Permission not found' });
  }

  permission.status = 'revoked';

  // Log in access history
  if (!accessHistory[decodedEmail]) {
    accessHistory[decodedEmail] = [];
  }
  accessHistory[decodedEmail].push({
    id: 'LOG-' + Date.now(),
    action: 'revoke',
    actor: 'System',
    recipient: permission.doctorName,
    timestamp: new Date()
  });

  res.json({
    success: true,
    message: 'Access revoked successfully'
  });
});

app.post('/api/permissions/:id/extend', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const { additionalDays } = req.body;
  const decodedEmail = Buffer.from(email, 'base64').toString();
  const patientPermissions = permissions[decodedEmail] || [];
  const permission = patientPermissions.find(p => p.id === req.params.id);

  if (!permission) {
    return res.status(404).json({ success: false, message: 'Permission not found' });
  }

  const oldExpiry = new Date(permission.expiryDate);
  permission.expiryDate = new Date(oldExpiry.getTime() + additionalDays * 24 * 60 * 60 * 1000);

  res.json({
    success: true,
    message: 'Access extended successfully',
    permission
  });
});

// ========================
// Access History Routes
// ========================

app.get('/api/access-history', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const history = accessHistory[decodedEmail] || [];

  res.json({
    success: true,
    history: history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  });
});

// ========================
// Emergency Access Routes
// ========================

app.post('/api/emergency/activate', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const decodedEmail = Buffer.from(email, 'base64').toString();
  const emergencyPermission = {
    id: 'EMERG-' + Date.now(),
    status: 'active',
    activatedAt: new Date(),
    expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours
    reason: 'Emergency Mode',
    accessHolders: [
      'Emergency Medical Services',
      'Ambulance Service',
      'Hospital Emergency Dept'
    ]
  };

  res.json({
    success: true,
    message: 'Emergency access activated for 6 hours',
    emergency: emergencyPermission
  });
});

app.post('/api/emergency/deactivate', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  res.json({
    success: true,
    message: 'Emergency access deactivated'
  });
});

app.get('/api/emergency/status', (req, res) => {
  const email = req.headers.authorization?.split(' ')[1];
  if (!email) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  res.json({
    success: true,
    emergency: {
      active: false,
      expiresAt: null
    }
  });
});

// ========================
// Health Check
// ========================

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date()
  });
});

// ========================
// Error Handling
// ========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ========================
// Start Server
// ========================

app.listen(PORT, () => {
  console.log(`🚀 MedVault Backend Server running on http://localhost:${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
  console.log(`🧪 Health check: http://localhost:${PORT}/api/health`);
});
