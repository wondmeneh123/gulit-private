import fetch from 'node-fetch';
import { env } from '../env';

export const sendAfroSms = async (to: string, message: string) => {
  if (!env.SMS_ENABLED) return { skipped: true, reason: 'SMS disabled' };
  const response = await fetch('https://api.afromessage.com/api/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.AFRO_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: env.AFRO_FROM,
      sender: env.AFRO_SENDER,
      to,
      message,
      callback: env.AFRO_CALLBACK
    })
  });

  const text = await response.text();
  return { ok: response.ok, text };
};
