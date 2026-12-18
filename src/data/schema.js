import { site } from './content'
// Structured data, page by page.
//
// This is the part of the page written for machines rather than readers: it
// tells a search engine, and increasingly an AI assistant answering a question,
// who Dr Sarika is, what she is qualified in, where she practises and what each
// page is about. None of it is visible, and none of it adds or changes a word
// the client wrote — every string here either names a thing or repeats copy
// that is already on the page.
//
// It is kept beside pages.js rather than inside the components because it is
// data, and because the prerenderer bakes whatever usePageMeta writes into the
// HTML. A crawler that never runs JavaScript still sees all of it.
//
// One rule worth keeping: the FAQ block must match the words on the home page
// exactly. Structured data that disagrees with the visible page is a
// guidelines breach, not a clever shortcut, so if the FAQ copy ever changes,
// change it here in the same commit.

const SITE = 'https://kayaresetclinic.co.uk'

// The shared graph, on every page. It carries the clinic, the doctor, and the
// Newcastle practice she consults from, each with a stable @id the page-level
// blocks point at rather than describing all over again.
const shared = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: `${SITE}/`,
      name: 'Kaya Reset Clinic',
      inLanguage: 'en-GB',
      publisher: { '@id': `${SITE}/#clinic` },
    },
    {
      '@type': 'IndividualPhysician',
      '@id': `${SITE}/#clinic`,
      name: 'Kaya Reset Clinic',
      url: `${SITE}/`,
      logo: `${SITE}/logo-mark.png`,
      image: `${SITE}/images/dr-sarika-seated.jpg`,
      description:
        'Doctor-led menopause, metabolic health and longevity care with Dr Sarika Gorantyal, GP. Online across the UK and face to face in Newcastle upon Tyne.',
      email: 'drsarika@kayaresetclinic.co.uk',
      // Spread in rather than written flat, so the field is simply absent
      // until there is a number. An empty "telephone" in structured data is a
      // worse answer than no telephone at all: it is a claim that the clinic
      // has no phone. See the note on `phone` in content.js.
      ...(site.phone ? { telephone: site.phone } : {}),
      medicalSpecialty: 'PrimaryCare',
      areaServed: [
        { '@type': 'City', name: 'Newcastle upon Tyne' },
        { '@type': 'Country', name: 'United Kingdom' },
      ],
      practicesAt: { '@id': `${SITE}/#great-north-healthcare` },
      location: { '@id': `${SITE}/#great-north-healthcare` },
      founder: { '@id': `${SITE}/about#dr-sarika` },
      sameAs: [
        'https://www.instagram.com/dr.sarika.gorantyal/',
        'https://www.linkedin.com/in/dr-sarika-gorantyal-037348397',
      ],
    },
    {
      '@type': 'MedicalClinic',
      '@id': `${SITE}/#great-north-healthcare`,
      name: 'Great North Healthcare',
      address: {
        '@type': 'PostalAddress',
        // Written exactly as the Google Business Profile writes it. A local listing
        // and a page that disagree about the address are two businesses as far as
        // Google is concerned, which is the whole reason this field is fussy.
        streetAddress: 'Suite F6, Milburn House, 19 Dean Street',
        addressLocality: 'Newcastle upon Tyne',
        postalCode: 'NE1 1PQ',
        addressCountry: 'GB',
      },
    },
    {
      '@type': 'Person',
      '@id': `${SITE}/about#dr-sarika`,
      name: 'Dr Sarika Gorantyal',
      jobTitle: 'General Practitioner',
      description:
        'GP (MRCGP) with a Diploma in Lifestyle Medicine, providing menopause, metabolic health and longevity care.',
      url: `${SITE}/about`,
      image: `${SITE}/images/dr-sarika-seated.jpg`,
      hasCredential: [
        {
          '@type': 'EducationalOccupationalCredential',
          name: 'MRCGP',
          recognizedBy: { '@type': 'Organization', name: 'Royal College of General Practitioners' },
        },
        {
          '@type': 'EducationalOccupationalCredential',
          name: 'Diploma in Lifestyle Medicine',
          recognizedBy: { '@type': 'Organization', name: 'British Society of Lifestyle Medicine' },
        },
      ],
      knowsAbout: [
        'Menopause',
        'Perimenopause',
        'Insulin resistance',
        'Metabolic health',
        'Lifestyle medicine',
        'Healthy ageing',
      ],
      worksFor: { '@id': `${SITE}/#clinic` },
      sameAs: [
        'https://www.instagram.com/dr.sarika.gorantyal/',
        'https://www.linkedin.com/in/dr-sarika-gorantyal-037348397',
      ],
    },
  ],
}

// The five home-page questions, word for word as the page shows them.
const faq = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    [
      'Is this the same as seeing my NHS GP?',
      'No. This is a private, doctor-led service combining lifestyle medicine with clinical assessment. It runs alongside your NHS GP care, not instead of it.',
    ],
    [
      'Do I need a blood test?',
      'Not always. Where clinically appropriate, investigations will be organised as part of your assessment. If you already have recent results, these can be reviewed.',
    ],
    [
      'Are appointments online or in person?',
      'Both. Virtual consultations are booked and held on helfy, the clinical platform I consult through. Face-to-face appointments are held at Great North Healthcare in Newcastle upon Tyne, and can be booked after your discovery call.',
    ],
    [
      'Do I need to choose a service before booking?',
      'No. Most people start with a free discovery call, where we agree together on the right starting point.',
    ],
    [
      'What if I have an urgent health concern?',
      'This service does not provide emergency care. For urgent concerns, please contact your GP, NHS 111, or 999.',
    ],
  ].map(([name, text]) => ({
    '@type': 'Question',
    name,
    acceptedAnswer: { '@type': 'Answer', text },
  })),
}

// A page about a condition or a service, pointing back at the doctor as the
// person who reviewed it. reviewedBy is what carries the medical credibility.
function medicalPage({ path, name, about, service }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': `${SITE}${path}#webpage`,
        url: `${SITE}${path}`,
        name,
        isPartOf: { '@id': `${SITE}/#website` },
        about,
        reviewedBy: { '@id': `${SITE}/about#dr-sarika` },
        mainEntity: { '@id': `${SITE}${path}#service` },
      },
      {
        '@type': 'Service',
        '@id': `${SITE}${path}#service`,
        provider: { '@id': `${SITE}/#clinic` },
        ...service,
      },
    ],
  }
}

const byPath = {
  '/': [faq],

  '/menopause': [
    medicalPage({
      path: '/menopause',
      name: 'Menopause and perimenopause care with a GP, in Newcastle and online',
      about: [
        { '@type': 'MedicalCondition', name: 'Menopause' },
        { '@type': 'MedicalCondition', name: 'Perimenopause' },
      ],
      service: {
        name: 'Menopause & Midlife Health Assessment',
        offers: {
          '@type': 'Offer',
          price: '165',
          priceCurrency: 'GBP',
          description:
            'One 60-minute consultation. Blood tests and medication are charged separately.',
        },
      },
    }),
  ],

  '/metabolic': [
    medicalPage({
      path: '/metabolic',
      name: 'Midlife metabolic health: insulin resistance, weight change and energy',
      about: [
        { '@type': 'MedicalCondition', name: 'Insulin resistance' },
        { '@type': 'Thing', name: 'Metabolic health' },
      ],
      service: { name: 'Midlife Metabolic Health Assessment' },
    }),
  ],

  '/longevity': [
    medicalPage({
      path: '/longevity',
      name: 'Longevity and preventative health care for men and women',
      about: { '@type': 'Thing', name: 'Healthy ageing' },
      service: { name: 'Longevity & Preventative Health Assessment' },
    }),
  ],

  '/contact': [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      '@id': `${SITE}/contact#webpage`,
      url: `${SITE}/contact`,
      name: 'Contact and location',
      inLanguage: 'en-GB',
      isPartOf: { '@id': `${SITE}/#website` },
      about: { '@id': `${SITE}/#clinic` },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Contact', item: `${SITE}/contact` },
        ],
      },
    },
  ],
  '/about': [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: `${SITE}/about`,
      isPartOf: { '@id': `${SITE}/#website` },
      mainEntity: { '@id': `${SITE}/about#dr-sarika` },
    },
  ],
}

// Every page gets the shared graph; some get a second block of their own.
export default function schemaFor(path) {
  return [shared, ...(byPath[path] || [])]
}
