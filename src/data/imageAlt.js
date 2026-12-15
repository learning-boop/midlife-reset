// What each photograph shows, written for someone who cannot see it.
//
// Kept here, keyed by the picture's own address, rather than typed at each
// place a picture is used: several of these appear on more than one page, and a
// description that is right in one place and stale in another is worse than
// none. Img falls back to this whenever a call site passes no alt of its own.
//
// Two rules worth keeping when this list grows:
//
// A photograph that carries meaning gets a description. A photograph that is
// only there to look like something — a texture, a flourish, a stand-in —
// stays out of this list and keeps its empty alt, because a screen reader
// reading out "decorative image of a leaf" is noise, not access.
//
// And the description says what the picture shows, not what the section is
// called. The heading next to it is already read out; repeating it tells the
// listener nothing they did not just hear.
//
// Deliberately absent: /logo-mark.png. It sits beside the words "Kaya Reset
// Clinic" in the header and footer, so it is decorative and marked
// aria-hidden. Describing it as "Kaya Reset Clinic logo" would have a screen
// reader announce the clinic's name twice, every page, every visit.
export default {
  // the six pillars of lifestyle medicine, on the home page
  '/images/pillars/nutrition.jpg': 'Healthy whole foods rich in fibre and protein',
  '/images/pillars/activity.jpg': 'Strength training and regular movement for midlife health',
  '/images/pillars/sleep.jpg': 'Restful, good-quality sleep',
  '/images/pillars/wellbeing.jpg': 'A calm moment to manage everyday stress',
  '/images/pillars/connection.jpg': 'People spending time together',
  '/images/pillars/substances.jpg': 'Cutting down on alcohol and smoking',

  // the three service cards, and the same photographs again at the head of
  // each service page
  '/images/service-menopause.jpg': 'Menopause and perimenopause care for women in midlife',
  '/images/service-metabolic.jpg': 'Metabolic health support for women in midlife',
  '/images/service-longevity.jpg': 'Longevity and preventative health care for men and women',

  // The "how it works" band. In motion this is a muted, looping background
  // video, marked aria-hidden because it illustrates the section rather than
  // saying anything the text beside it does not. Under reduced motion — which
  // is also how the pages are prerendered — it renders as a still photograph
  // instead, and a picture that large arriving with nothing to say about it
  // tells a screen reader and an image search exactly nothing. So the still is
  // described and the video stays hidden; they differ because what they are
  // differs.
  '/video/hero-story.jpg': 'How care at Kaya Reset Clinic works, from discovery call to review',

  // further down each service page
  '/images/menopause-care.jpg': 'Ongoing menopause care, reviewed and adjusted over time',
  '/images/metabolic-plan.jpg': 'A personalised plan for metabolic health',
  '/images/longevity-strength.jpg': 'Building strength in midlife for healthy ageing',
}
