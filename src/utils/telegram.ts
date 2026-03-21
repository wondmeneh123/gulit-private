import fetch from 'node-fetch';
import { env } from '../env';

const base = () => `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;

export const sendTelegramText = async (message: string) => {
  if (!env.TELEGRAM_ENABLED) return { skipped: true, reason: 'Telegram disabled' };
  const response = await fetch(`${base()}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_GROUP_ID, text: message })
  });
  return { ok: response.ok, text: await response.text() };
};

export const sendTelegramPhoto = async (imageUrl: string, caption: string) => {
  if (!env.TELEGRAM_ENABLED) return { skipped: true, reason: 'Telegram disabled' };
  const response = await fetch(`${base()}/sendPhoto`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_GROUP_ID, photo: imageUrl, caption })
  });
  return { ok: response.ok, text: await response.text() };
};
