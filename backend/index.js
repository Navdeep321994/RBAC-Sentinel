import express from 'express';
import cors from 'cors';
import { PORT, ROLES, ROLE_PERMISSIONS } from './config.js';
import authRouter from './routes/auth.js';
import resourcesRouter from './routes/resources.js';
import usersRouter from './routes/users.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logger middleware to show RBAC verification in action
app.use((req, res, next) => {
  const timestamp = new Date().toISOString().substring(11, 19);
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/resources', resourcesRouter);
app.use('/api/users', usersRouter);

// Info API Endpoint showing active Roles and Permissions configurations
app.get('/api/info', (req, res) => {
  res.json({
    appName: 'React RBAC & CRUD Backend API',
    status: 'Healthy',
    roles: Object.values(ROLES),
    rolePermissions: ROLE_PERMISSIONS
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'Something went wrong on the server.'
  });
});

// Fallback Route
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Endpoint ${req.originalUrl} does not exist.`
  });
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🛡️  RBAC & CRUD Server running on port ${PORT}`);
  console.log(`👉 Info endpoint: http://localhost:${PORT}/api/info`);
  console.log(`==================================================`);
});
