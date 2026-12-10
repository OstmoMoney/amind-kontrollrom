// Engangs-innlogging mot Outlook. Du logger inn selv i nettleseren — passordet ditt ser ikke Maideon.
import { loadEnv } from '../lib/store.mjs';
import { deviceLogin, sendMail } from '../lib/mail.mjs';

loadEnv();
try {
  await deviceLogin();
  console.log('Innlogget. Sender en test-e-post …');
  await sendMail({ subject: 'Maideon 2.0 er koblet til', html: '<p>Agentene kan nå sende deg e-post fra denne kontoen.</p>' });
  console.log('Sendt til', process.env.MAIDEON_MAIL_TO);
} catch (e) {
  console.error('\n' + e.message);
  process.exit(1);
}
