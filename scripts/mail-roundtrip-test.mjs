// Test av to-veis e-post, uten å røre den kjørende serveren.
// Sender en merket test-e-post, venter på at du svarer, og viser at
// Postmannen klarer å koble svaret til spørsmålet og hente ut teksten.
//   node scripts/mail-roundtrip-test.mjs
import { loadEnv } from '../lib/store.mjs';
import { sendMail, readReplies, mailStatus } from '../lib/mail.mjs';

loadEnv();

if (!mailStatus().loggedIn) {
  console.error('Ikke logget inn. Kjør: npm run mail:login');
  process.exit(1);
}

const id = 'test' + Date.now().toString(36);
const tag = `[#${id}]`;
const sentAt = Date.now();
const mine = (process.env.MAIDEON_MAIL_TO || '').toLowerCase();

console.log('Sender test-e-post med emne-merket', tag, '…');
await sendMail({
  subject: `Maideon-test — trenger deg ${tag}`,
  html: `<p>Dette er en <b>test av to-veis e-post</b>.</p>
    <p style="font-size:17px">Svar på denne e-posten med hva som helst (skriv øverst), så plukker Postmannen det opp.</p>`
});
console.log('Sendt til', process.env.MAIDEON_MAIL_TO, '\nSvar på e-posten nå. Venter i opptil 4 minutter …\n');

const deadline = Date.now() + 4 * 60e3;
while (Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 10e3));
  let msgs = [];
  try { msgs = await readReplies(); }
  catch (e) { console.error('Lesefeil:', e.message); continue; }
  const hit = msgs.find((m) =>
    m.subject.includes(tag) &&
    Date.parse(m.receivedAt) > sentAt &&
    (!mine || m.from === mine) &&
    m.text);
  if (hit) {
    console.log('\n✅ Svar fanget opp!');
    console.log('   Fra:   ', hit.from);
    console.log('   Emne:  ', hit.subject);
    console.log('   Svaret:', JSON.stringify(hit.text));
    console.log('\nDet er akkurat denne teksten serveren lagrer og kjører agenten videre med.');
    process.exit(0);
  }
  process.stdout.write('.');
}
console.error('\nFant ikke noe svar innen tiden. Svarte du på e-posten, og kom den fra', mine || 'samme konto', '?');
process.exit(2);
