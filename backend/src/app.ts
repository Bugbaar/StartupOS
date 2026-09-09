import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/error.middleware';
import apiRouter from './routes';

dotenv.config();

const app = express();

// Trust proxy for reverse proxies in production
app.set('trust proxy', 1);

// Security Headers
app.use(helmet());

// Configure CORS
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: clientUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());


// Routes
app.use('/api/v1', apiRouter);

// Root endpoint for simple health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'startupos-backend' });
});

// Standardized Error Middleware
app.use(errorHandler);

export default app;
