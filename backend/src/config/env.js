import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tilakmotors',
  jwtSecret: process.env.JWT_SECRET || 'tilakmotors-dev-secret-change-in-prod',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    `${process.env.JWT_SECRET || 'tilakmotors-dev-secret'}-refresh`,
  accessTokenTtl: '15m',
  refreshTokenTtl: '7d',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  adminEmail: process.env.ADMIN_EMAIL || 'admin@tilakmotors.example',
  maxFileMb: Number(process.env.MAX_FILE_MB) || 5,
  useCloudinary: process.env.USE_CLOUDINARY === 'true',
  whatsappNumber: (process.env.WHATSAPP_NUMBER || '919876543210').replace(
    /\D/g,
    ''
  ),
};
