import app from './app';
import { connectDB } from './config/db';
import { validateEnv } from './config/env';

const startServer = async () => {
  // Validate mandatory environment configurations
  validateEnv();

  // Establish DB connection before starting listeners
  await connectDB();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`StartupOS Backend server running on port ${PORT}`);
  });
};

startServer();

