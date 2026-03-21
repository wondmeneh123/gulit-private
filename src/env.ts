import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_SECRET: z.string().min(8),
  TZ: z.string().default('Africa/Addis_Ababa'),
  FEE_RATE_DEFAULT: z.coerce.number().default(0.1),
  SMS_ENABLED: z.coerce.boolean().default(true),
  AFRO_TOKEN: z.string().optional().default(''),
  AFRO_FROM: z.string().optional().default(''),
  AFRO_SENDER: z.string().optional().default(''),
  AFRO_CALLBACK: z.string().optional().default(''),
  TELEGRAM_ENABLED: z.coerce.boolean().default(true),
  TELEGRAM_BOT_TOKEN: z.string().optional().default(''),
  TELEGRAM_GROUP_ID: z.string().optional().default(''),
  PUBLIC_BASE_URL: z.string().url().default('http://localhost:4000'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  REDIS_PREFIX: z.string().default('gulit-privet:')
});

export const env = envSchema.parse(process.env);
export const corsOrigins = env.CORS_ORIGINS.split(',').map((s) => s.trim());
