# Sample article — for testing the blog

Paste the fields below into **/admin/edit.php** and press Publish. It is here so
you can prove the blog works end to end: that it appears at its address, looks
like the rest of the site, and reaches the sitemap.

**It makes no clinical claims on purpose.** It says what the articles will cover
and who writes them — nothing about symptoms, treatment or outcomes. That is
what makes it safe to publish before Dr Sarika has reviewed anything, and it is
why it reads as an introduction rather than as advice.

Keep it only if she is happy with it in her own voice. Otherwise delete it from
the admin once you have checked everything works.

---

## Title

```
Welcome to the Kaya Reset Clinic articles
```

## Summary

```
What these articles are for, who writes them, and what we will be covering: menopause and perimenopause, metabolic health in midlife, and living well for longer.
```

## The words

> Paste this into the editor. Use **Heading 2** for the three section headings.

Thank you for reading. This is where we will be writing about the things that
come up most often in consultations — the questions people arrive with, and the
ones they tell us they wish they had asked sooner.

### Who writes these

Everything here is written by Dr Sarika Gorantyal, a GP with training in
lifestyle medicine and longevity, and a certified health coach. Articles carry
her name because who wrote something matters, particularly where health is
concerned.

### What we will be covering

Three areas, matching the care offered at the clinic:

- Menopause and perimenopause — what changes, and what can be done about it
- Metabolic health in midlife — weight, energy and the things that sit underneath them
- Longevity and preventative health — staying well, for longer

### A note on what these are

These articles are general information. They are not medical advice for any one
person, and they are not a substitute for a consultation. Everybody's history,
symptoms and circumstances are different, which is the whole reason care is
given one person at a time. If something here applies to you, the right next
step is a conversation rather than a decision made on your own.

If you would like to talk something through, a discovery call is free and lasts
fifteen minutes.

## Page title (In Google)

```
Welcome to the Kaya Reset Clinic articles
```

## Description (In Google)

```
What the Kaya Reset Clinic articles cover — menopause, metabolic health and longevity — and who writes them.
```

## Main picture

Upload any photograph already used on the site, or skip it. If you add one,
describe it in **What the picture shows**, for example:

```
Dr Sarika Gorantyal, Lifestyle Medicine and Longevity Doctor
```

## Web address

Leave it blank — it will become `welcome-to-the-kaya-reset-clinic-articles`.
Shorten it to this if you prefer:

```
welcome
```

---

# After publishing, check these

| Check | Where |
|---|---|
| The article opens | `/articles/welcome` |
| It is listed | `/articles` |
| It reaches the sitemap | `/sitemap-posts.php` — the address should appear |
| It looks like the site | Same header, footer and type as every other page |
| Google sees the real article | View source: the words should be in the HTML, not loaded afterwards |

The last one is the point of the whole design. From a terminal:

```bash
curl -s https://kayaresetclinic.co.uk/articles/welcome | grep -o "<title>[^<]*"
```

That should print the article's own title, not the home page's.

---

# The real first articles — for Dr Sarika to write

The competitor analysis found the opening: **The Bespoke Clinic has 71 articles
but nothing on longevity or metabolic health.** Writing there means not
competing with three years of their work.

Each of these is shaped as a question somebody actually types into Google, which
is what both search engines and AI assistants reward.

### 1. "Why has my weight changed in midlife when nothing else has?"

The one most likely to be searched, and it leads naturally to the Midlife
Metabolic Health Assessment.

- What changes metabolically in midlife, in plain words
- Why eating less and moving more stops working the way it did
- What muscle has to do with it
- What is worth measuring, and why a number on a scale is not it
- When it is worth seeing a doctor about

### 2. "What is a longevity assessment, and who is it for?"

Nobody local is writing about this at all.

- What healthy ageing means in practice, beyond living longer
- What an advanced blood panel looks at
- What a DEXA scan shows that a scale cannot
- Who benefits — and who does not need one yet
- What you leave with

### 3. "Am I in perimenopause, menopause or postmenopause?"

The Bespoke Clinic has this one, so it is harder ground — but it is the question
asked most, and Dr Sarika has something they do not: she went through surgical
menopause at 44.

- The difference between the three, simply
- What the timings usually look like
- Why blood tests often do not settle it
- What to track before an appointment
- What a consultation covers

**A caution that still stands:** anything about HRT needs her clinical governance
sign-off against the CQC registration before it is published. It is the most
valuable subject her competitor covers, and the one to be slowest about.
