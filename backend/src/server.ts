import app from './app';
import { connectDB } from './config/db';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Establish DB connection before starting listeners
  await connectDB();

  app.listen(PORT, () => {
    console.log(`StartupOS Backend server running on port ${PORT}`);
  });
};

startServer();
