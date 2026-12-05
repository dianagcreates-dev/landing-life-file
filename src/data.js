// All people, companies, numbers and documents here are fictional demo data.

export const CATEGORIES = [
  { id: 'profile', label: 'Profile', blurb: 'Who you are and how to reach home' },
  { id: 'money', label: 'Money & bills', blurb: 'Bank, recurring payments, subscriptions' },
  { id: 'health', label: 'Health & insurance', blurb: 'Insurers, policy numbers, assistance lines' },
  { id: 'home', label: 'Home', blurb: 'Rental agreement and landlord' },
  { id: 'study', label: 'Study', blurb: 'University, enrolment, visa-linked deadlines' },
  { id: 'work', label: 'Work', blurb: 'Contracts and HR contacts' },
];

// What a trusted contact can be given access to.
export const SHAREABLE = [
  { id: 'plan', label: 'Emergency plan', blurb: 'Who to call and where to begin' },
  ...CATEGORIES,
];

export const ACCESS = {
  now: { label: 'Now', hint: 'They can see it today' },
  emergency: { label: 'In an emergency', hint: 'Only after a verified emergency' },
  never: { label: 'Never', hint: 'Not shared' },
};

export const LEVELS = {
  1: {
    name: 'Emergency contact',
    short: 'Level 1',
    blurb: 'Helps in an urgent situation. Sees the emergency plan and essentials.',
    perms: { plan: 'now', profile: 'emergency', money: 'never', health: 'emergency', home: 'never', study: 'never', work: 'never', wishes: 'never' },
  },
  2: {
    name: 'Trusted access',
    short: 'Level 2',
    blurb: 'A family member or close person with specific, chosen records.',
    perms: { plan: 'now', profile: 'now', money: 'never', health: 'emergency', home: 'now', study: 'now', work: 'emergency', wishes: 'emergency' },
  },
  3: {
    name: 'Continuity contact',
    short: 'Level 3',
    blurb: 'Receives a broader continuity pack, only through a separate verified process.',
    perms: { plan: 'now', profile: 'now', money: 'emergency', health: 'emergency', home: 'emergency', study: 'emergency', work: 'emergency', wishes: 'emergency' },
  },
};

export const KINDS = {
  'bank': 'Bank account',
  'bill': 'Recurring bill',
  'health-insurance': 'Health insurance',
  'liability-insurance': 'Liability insurance',
  'rental': 'Rental agreement',
  'enrolment': 'University enrolment',
  'residence': 'Residence permit',
  'job': 'Employment',
  'other': 'Other',
};

// Which fields matter for a record to be "complete".
export const REQUIRED = ['provider', 'phone', 'docLocation'];

const day = 86400000;
const iso = (offsetDays) => new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);

export function seedState() {
  const now = Date.now();
  return {
    version: 1,
    step: 'welcome',
    profile: {
      photo: 'people/diana.jpg', // Unsplash photo-1544725176-7c40e5a71c5e (Unsplash License)
      legalName: 'Diana Garcia',
      preferredName: 'Diana',
      address: 'Lindenstraße 14, 10969 Berlin',
      phone: '+49 151 5550 1427',
      university: 'Spree University Berlin, MSc Urban Design',
      employer: 'Café Lindgrün (part-time)',
      homeCountry: 'Pakistan',
      homeAddress: 'Karachi, Pakistan',
      languages: 'English, Urdu, some German',
    },
    records: [
      { id: 'r1', category: 'money', kind: 'bank', title: 'Current account', provider: 'Nordbank Berlin', reference: 'Account ending 4417', phone: '+49 30 5550 2200', contactPerson: '', email: 'service@nordbank.example', docLocation: 'Nordbank app + blue folder, desk drawer', reviewDate: iso(160), notes: 'Blocked account for visa ends next year.', source: 'manual' },
      { id: 'r2', category: 'money', kind: 'bill', title: 'Mobile phone contract', provider: 'Funkwelle Mobile', reference: 'Customer no. FW-209331', phone: '+49 800 5550 330', contactPerson: '', email: '', docLocation: 'Email inbox, label "Contracts"', reviewDate: iso(21), notes: '€14.99 per month. Minimum term ends soon.', source: 'manual' },
      { id: 'r3', category: 'health', kind: 'health-insurance', title: 'Public health insurance', provider: 'Hansa Gesundheitskasse', reference: 'Member no. H 482 119 307', phone: '+49 800 5550 117', contactPerson: '', email: 'service@hansa-gk.example', docLocation: 'Insurance card in wallet, letter in blue folder', reviewDate: iso(300), notes: '24/7 assistance line on the back of the card.', source: 'manual' },
      { id: 'r4', category: 'home', kind: 'rental', title: 'Shared flat (WG) rental', provider: 'Wohnen am Kanal GmbH', reference: 'Tenancy no. WK-0117-3', phone: '+49 30 5550 7781', contactPerson: 'Mr. Petersen, property manager', email: 'petersen@wohnen-am-kanal.example', docLocation: 'Signed copy in blue folder; scan in Google Drive', reviewDate: iso(-4), notes: 'Notice period 3 months. Deposit €1,200.', source: 'manual' },
      { id: 'r5', category: 'study', kind: 'enrolment', title: 'Enrolment, winter semester', provider: 'Spree University Berlin, International Office', reference: 'Matriculation no. 609 284', phone: '+49 30 5550 4100', contactPerson: 'Ms. Okafor, international student advisor', email: 'international@spree-uni.example', docLocation: 'University portal + printed certificate', reviewDate: iso(45), notes: 'Re-registration fee due before the deadline.', source: 'manual' },
      { id: 'r6', category: 'work', kind: 'job', title: 'Part-time barista', provider: 'Café Lindgrün', reference: 'Mini-job, 15 h/week', phone: '', contactPerson: 'Lena Brandt, manager', email: 'lena@lindgruen.example', docLocation: '', reviewDate: iso(200), notes: '', source: 'manual' },
      { id: 'r7', category: 'study', kind: 'residence', title: 'Residence permit (student)', provider: 'Berlin Immigration Office', reference: 'Permit valid until (see card)', phone: '+49 30 5550 9000', contactPerson: '', email: '', docLocation: 'Passport, kept in the locked drawer', reviewDate: iso(120), notes: 'Book the renewal appointment 3 months before expiry.', source: 'manual' },
    ],
    contacts: [
      { id: 'c1', photo: 'people/farah.jpg', name: 'Farah Malik', relationship: 'Mother', email: 'farah.malik@example.com', phone: '+92 300 555 0192', location: 'Karachi, Pakistan', local: false, level: 1, status: 'active', invitedAt: now - 20 * day, lastViewed: now - 6 * day, perms: { ...LEVELS[1].perms, home: 'emergency', study: 'emergency', wishes: 'emergency' }, canDownload: false, expires: '' },
      { id: 'c2', photo: 'people/jonas.jpg', name: 'Jonas Weber', relationship: 'Friend in Berlin', email: 'jonas.weber@example.com', phone: '+49 176 5550 2286', location: 'Berlin', local: true, level: 1, status: 'invited', invitedAt: now - 1 * day, lastViewed: null, perms: { ...LEVELS[1].perms, home: 'now' }, canDownload: false, expires: iso(180) },
    ],
    plan: {
      callOrder: ['c2', 'c1'],
      instructions: 'My mum speaks English and Urdu. Please call her first if it is serious; Jonas can be there in person in Berlin.\nMy blue folder (desk drawer) has the paper copies of everything.',
      checkIn: { enabled: false, days: 3, notify: 'c2' },
    },
    activity: [
      { id: 'a1', at: now - 20 * day, text: 'You invited Farah Malik as Emergency contact.' },
      { id: 'a2', at: now - 19 * day, text: 'Farah Malik accepted and verified her identity.' },
      { id: 'a3', at: now - 6 * day, text: 'Farah Malik viewed your emergency plan.' },
      { id: 'a4', at: now - 1 * day, text: 'You invited Jonas Weber as Emergency contact.' },
    ],
    settings: { apiKey: '' },
    letters: [SEED_LETTER(now)],
    todos: [
      { id: 't1', letterId: 'l1', text: 'Ask your flatmates whether someone already pays the broadcasting fee', due: '', done: false },
      { id: 't2', letterId: 'l1', text: 'Pay €55.08 broadcasting fee (if no flatmate pays it)', due: '2027-02-15', done: false },
    ],
  };
}

// --- Sample documents for the AI document reader (fictional) ---

export const SAMPLE_DOCS = [
  {
    id: 'liability',
    label: 'Liability insurance confirmation',
    lang: 'German',
    text: `Rheinwerk Versicherung AG · Kundenservice · Postfach 4410 · 50667 Köln

Frau Diana Garcia
Lindenstraße 14
10969 Berlin

Berlin, 28.11.2026

Versicherungsbestätigung – Privathaftpflichtversicherung "Student Basis"

Sehr geehrte Frau Garcia,

vielen Dank für Ihren Antrag. Hiermit bestätigen wir den Versicherungsschutz ab dem 01.12.2026.

Versicherungsnummer: PH-7731-0458
Tarif: Student Basis, Deckungssumme 10 Mio. EUR
Beitrag: 4,90 EUR monatlich, Abbuchung zum 1. des Monats von Konto DE89 3704 0044 0532 0130 00
Mindestlaufzeit: 12 Monate, danach monatlich kündbar.

Im Schadensfall erreichen Sie uns rund um die Uhr unter 0800 5550 640 oder schaden@rheinwerk.example.

Bitte bewahren Sie dieses Schreiben bei Ihren Unterlagen auf.

Mit freundlichen Grüßen
Ihr Rheinwerk Kundenservice`,
  },
  {
    id: 'rundfunk',
    label: 'Broadcasting fee letter',
    lang: 'German',
    text: `Rundfunkbeitrag-Service (Musterbrief)

Frau Diana Garcia, Lindenstraße 14, 10969 Berlin

Beitragsnummer: 548 221 907

Anmeldung bestätigt

Sie sind ab 01.10.2026 als Beitragszahlerin angemeldet. Der Rundfunkbeitrag beträgt 18,36 EUR monatlich und ist vierteljährlich in der Mitte eines Dreimonatszeitraums fällig.

Nächste Zahlung: 55,08 EUR bis zum 15.02.2027.

Wohnen Sie in einer Wohngemeinschaft, zahlt nur eine Person pro Wohnung. Ist bereits eine andere Person in Ihrer Wohnung angemeldet, teilen Sie uns bitte deren Beitragsnummer mit.

Fragen? Telefon 01806 555 0110 (Mo–Fr 7–19 Uhr).`,
  },
  {
    id: 'uni',
    label: 'University re-registration email',
    lang: 'English',
    text: `From: International Office <international@spree-uni.example>
Subject: Action needed: re-registration for summer semester 2027

Dear Diana Garcia (Matriculation no. 609 284),

Re-registration for the summer semester 2027 is now open. To stay enrolled, please pay the semester contribution of EUR 312.40 by 15 February 2027.

If the payment is not received by this date, you will be charged a late fee of EUR 20, and you may be de-registered after 1 March 2027. Your residence permit depends on valid enrolment, so please do not miss this deadline.

Your enrolment certificate for the new semester will be available in the student portal once the payment has been processed.

Questions? Call us on +49 30 5550 4100, Mon–Thu 10:00–15:00.

Kind regards,
Amara Okafor
International Student Advisor`,
  },
];

// Pre-written readings used when no API key is set (demo mode).
export const MOCK_READINGS = {
  liability: {
    category: 'health', kind: 'liability-insurance',
    title: 'Personal liability insurance',
    provider: 'Rheinwerk Versicherung AG', reference: 'Policy no. PH-7731-0458',
    phone: '0800 5550 640', contactPerson: '', email: 'schaden@rheinwerk.example',
    summary: 'This confirms your new personal liability insurance ("Privathaftpflicht"), starting 1 December 2026. It covers damage you accidentally cause to other people or their things, for example in your flat.',
    keyDates: [{ label: 'Cover starts', date: '2026-12-01' }, { label: 'Minimum term ends', date: '2027-11-30' }],
    actions: ['Keep this letter with your insurance documents.', 'Save the 24/7 claims line: 0800 5550 640.', '€4.90 is taken from your account on the 1st of each month.'],
    notFound: ['A named contact person'],
    redacted: ['Bank account number (IBAN) shortened to the last 4 digits: …3000'],
  },
  rundfunk: {
    category: 'money', kind: 'bill',
    title: 'Broadcasting fee (Rundfunkbeitrag)',
    provider: 'Rundfunkbeitrag-Service', reference: 'Contribution no. 548 221 907',
    phone: '01806 555 0110', contactPerson: '', email: '',
    summary: 'Every household in Germany pays a broadcasting fee of €18.36 a month, billed every three months. In a shared flat only one person pays, so check whether a flatmate is already registered.',
    keyDates: [{ label: 'Next payment (€55.08)', date: '2027-02-15' }],
    actions: ['Ask your flatmates if someone already pays; if so, send their contribution number.', 'Otherwise pay €55.08 by 15 February 2027.'],
    notFound: ['An email address'],
    redacted: [],
  },
  uni: {
    category: 'study', kind: 'enrolment',
    title: 'Re-registration, summer semester 2027',
    provider: 'Spree University Berlin, International Office', reference: 'Matriculation no. 609 284',
    phone: '+49 30 5550 4100', contactPerson: 'Amara Okafor, international student advisor', email: 'international@spree-uni.example',
    summary: 'To stay enrolled you need to pay €312.40 by 15 February 2027. Your residence permit depends on being enrolled, so this one matters.',
    keyDates: [{ label: 'Pay semester contribution (€312.40)', date: '2027-02-15' }, { label: 'Risk of de-registration after', date: '2027-03-01' }],
    actions: ['Pay €312.40 before 15 February 2027.', 'Download the new enrolment certificate from the portal afterwards.'],
    notFound: [],
    redacted: [],
  },
};

// ---------- Mailbox: photos of German letters (fictional samples) ----------

export const LETTER_SAMPLES = [
  { id: 'immigration', label: 'Immigration office', image: 'samples/letter-immigration.png' },
  { id: 'liability', label: 'Insurance company', image: 'samples/letter-liability.png' },
];

const SEED_LETTER = (now) => ({
  id: 'l1', sampleId: 'rundfunk', image: 'samples/letter-rundfunk.png', receivedAt: now - 2 * 86400000,
  sender: 'Rundfunkbeitrag-Service', subject: 'Registration confirmed: broadcasting fee', language: 'German',
  needsAction: true, category: 'money',
  summary: 'You are now registered for the broadcasting fee (€18.36 a month, billed every three months). In a shared flat only one person pays, so check with your flatmates first.',
  translation: `Registration confirmed\n\nYou have been registered as a contributor from 1 October 2026. The broadcasting fee is €18.36 per month and is due quarterly, in the middle of each three-month period.\n\nNext payment: €55.08 by 15 February 2027.\n\nIf you live in a shared flat, only one person per flat pays. If another person in your flat is already registered, please send us their contribution number.\n\nQuestions? Phone 01806 555 0110 (Mon–Fri 7am–7pm).`,
});

export const MOCK_LETTERS = {
  immigration: {
    sender: 'Amt für Aufenthalt Berlin', subject: 'Appointment to extend your residence permit', language: 'German', letterDate: '2026-12-02',
    needsAction: true, category: 'study', kind: 'residence',
    title: 'Residence permit renewal appointment', provider: 'Amt für Aufenthalt Berlin', reference: 'File no. AA-2291-7740', phone: '',
    summary: 'Your student residence permit runs out on 31 March 2027. You have an appointment on 12 January 2027 at 9:30 to extend it, and you need to bring several documents.',
    translation: `Invitation to an appointment: extending your residence permit\n\nDear Ms Garcia,\n\nYour residence permit for the purpose of study expires on 31.03.2027. To extend it, we invite you to a personal appointment:\n\nDate: Tuesday, 12.01.2027, 9:30\nPlace: Musterstraße 5, 13353 Berlin, room 2.14\n\nPlease bring: a valid passport, a current biometric photo, your enrolment certificate for the summer semester 2027, proof of sufficient funds (e.g. bank statements for the last three months) and proof of health insurance.\n\nIf you cannot attend, please cancel by 05.01.2027 at the latest.\n\nFee: €93.00 (payable on site).\n\nKind regards\nK. Brandt`,
    todos: [
      { text: 'Go to the residence permit appointment: Tue 12 Jan, 9:30, Musterstraße 5, room 2.14', due: '2027-01-12' },
      { text: 'Get your summer semester enrolment certificate (pay the €312.40 contribution first)', due: '2027-01-09' },
      { text: 'Print bank statements for the last 3 months and get a biometric photo', due: '2027-01-09' },
      { text: 'Bring passport, health insurance proof and €93 for the fee', due: '2027-01-12' },
    ],
    redacted: [],
  },
  liability: {
    sender: 'Rheinwerk Versicherung AG', subject: 'Confirmation of your personal liability insurance', language: 'German', letterDate: '2026-11-28',
    needsAction: false, category: 'health', kind: 'liability-insurance',
    title: 'Personal liability insurance', provider: 'Rheinwerk Versicherung AG', reference: 'Policy no. PH-7731-0458', phone: '0800 5550 640',
    summary: 'Your personal liability insurance ("Privathaftpflicht") starts on 1 December 2026. Nothing to do: €4.90 is taken from your account each month. Keep the claims number handy.',
    translation: `Insurance confirmation: personal liability insurance "Student Basis"\n\nDear Ms Garcia,\n\nThank you for your application. We confirm your cover from 01.12.2026.\n\nPolicy number: PH-7731-0458\nPlan: Student Basis, cover up to €10 million\nPremium: €4.90 per month, debited on the 1st of each month from account …3000\nMinimum term: 12 months, then cancellable monthly.\n\nIf you need to make a claim, you can reach us 24/7 on 0800 5550 640 or at schaden@rheinwerk.example.\n\nPlease keep this letter with your documents.\n\nKind regards\nRheinwerk customer service`,
    todos: [],
    redacted: ['Bank account number (IBAN) shortened to the last 4 digits: …3000'],
  },
};

// The text printed on the sample letter photos (see scripts/build-samples.mjs).
export const LETTER_TEXTS = {
  immigration: `Amt für Aufenthalt Berlin · Musterstraße 5 · 13353 Berlin

Frau Diana Garcia
Lindenstraße 14
10969 Berlin

Berlin, 02.12.2026
Aktenzeichen: AA-2291-7740

Einladung zur Vorsprache – Verlängerung Ihres Aufenthaltstitels

Sehr geehrte Frau Garcia,

Ihr Aufenthaltstitel zum Zweck des Studiums läuft am 31.03.2027 ab. Für die Verlängerung laden wir Sie zu einem persönlichen Termin ein:

Datum: Dienstag, 12.01.2027, 09:30 Uhr
Ort: Musterstraße 5, 13353 Berlin, Raum 2.14

Bitte bringen Sie mit: gültigen Reisepass, aktuelles biometrisches Lichtbild, Immatrikulationsbescheinigung für das Sommersemester 2027, Nachweis über ausreichende Finanzierung (z. B. Kontoauszüge der letzten drei Monate), Nachweis über Krankenversicherung.

Können Sie den Termin nicht wahrnehmen, sagen Sie ihn bitte bis spätestens 05.01.2027 ab.

Gebühr: 93,00 EUR (zahlbar vor Ort).

Mit freundlichen Grüßen
Im Auftrag
K. Brandt`,
};
