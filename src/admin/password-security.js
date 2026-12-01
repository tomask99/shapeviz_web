import {createHash} from 'node:crypto';

export async function passwordWasExposed(password, send = fetch) {
  const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
  const response = await send('https://api.pwnedpasswords.com/range/' + hash.slice(0, 5), {
    headers: {'Add-Padding':'true'},
    redirect: 'error',
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error('Password check is unavailable.');
  const rows = (await response.text()).trim().split(/\r?\n/);
  if (!rows.every(row => /^[A-F0-9]{35}:\d+$/.test(row))) throw new Error('Invalid response from password check.');
  const suffix = hash.slice(5);
  return rows.some(row => row.startsWith(suffix+':') && Number(row.slice(36)) > 0);
}
