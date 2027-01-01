import { setTimeout as wait } from 'node:timers/promises';

export type SimulatedResponse = 'accepted' | 'rejected' | 'timeout';

export async function sendToExternalService(id: string, simulated: SimulatedResponse) {
  if (simulated === 'timeout') {
    await wait(5000);
    return null; // no response
  }

  if (simulated === 'rejected') {
    return { accepted: false as const, reason: 'Falta describir el servicio' };
  }

  // Same invoice, same code: retrying never creates a second one
  return { accepted: true as const, code: `CONF-${id.slice(0, 8).toUpperCase()}` };
}