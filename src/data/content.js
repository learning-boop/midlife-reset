// All page copy lives here so the client can edit text without touching components.
// Source: client page "Kaya Reset Clinic — Metabolic Health, Menopause Support &
// Longevity", supplied 2026-11-03. It replaces the earlier deck wholesale: the
// clinic is renamed, the fees are different, appointments are no longer
// virtual-only, and metabolic health becomes a service in its own right.

export const site = {
  name: 'Kaya Reset Clinic',
  nameShort: 'Kaya Reset Clinic',
  // the wordmark sets the middle word apart; kept here so a rename cannot
  // silently lose the treatment, and so the split is never guessed in markup
  nameParts: ['Kaya', 'Reset', 'Clinic'],
  // Empty until the real ones exist. The footer shows each only when set, so
  // filling these in is all it takes to bring the line and the link back.
  // They held themidlifereset.uk, from the branding before the rename.
  domain: '',

  // The clinic's phone number, in two forms: `phone` for a tel: link (E.164,
  // no spaces) and `phoneDisplay` for the page to show. Both empty until
  // Creators Touch send the real number.
  //
  // This pair is also the switch that publishes the contact page. While it is
  // empty the page exists and renders, but it is kept out of the menu, the
  // footer and the sitemap and marked noindex, which is what "build it now,
  // publish it when we send the number" amounts to in practice. Filling these
  // two lines in turns all of that on at once, adds the phone line to the
  // page and puts `telephone` into the structured data. Nothing else to
  // remember on the day it arrives.
  // Supplied 18 December 2026. `phone` is E.164 for the tel: link, because a
  // phone dialling it may be abroad or on a network that will not guess the
  // country from a leading 0. `phoneDisplay` is the same number spaced the way
  // a UK mobile is normally written and read aloud.
  phone: '+447885427419',
  phoneDisplay: '07885 427419',

  // Supplied 17 November 2026. Address only, no mailto: — the footer adds
  // that. Mail for this domain is handled by the site's own server (its MX
  // record points at itself), so the mailbox has to exist in cPanel for
  // anything sent here to arrive.
  email: 'drsarika@kayaresetclinic.co.uk',
  // Two different bookings, two different places. The discovery call is a free
  // 15 minutes on Dr Sarika's Google appointment page; a paid appointment is
  // booked on helfy, the clinical platform she consults through. Both links
  // supplied 4 November 2026; the discovery one replaces the address given on
  // 3 November.
  bookingUrl: 'https://calendar.app.google/cga581qW8TzRLvvG7',
  appointmentUrl: 'https://app.helfylabs.com/clinic?teamToken=0624C2',
  // the helfy button's words, shown on the fees page and on Dr Sarika's
  ctaAppointment: 'Book a virtual consultation',
  // The header's third button. It opens Great North Healthcare's own site,
  // where face-to-face appointments are held — asked for directly on
  // 16 November 2026, in place of the discovery-call address it first had.
  // It leaves this site, so the title says where it goes before it is
  // clicked; BookLink opens it in a new tab, which keeps this page behind it.
  ctaFaceToFace: 'Face-to-face',
  // the burger menu stacks its buttons full width, so the label can say what
  // the short one in the header only implies
  ctaFaceToFaceLong: 'Face-to-face appointment',
  ctaFaceToFaceTitle:
    'Face-to-face appointments at Great North Healthcare, Newcastle upon Tyne',
  // +44 7885 427419, supplied 4 November 2026. wa.me wants the number in
  // international form with no plus, spaces or leading zero; whatsappLabel is
  // the same number as a person would read it.
  whatsapp: 'https://wa.me/447885427419',
  whatsappLabel: '+44 7885 427419',
  // Where face-to-face appointments are held, supplied 16 November 2026. A
  // CQC-registered provider, which is what the hero's CQC line points at, so
  // the two statements now have something behind them. "upon" is lower case:
  // that is how the city sets its own name, and how the practice writes it.
  clinic: 'Great North Healthcare',
  clinicCity: 'Newcastle upon Tyne',
  clinicUrl: 'https://gnhealth.co.uk/',
  byline: 'Dr Sarika Gorantyal · Lifestyle Medicine & Longevity Doctor',
  tagline: 'The science of living better, for longer.',
}

// Dr Sarika's own profiles, supplied 4 November 2026. The LinkedIn address
// arrived with utm parameters from the iOS share sheet; those record how the
// link reached us, not where it goes, so they are dropped. A profile with no
// address yet is left out rather than linked to '#': a dead social icon in a
// footer looks like a broken site, and there is no Facebook address.
export const social = [
  ['Instagram', 'ig', 'https://www.instagram.com/dr.sarika.gorantyal/'],
  ['LinkedIn', 'in', 'https://www.linkedin.com/in/dr-sarika-gorantyal-037348397'],
]

// The bodies Dr Sarika is registered with, accredited by, or trained through.
// Logos supplied by the client on 30 October 2026 and used at their request;
// each is the property of the body named beside it.
export const accreditations = [
  ['General Medical Council', '/creds/gmc.png'],
  ['Royal College of General Practitioners', '/creds/rcgp.png'],
  ['British Society of Lifestyle Medicine', '/creds/bslm.png'],
  ['Health Coaches Academy', '/creds/hca.png'],
  ['Apex Longevity Academy', '/creds/apex.png'],
  ['Precision Nutrition', '/creds/precision-nutrition.png'],
  ["Information Commissioner's Office", '/creds/ico.png'],
  // helfy is the platform consultations are booked and held on, not a body
  // that registers or accredits the clinic. It sits in this row at the
  // client's request; the heading above it says "Registrations and
  // accreditations", which does not describe it.
  ['helfy by The Wellbeing Doctors', '/creds/helfy.png'],
]

export const nav = [
  // '/#top' rather than '/': from a service page it goes home, and from the
  // home page it scrolls to the top instead of reloading the page you are on
  { label: 'Home', href: '/#top' },
  { label: 'Menopause support', href: '/menopause' },
  { label: 'Metabolic health', href: '/metabolic' },
  { label: 'Longevity', href: '/longevity' },
  { label: 'Dr Sarika', href: '/about' },
  { label: 'Fees', href: '/fees' },
  // The desktop row holds six items and no more: the wrap caps at 1180px
  // however wide the screen, so there is no width to grow into. Articles has
  // the place FAQs held, asked for directly — the FAQ is a section of the
  // home page rather than a page of its own, while the articles are the part
  // of the site that will keep growing. Both still appear in the burger menu
  // and the footer, so nothing is lost on a phone or at the foot of a page.
  { label: 'FAQs', href: '/#faq', burgerOnly: true },
  { label: 'Articles', href: '/articles' },
]
// Contact joins the menu directly after Fees, and only when there is a phone
// number to show, since the page is held back until then. See `site.phone`.
// Spliced by position rather than pushed, so it lands where the brief asks
// even as other entries are added around it.
if (site.phone) {
  const afterFees = nav.findIndex((n) => n.href === '/fees') + 1
  nav.splice(afterFees || nav.length, 0, { label: 'Contact', href: '/contact' })
}

export const hero = {
  kicker: 'Dr Sarika Gorantyal · Lifestyle Medicine & Longevity Doctor',
  lead: 'Metabolic health, menopause support and longevity care,',
  // the italic tail types/erases through these; first entry is the client's own line
  tail: [
    'led by a doctor.',
    'built around you.',
    'grounded in evidence.',
    'for midlife and beyond.',
  ],
  intro:
    'Evidence-based lifestyle medicine for women in midlife, with longevity care for both men and women. Investigations and treatment where clinically appropriate.',
  primary: 'Book your complimentary discovery call',
  secondary: 'How I can help',
  // [before, emphasis, after] — the strong part is the claim itself, which is
  // not always the first words of the mark.
  trust: [
    ['', 'Doctor-led', 'virtual and face-to-face consultations'],
    ['Care provided through', 'CQC registered providers', ''],
  ],
  image: '/images/dr-sarika-seated.jpg',
  imageAlt: 'Dr Sarika Gorantyal, Lifestyle Medicine and Longevity Doctor',
  // Full-bleed background montage, silent 10s loop, client-supplied.
  video: '/video/hero-story.mp4',
  videoSmall: '/video/hero-story-sm.mp4',
  videoPoster: '/video/hero-story.jpg',
  videoPosterSmall: '/video/hero-story-sm.jpg',
}

// The opening band of Dr Sarika's own page.
export const aboutHero = {
  kicker: 'About',
  title: 'Dr Sarika Gorantyal',
  intro:
    'I am a GP, lifestyle medicine and longevity doctor and a certified health coach.',
  cta: 'Book a discovery call',
  secondary: 'How I can help',
}

// The home page's introduction to Dr Sarika. Short on purpose: the full
// biography is on her own page, and running it in both places put the same
// photograph on a dark green band twice within one screen of the hero.
// The home page's band about Dr Sarika. The biography itself, the pull quote
// and the qualifications are not repeated here — the component reads them
// from `about`, so her page and this band say the same thing and editing one
// edits both. Only what is particular to the band lives here.
export const aboutIntro = {
  kicker: 'Your doctor',
  title: 'Care led by a doctor who understands midlife health',
  lead: 'I am a GP, lifestyle medicine and longevity doctor and a certified health coach.',
  credsTitle: 'Qualifications',
  cta: 'More about Dr Sarika',
  // the kitchen photograph, free since the nutrition section was retired, and
  // deliberately not the studio portrait the hero and her own page already use
  image: '/images/dr-sarika-kitchen.webp',
  imageAlt: 'Dr Sarika Gorantyal',
}

export const about = {
  kicker: 'About',
  title: 'Care led by a doctor who understands midlife health',
  quote:
    'I bring together general practice, lifestyle medicine and longevity training to offer care that is clinically thorough and genuinely personal.',
  body: [
    'At 44, I had surgery for endometriosis that resulted in surgical menopause. Almost overnight, I was living the same challenges so many women had shared with me over the years: weight gain, brain fog, fatigue, mood swings and bloating. Some days, I simply didn’t feel like myself.',
    'That experience changed me, both as a doctor and as a woman. It showed me how challenging this stage of life can be, physically and emotionally, and that women need more than reassurance. They need evidence-based guidance, compassionate support and practical strategies that truly make a difference.',
    'That’s why I created Kaya Reset Clinic: to help you nourish your body, improve your metabolic health, sleep better, manage stress and feel healthier, stronger and more confident.',
    'Today, I empower exhausted midlife women to take charge of their health, and help both men and women optimise their metabolic health through an evidence-based approach.',
  ],
  // MRCGP and the menopause certificate come from the client's list of 30 Oct;
  // the rest from the Kaya page of 3 Nov, which also restores the health coach
  // qualification that list had left out.
  creds: [
    // "qualification, awarding body" — the page splits each entry at the first
    // comma and sets the body as a line under the name
    'MRCGP, Royal College of General Practitioners',
    'Diploma in Lifestyle Medicine, British Society of Lifestyle Medicine',
    'Certified Health Coach, Health Coaches Academy',
    'Advanced Longevity Certification, Apex Longevity Academy',
    'Nutrition Certification, Precision Nutrition',
  ],
  cta: 'Book a discovery call with Dr Sarika',
  image: '/images/dr-sarika-studio.jpg',
  imageAlt: 'Dr Sarika Gorantyal',
}

export const lifestyleMedicine = {
  title: 'What is lifestyle medicine?',
  body:
    'Lifestyle medicine is an evidence-based approach that uses everyday habits to prevent, manage and sometimes reverse long-term conditions. It focuses on six areas: healthy eating, physical activity, restorative sleep, managing stress, positive social connection and reducing harmful substances. Rather than treating symptoms in isolation, it looks at the whole person and helps you make changes that last.',
}

export const pillars = {
  kicker: 'The foundations of health',
  title: 'The six pillars of lifestyle medicine',
  intro:
    'Small, consistent changes across these six areas can improve symptoms, protect long-term health and help you feel like yourself again. Your plan is built around the pillars that matter most for you.',
  items: [
    ['Healthy eating', 'Whole foods, fibre and protein to support metabolic health and steady energy.', '/images/pillars/nutrition.jpg'],
    ['Physical activity', 'Regular movement and strength training for heart, muscle and bone health.', '/images/pillars/activity.jpg'],
    ['Restorative sleep', 'Consistent, good-quality sleep for recovery, mood and appetite control.', '/images/pillars/sleep.jpg'],
    ['Stress management', 'Practical tools to build resilience and support emotional wellbeing.', '/images/pillars/wellbeing.jpg'],
    ['Social connection', 'Relationships, belonging and purpose, which are linked to longer, healthier lives.', '/images/pillars/connection.jpg'],
    ['Reducing harmful substances', 'Cutting down on alcohol, smoking and other substances that harm long-term health.', '/images/pillars/substances.jpg'],
  ],
}

export const services = {
  kicker: 'How I can help',
  title: 'Care built around you, not a one-size-fits-all plan',
  intro:
    'Every person’s story, symptoms and goals are different. I start with a thorough assessment, look at the whole picture, from hormones and metabolism to sleep, stress, nutrition and activity, and build a plan that is genuinely yours.',
  items: [
    {
      name: 'Menopause & perimenopause care',
      who: 'For women',
      image: '/images/service-menopause.jpg',
      body: 'A symptom-led assessment and personalised plan for the changes affecting your sleep, mood, energy, focus and weight.',
      href: '/menopause',
    },
    {
      name: 'Metabolic health in midlife women',
      who: 'For women',
      image: '/images/service-metabolic.jpg',
      body: 'A medical, whole-picture approach to midlife weight change, looking beyond calories to the hormonal and metabolic factors behind it.',
      href: '/metabolic',
    },
    {
      name: 'Longevity care for both men and women',
      who: 'For men and women',
      image: '/images/service-longevity.jpg',
      body: 'Advanced blood panel and DEXA scan, with optional VO2 max testing and a personalised plan to protect your heart, metabolic, muscle and bone health.',
      href: '/longevity',
    },
  ],
}

export const menopause = {
  kicker: 'Menopause & perimenopause care',
  title: 'If your body doesn’t feel like your own any more, you’re not imagining it.',
  intro:
    'Perimenopause can begin years before your periods stop. Symptoms often creep in gradually and overlap with everyday stress, so they are easily missed. These changes are real, they can be explained, and they can be managed well with the right support.',
  // the same photograph the home page's menopause card carries, so arriving
  // here from that card lands somewhere recognisable
  leadImage: '/images/service-menopause.jpg',
  careImage: '/images/menopause-care.jpg',
  stagesTitle: 'Understanding where you are',
  stages: [
    ['Perimenopause', 'The transition before menopause, often from your late 30s or 40s. Hormone levels fluctuate, periods may become irregular and symptoms often begin. It can last several years.'],
    ['Menopause', 'Reached when you have gone 12 months without a period. In the UK the average age is 51, but it varies widely.'],
    ['Postmenopause', 'The years that follow. Some symptoms ease, but lower oestrogen has long-term effects on bone, heart and metabolic health that are worth looking after early.'],
  ],
  symptomsTitle: 'Symptoms I assess and help with',
  symptomsIntro: 'Menopause affects far more than periods and hot flushes. Common symptoms include:',
  symptoms: [
    'Hot flushes and night sweats',
    'Poor sleep and fatigue',
    'Low mood, anxiety or irritability',
    'Brain fog and losing words mid-sentence',
    'Weight gain around the middle',
    'Irregular, heavier or more painful periods',
    'Joint and muscle aches',
    'Headaches or migraines',
    'Low libido',
    'Vaginal dryness and urinary symptoms',
  ],
  careTitle: 'Care that starts with listening',
  careIntro:
    'Your appointment begins with a thorough, unhurried assessment of your history, symptoms, lifestyle and what you want from this stage of life. From there, we build a plan together that brings in nutrition, activity and lifestyle medicine alongside medical care, because these things are connected.',
  optionsTitle: 'Understanding your options',
  options: [
    ['In-depth nutrition and physical activity assessment', 'A detailed look at what, when and how you eat, and at your movement, strength and fitness, with a realistic plan to support energy, weight, muscle and bone.'],
    ['Lifestyle medicine', 'Practical changes to sleep, stress and daily routine that can improve symptoms and long-term health, and form the foundation of care alongside any other treatment.'],
    ['Medical treatment', 'Where clinically appropriate, hormonal and non-hormonal treatment options are discussed fully with you, including the evidence, benefits and risks, so any decision is an informed one made together.'],
    ['Ongoing review', 'Your plan isn’t fixed. Symptoms and needs change, so we review and adjust over time.'],
  ],
  expectTitle: 'What to expect',
  expect: [
    ['Initial consultation (60 min)', 'A full review of your story, symptoms, medical and family history and goals, using your pre-appointment questionnaire. We agree your personalised plan, including any blood tests needed.'],
    ['Your personalised plan', 'Nutrition, activity, sleep and stress guidance, with treatment where clinically appropriate.'],
    ['Follow-up reviews (30 min)', 'Usually 6 weeks after starting, then every 3 to 6 months, to check how you’re responding and refine your plan.'],
  ],
}

export const metabolic = {
  kicker: 'Weight & metabolic health',
  title: 'Metabolic health in midlife women',
  intro:
    'Many women find weight harder to manage in midlife, especially around the middle, even though nothing about their effort has changed. Eating less and moving more stops working. It isn’t that you’ve stopped trying. Your body has changed, and your plan needs to change with it.',
  leadImage: '/images/service-metabolic.jpg',
  // the bowl the client sent on 3 Nov, cropped 4:5 so its yellow paper ground
  // is reduced to slivers at the edges
  planImage: '/images/metabolic-plan.jpg',
  changesTitle: 'What changes, and why',
  changes: [
    ['Falling oestrogen', 'Shifts fat storage towards the abdomen, where it is more metabolically active.'],
    ['Insulin resistance', 'Cells respond less well to insulin, so blood sugar is harder to control and energy dips.'],
    ['Muscle loss', 'Less muscle means fewer calories burned and less capacity to clear blood sugar after meals.'],
    ['Sleep and stress', 'Poor sleep and high stress affect appetite, cravings and where fat is stored.'],
    ['Other medical factors', 'Thyroid function, medicines and other conditions can all play a part.'],
  ],
  changesNote: 'These factors interact, which is why a plan that only counts calories so often falls short.',
  testsTitle: 'Looking beneath the surface',
  testsIntro:
    'Weight is rarely the whole story, so blood tests are used to look at what is underneath it (charged separately). Depending on your needs, this may include:',
  tests: [
    'Blood sugar and insulin markers (including HbA1c)',
    'Thyroid function',
    'Cholesterol and cardiovascular markers',
    'Liver and kidney function',
    'Relevant hormone levels',
    'Iron, vitamin D and B12, and inflammatory markers',
  ],
  testsNote:
    'Your results are explained in a dedicated 45-minute appointment and interpreted alongside your symptoms, history and goals, so your plan is based on what is really going on.',
  approachTitle: 'A medical approach, not another diet',
  approachBody:
    'I start by understanding the full picture: your history, hormones, metabolic markers, sleep, stress and routine, and what is making weight harder for you. You’ll then have a personalised plan built on lifestyle medicine, reviewed regularly as you progress. Where treatment is clinically appropriate, it is offered as part of a structured, closely monitored plan.',
  includesTitle: 'What the programme includes',
  includes: [
    ['60-minute assessment', 'The metabolic, hormonal and lifestyle factors at play, using your pre-appointment questionnaire.'],
    ['Blood tests', 'Arranged to look at your metabolic and cardiovascular health.'],
    ['45-minute results appointment', 'Your results explained and your personalised nutrition, activity, strength and sleep plan agreed.'],
    ['12-week transformation option', 'Regular check-ins over 12 weeks to track your progress and adjust your plan.'],
  ],
  outro:
    'The goal isn’t a quick number on the scales. It’s better metabolic health, more energy and changes you can keep, with a doctor alongside you.',
  southAsian: {
    kicker: 'South Asian women’s metabolic health',
    title: 'Care that reflects your background and your risk',
    body: 'South Asian women tend to develop type 2 diabetes and heart disease earlier, and at a lower body weight, than many other groups, and risk can rise further through menopause. I look at blood sugar, cholesterol, blood pressure, waist size and family history, with nutrition advice built around your food, family and culture.',
  },
}

export const longevity = {
  kicker: 'Healthspan, not just lifespan',
  title: 'Longevity care for both men and women',
  intro:
    'Lifespan is how many years you live. Healthspan is how many of those years you spend strong, mobile, sharp and free from chronic disease. Longevity medicine focuses on extending your healthspan, for women and men alike.',
  leadImage: '/images/service-longevity.jpg',
  midlifeImage: '/images/longevity-strength.jpg',
  shapesTitle: 'What shapes how well you age',
  shapes: [
    ['Cardiorespiratory fitness', 'VO2 max is one of the strongest predictors of long-term health.'],
    ['Muscle and bone', 'Strength and bone density protect independence and mobility.'],
    ['Metabolic health', 'Blood sugar, cholesterol and blood pressure shape your future heart health.'],
    ['Sleep, stress and recovery', 'Daily habits that quietly influence every other marker.'],
  ],
  midlifeTitle: 'Midlife is an opportunity',
  midlifeBody:
    'Midlife is often spent reacting to symptoms and changes as they appear. But it is also one of the best times to get ahead of your long-term health. The choices you make now shape how you will feel and function in your 60s, 70s and beyond.',
  includesTitle: 'What your Longevity Assessment includes',
  includes: [
    ['In-depth consultation', 'A thorough 60-minute appointment to understand your history, family history, lifestyle and goals.'],
    ['Advanced blood panel', 'Metabolic, cardiovascular, inflammatory and hormonal markers, going beyond routine screening.'],
    ['DEXA scan', 'An accurate measure of muscle mass, visceral fat and bone density.'],
    ['Results and plan', 'Your results explained in full, with a personalised plan for fitness, strength, nutrition, sleep and stress to protect the decades ahead.'],
  ],
  optional: 'Optional: VO2 max test — your cardiorespiratory fitness, one of the strongest predictors of long-term health. Available at an extra charge.',
}

// "Kaya Reset Clinic – Fees page copy", Sarika Saranga, 5 December 2026. Her
// wording throughout. It replaces the list she sent on 2 December: every
// figure moved, two services arrived and one went.
//
// The shape of the page changed with it. The old one was a wall of priced
// cards; this one opens with a table to choose from, then offers the free
// call, then sets each service out in full. That ordering is the copy's own
// argument — "Every service starts with a free discovery call" — which is
// also why the cards no longer carry their own booking buttons. Sending
// someone straight to a paid booking would contradict the page.
export const fees = {
  kicker: 'Fees',
  title: 'Fees',
  intro:
    'Clear, upfront pricing for doctor-led care. Every service starts with a free discovery call, so you know exactly what you need and what it will cost before you book.',

  // The comparison table. Four columns on a wide screen; on a phone each row
  // becomes its own small block, since a four-column table at 375px is
  // unreadable whichever way it is cut.
  compareTitle: 'Which service is right for me?',
  compareHead: ['Service', 'Best for', 'What’s included'],
  compare: [
    {
      service: 'Menopause & Midlife Health Assessment',
      price: '£165',
      bestFor: 'Menopause symptoms and HRT advice',
      included: 'One 60-minute consultation',
    },
    {
      service: 'Doctor-Led Weight Management',
      price: '£110 then £59/month',
      bestFor: 'Ongoing weight loss with medical treatment',
      included: 'Monthly doctor reviews',
    },
    {
      service: 'Midlife Metabolic Health Assessment',
      price: '£225',
      bestFor: 'Understanding your metabolic risk (one-off)',
      included: 'Two consultations, including a results review',
    },
    {
      service: 'The Kaya Midlife Reset',
      price: 'Price on enquiry',
      bestFor: '12 weeks of lifestyle change, no medication',
      included: '12 weeks, 5 consultations and regular check-ins',
    },
    {
      service: 'Longevity & Preventative Health Assessment',
      price: 'Price on enquiry',
      bestFor: 'Prevention for men and women',
      included: 'Advanced bloods, DEXA scan and two consultations',
    },
  ],
  compareNote:
    'Not sure which is right for you? Book a free discovery call and we’ll recommend the best starting point.',

  startTitle: 'Not sure where to start?',
  discovery: {
    name: 'Free Discovery Call',
    price: 'Free',
    meta: '15 minutes · by phone or video',
    body: 'A relaxed chat about your health goals. We’ll recommend the right starting point for you, with no obligation to continue.',
    cta: 'Book your free discovery call',
  },

  itemsTitle: 'Assessments and programmes',
  items: [
    {
      name: 'Menopause & Midlife Health Assessment',
      price: '£165',
      link: ['/menopause', 'About menopause care'],
      meta: '60 minutes',
      body: 'A comprehensive consultation for women navigating the symptoms of perimenopause and menopause, including whether HRT is right for you.',
      idealTitle: 'Ideal for women experiencing',
      ideal: [
        'Menopausal symptoms',
        'Fatigue and low energy',
        'Brain fog and poor concentration',
        'Sleep disturbances',
        'Hot flushes and night sweats',
        'Mood changes, anxiety or low mood',
      ],
      listTitle: 'What’s included',
      list: [
        'Pre-consultation health questionnaire',
        'Review of your symptoms, medical and family history',
        'Lifestyle and health assessment',
        'Personalised management plan',
        'Recommendations for investigations and treatment, including HRT where clinically appropriate',
      ],
      note: 'Blood tests and medication are charged separately.',
    },
    {
      name: 'Doctor-Led Weight Management',
      price: '£110',
      link: ['/metabolic', 'About metabolic care'],
      meta: 'Initial consultation · then £59 per month',
      body: 'Ongoing, doctor-led weight management for women who may benefit from medical treatment alongside lifestyle support. The focus is losing fat while protecting muscle, with safe monitoring every month.',
      idealTitle: 'Ideal for women experiencing',
      ideal: [
        'Weight gain that hasn’t shifted despite lifestyle efforts',
        'Increasing abdominal fat',
        'Interest in medical treatment, where clinically suitable',
      ],
      listTitle: 'What’s included',
      list: [
        '45-minute initial consultation and eligibility assessment',
        'Review of your medical history, weight and metabolic health',
        'Discussion of all treatment options, including medication where clinically appropriate',
        'Personalised nutrition and activity plan focused on protecting muscle',
        'Monthly 20-minute doctor review: progress, side effects and plan adjustments',
        'Support between appointments',
      ],
      // CAP 12.12 restricts promoting a prescription-only medicine to the
      // public, and "so you can choose the best price" invited the reader to
      // shop around for one, so that phrase went.
      //
      // The blood test line and "Minimum 3 months; cancel anytime after that"
      // were then removed at the client's instruction on 18 December 2026.
      // This was the only place the site stated a minimum term against its one
      // recurring fee (£110 then £59/month). That was raised and this is the
      // client's decision.
      note: 'If anything is prescribed, it is dispensed by a UK pharmacy and paid for separately. Prescription costs are not included in our fees.',
    },
    {
      name: 'Midlife Metabolic Health Assessment',
      price: '£225',
      link: ['/metabolic', 'About metabolic care'],
      meta: 'Two consultations (60 + 45 minutes)',
      body: 'A one-off assessment to understand your metabolic health and future risk, with a clear plan to act on. If you need ongoing support, it leads naturally into a programme.',
      idealTitle: 'Ideal for women experiencing',
      ideal: [
        'Wanting to understand your metabolic risk before it becomes a problem',
        'Prediabetes or a borderline blood test result',
        'Raised cholesterol or blood glucose',
        'Concerns about insulin resistance',
        'Changes in muscle mass and body composition',
        'A family history of diabetes or cardiovascular disease',
      ],
      listTitle: 'What’s included',
      list: [
        'Pre-assessment health questionnaire',
        '60-minute assessment, including your cardiometabolic risk',
        'Review of nutrition, activity, sleep and stress',
        'Recommended blood tests',
        '45-minute results consultation',
        'Personalised nutrition, activity and lifestyle plan',
        'Guidance on protecting muscle and bone health',
      ],
      note: 'Blood tests are charged separately. Prescription charges will apply separately.',
    },
    {
      name: 'The Kaya Midlife Reset',
      eyebrow: 'Signature programme',
      price: 'Price on enquiry',
      meta: '12 weeks · payment plans available',
      body: 'A lifestyle-led programme, without medication, for women who want to take control of their metabolic health, manage midlife weight changes and build sustainable habits for long-term wellbeing.',
      body2: 'Rather than focusing only on the scales, we take a whole-person approach to nutrition, muscle health, sleep, stress and metabolic risk.',
      list: [
        '60-minute initial assessment',
        '45-minute results and strategy consultation',
        'Three 30-minute progress consultations',
        'Personalised nutrition and lifestyle plan',
        'Strength and muscle guidance',
        'Sleep and stress strategies',
        'Regular check-ins and progress monitoring',
        'End-of-programme review',
      ],
      note: 'Blood tests and medication are charged separately.',
      callout:
        'Already had a Midlife Metabolic Health Assessment in the last 3 months? Your assessment fee is deducted from the Reset.',
      popular: true,
    },
    {
      name: 'Longevity & Preventative Health Assessment',
      price: 'Price on enquiry',
      link: ['/longevity', 'About longevity care'],
      meta: 'For men and women · two consultations (60 + 45 minutes)',
      body: 'For men and women with no current symptoms who want to stay well for longer. A detailed check of your heart, metabolic, muscle and bone health, so you can act early.',
      list: [
        'Pre-assessment health questionnaire',
        'Advanced blood panel, tailored to you (included)',
        'DEXA body composition scan, subject to clinical suitability (included)',
        'Cardiovascular and metabolic risk assessment',
        'Review of lifestyle factors',
        '60-minute consultation and 45-minute results consultation',
        'Personalised written plan',
      ],
    },
  ],

  extrasTitle: 'Follow-up and ongoing care',
  extras: [
    {
      name: 'Follow-Up Review',
      price: '£85',
      meta: '30 minutes · existing patients',
      body: 'Review your progress and adjust your plan.',
    },
    {
      name: 'Ongoing Support and Care',
      price: '£60',
      meta: 'Per month',
      body: 'Continued guidance, accountability and progress monitoring after an assessment or programme, arranged around your needs.',
    },
  ],

  bloodTitle: 'Blood tests and investigations',
  bloodBody:
    'Blood tests are included in the Longevity & Preventative Health Assessment. For other services, they are charged separately. We always discuss and confirm costs with you before arranging any tests.',

  bookingTitle: 'Booking',
  booking: [
    ['Online appointments', ''],
    ['Face-to-face appointments', 'in Newcastle upon Tyne, booked after your discovery call'],
  ],
  bookingCta: 'Book your free discovery call',

  // Kept from the page as it stood: the platform virtual appointments are
  // booked on, and the practice the face-to-face ones are held at. The new
  // copy says Newcastle upon Tyne without naming either, and both were asked
  // for by name in November, so they stay as the detail under the booking
  // lines rather than being dropped.
  bookedVia: 'Virtual appointments are booked through',
  seenAt: 'Face-to-face appointments are at',
}

// Rendered by Journey.jsx, which draws a numbered track that fills as you scroll.
export const journey = {
  kicker: 'How it works',
  title: 'Discovery call → Assessment → Your plan → Review',
  steps: [
    ['Free discovery call (15 min)', 'Talk through your goals and find the right starting point.'],
    ['Your assessment', 'Your story, symptoms, medical and family history, nutrition, activity and goals, using your pre-appointment questionnaire.'],
    ['Your personalised plan', 'Lifestyle guidance, plus investigations and treatment where clinically appropriate.'],
    ['Follow-up reviews', 'To check how you’re responding and refine your plan over time.'],
  ],
}

export const faqs = [
  ['Is this the same as seeing my NHS GP?', 'No. This is a private, doctor-led service combining lifestyle medicine with clinical assessment. It runs alongside your NHS GP care, not instead of it.'],
  ['Do I need a blood test?', 'Not always. Where clinically appropriate, investigations will be organised as part of your assessment. If you already have recent results, these can be reviewed.'],
  ['Are appointments online or in person?', 'Both. Virtual consultations are booked and held on helfy, the clinical platform I consult through. Face-to-face appointments are held at Great North Healthcare in Newcastle upon Tyne, and can be booked after your discovery call.'],
  ['Do I need to choose a service before booking?', 'No. Most people start with a free discovery call, where we agree together on the right starting point.'],
  ['What if I have an urgent health concern?', 'This service does not provide emergency care. For urgent concerns, please contact your GP, NHS 111, or 999.'],
]

/* The first patient words on the site, supplied by the clinic on 18 December
   2026. Kept exactly as written, because it is the patient's own account and
   tidying someone's testimonial would quietly make it ours.

   It is about the discovery call, which is why the section sits immediately
   before the invitation to book one: the reassurance lands at the moment of
   the ask rather than as decoration further up the page.

   An array of one. A second testimonial needs no new markup, only an entry. */
export const testimonials = {
  kicker: 'In their words',
  items: [
    {
      quote:
        'I wasn’t sure what to expect from the discovery call, but Dr Sarika put me at ease straight away. She really listened, asked thoughtful questions, and explained how she works without any pressure. For the first time in a while I felt like someone understood what I was going through. I’m genuinely looking forward to my full consultation!',
      name: 'S. White',
    },
  ],
}

export const discovery = {
  kicker: 'Ready to begin?',
  title: 'You don’t need to know exactly what support you need yet.',
  intro:
    'Start with a free 15-minute discovery call to talk through your goals and find the right next step. No obligation to continue.',
  bullets: [
    'Talk through your goals and what brought you here',
    'Understand how the assessments and programmes work',
    'Decide together whether we’re the right fit',
  ],
  cta: 'Book your complimentary discovery call',
  image: '/images/dr-sarika-garden.webp',
  imageAlt: 'Dr Sarika Gorantyal',
}

export const cancellation = {
  kicker: 'Before you book',
  title: 'Cancellation policy',
  intro:
    'Appointments are set aside just for you, so I ask for as much notice as possible if you need to change one.',
  summary: 'Read the notice periods and charges',
  items: [
    ['48 hours’ notice or more', 'You can rearrange free of charge, or cancel for a full refund.'],
    ['Less than 48 hours’ notice', '50% of the appointment fee will be charged.'],
    ['Less than 24 hours’ notice, or a missed appointment', 'The full fee will be charged.'],
    ['Arriving late', 'Your appointment will still finish at the planned time. If you are more than 15 minutes late, it may be treated as a missed appointment.'],
    ['Packages', 'Appointments within a package follow the same notice periods. Unused appointments are not refundable once a package has started, and should be used within the package timeframe.'],
    ['Blood tests and scans', 'Once a test has been ordered or processed, its cost cannot be refunded.'],
    ['If I need to cancel', 'You will be offered the next available appointment or a full refund.'],
  ],
  outro: 'Exceptions may be made in genuine emergencies or illness.',
}

// The client supplied this wording on 4 November 2026 and asked for it in
// place of what the page carried before, with our clinic's name in it. It is
// a statement of principles: it does not say what is collected, on what
// lawful basis, who it reaches, how long it is kept, or what rights a reader
// has, which a UK clinic handling health data is required to set out. That
// was raised and this is the client's decision.
//
// The clinic's name comes from site.name rather than being typed in, so a
// rename cannot leave the wrong clinic named in its own policy.
export const privacy = {
  kicker: 'Privacy',
  title: 'Privacy policy',
  intro: 'Your privacy is important to us.',
  lead: [
    `It is ${site.name}’s policy to respect your privacy regarding any information we may collect while operating our website. Accordingly, we have developed this privacy policy in order for you to understand how we collect, use, communicate, disclose and otherwise make use of personal information. We have outlined our privacy policy below.`,
  ],
  principles: [
    'We will collect personal information by lawful and fair means and, where appropriate, with the knowledge or consent of the individual concerned.',
    'Before or at the time of collecting personal information, we will identify the purposes for which information is being collected.',
    'We will collect and use personal information solely for fulfilling those purposes specified by us and for other ancillary purposes, unless we obtain the consent of the individual concerned or as required by law.',
    'Personal data should be relevant to the purposes for which it is to be used, and, to the extent necessary for those purposes, should be accurate, complete, and up-to-date.',
    'We will protect personal information by using reasonable security safeguards against loss or theft, as well as unauthorized access, disclosure, copying, use or modification.',
    'We will make readily available to customers information about our policies and practices relating to the management of personal information.',
    'We will only retain personal information for as long as necessary for the fulfilment of those purposes.',
  ],
  close: [
    `We are committed to conducting our business in accordance with these principles in order to ensure that the confidentiality of personal information is protected and maintained. We may change this privacy policy from time to time at ${site.name}’s sole discretion.`,
  ],
}

export const footer = {
  tagline: site.byline,
  columns: [
    ['Care', [
      ['Menopause & perimenopause', '/menopause'],
      ['Metabolic health', '/metabolic'],
      ['Longevity', '/longevity'],
      ['Dr Sarika', '/about'],
    ]],
    ['Practical', [
      ['Articles', '/articles'],
      ['Fees', '/fees'],
      ['How it works', '/#journey'],
      ['FAQs', '/#faq'],
      ['Cancellation policy', '/fees#cancellation'],
      ['Privacy policy', '/privacy'],
      // Added with the phone number, alongside the menu entry. See `site.phone`.
      ...(site.phone ? [['Contact and location', '/contact']] : []),
    ]],
  ],
}

// The contact and location page. Wording is the client's, from the round 2
// brief, reproduced as given.
export const contact = {
  title: 'Contact and location',
  lead:
    'Most people start with a free 15-minute discovery call. Appointments are online across the UK, or face to face in Newcastle upon Tyne.',
  cta: 'Book a free 15-minute call',
  ways: {
    heading: 'Ways to book',
    items: [
      ['Free discovery call:', 'choose a time', 'https://calendar.app.google/cga581qW8TzRLvvG7'],
      ['Online appointments:', 'Book on helfy', 'https://app.helfylabs.com/clinic?teamToken=0624C2',
        'booked and held on helfy.'],
      ['Face to face in Newcastle:', 'Great North Healthcare', 'https://gnhealth.co.uk/',
        ', booked after your discovery call.', 'at '],
    ],
  },
  reach: { heading: 'Get in touch' },
  place: {
    heading: 'Where to find us',
    lines: [
      'Kaya Reset Clinic at Great North Healthcare',
      'Suite F6, Milburn House',
      '19 Dean Street',
      'Newcastle upon Tyne',
      'NE1 1PQ',
    ],
    mapButton: 'Show map (loads Google Maps)',
    mapLink:
      'https://www.google.com/maps/search/?api=1&query=Milburn+House%2C+19+Dean+Street%2C+Newcastle+upon+Tyne+NE1+1PQ',
    mapQuery: 'Milburn House, 19 Dean Street, Newcastle upon Tyne NE1 1PQ',
    mapTitle: 'Map showing Milburn House, 19 Dean Street, Newcastle upon Tyne',
    openInMaps: 'Open in Google Maps',
  },
  urgent:
    'For urgent concerns, please contact your GP, NHS 111, or 999.',
  urgentLead: 'This service does not provide emergency care.',
}
