// Content for the Treatment detail pages (Canada).
// RULES: no numbers for weight, calories, BMI, or food amounts, and never describe HOW to do a harmful behavior.
// Services and coverage change. Re-check the Canada pages before every release.

import type { KnowledgePage } from './knowledge';

export const TREATMENT_PAGES: Record<string, KnowledgePage> = {
  'first-step': {
    title: 'Taking the First Step',
    summary:
      'Reaching out can feel scary. You don’t need to be sure it’s an eating disorder, or feel “sick enough,” to ask for help.',
    blocks: [
      {
        heading: 'Where to start',
        paragraphs: [
          'In Canada, a family doctor or nurse practitioner is usually the first stop. They can check your physical health and refer you to eating disorder programs, many of which need a referral.',
          'If you don’t have a family doctor, a walk-in clinic, a campus health centre, or NEDIC’s helpline can help you figure out next steps.',
        ],
      },
      {
        heading: 'Getting ready for an appointment',
        bullets: [
          'Write down what you’ve been noticing and how long it’s been going on',
          'Bring someone you trust if that would help you feel steadier',
          'You don’t need the perfect words. “I think I might have an eating disorder” is enough',
          'Ask what happens next, and who to contact if things get worse while you wait',
        ],
      },
      {
        heading: 'If you don’t feel taken seriously',
        paragraphs: [
          'Eating disorders can affect people of any size, and they don’t always show up in routine tests. If you feel brushed off, it’s okay to ask for a second opinion or a referral to an eating disorder specialist.',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)'],
  },

  'care-team': {
    title: 'Your Care Team',
    summary:
      'Eating disorders affect both body and mind, so recovery usually involves a few different kinds of support.',
    blocks: [
      {
        heading: 'Who might be on your team',
        bullets: [
          'Family doctor or nurse practitioner: checks your physical health and coordinates referrals',
          'Therapist (such as a psychologist, social worker, or psychotherapist): helps with the thoughts and feelings behind the eating disorder',
          'Registered dietitian: helps rebuild regular eating and a calmer relationship with food',
          'Psychiatrist: can diagnose, and prescribe medication for things like anxiety or depression if it would help',
          'Family and friends: everyday support that makes treatment easier to keep going with',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'Look for providers with experience in eating disorders. Not every therapist or dietitian has this training, so it’s okay to ask.',
          'NEDIC’s provider directory only lists providers who take a non-dieting, weight-inclusive approach.',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)'],
  },

  'levels-of-care': {
    title: 'Levels of Care',
    summary:
      'Treatment comes in different intensities. The right level depends on your physical health, your symptoms, and how much support you need.',
    blocks: [
      {
        heading: 'From least to most support',
        bullets: [
          'Outpatient: regular appointments while you keep up with school, work, and home life. Often available online.',
          'Intensive outpatient: several sessions a week, often with group therapy and meal support.',
          'Day treatment (also called partial hospitalization): most of the day at a program, then home at night.',
          'Residential: living at a treatment centre for round-the-clock support, for people who are medically stable.',
          'Inpatient (hospital): 24-hour medical care when the body needs to be stabilized.',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'People often move between levels as their needs change, stepping up for more support or stepping down as they get stronger. Needing more support isn’t a failure.',
        ],
      },
      {
        heading: 'In Canada',
        paragraphs: [
          'Most publicly funded programs are based in hospitals, and not every level of care is available in every province. NEDIC can help you find what exists near you.',
        ],
      },
    ],
    sources: ['UC San Diego Eating Disorders Center', 'BC Medical Journal'],
  },

  cbt: {
    title: 'CBT',
    fullName: 'Cognitive Behavioural Therapy',
    summary:
      'A structured, well-studied therapy that helps you notice and change the patterns that keep an eating disorder going.',
    blocks: [
      {
        heading: 'How it works',
        paragraphs: [
          'CBT looks at the connection between thoughts, feelings, and behaviours. With a therapist, you work on things like regular eating, coping with urges, and challenging harsh beliefs about your body.',
          'A version called CBT-E (“enhanced”) was designed specifically for eating disorders.',
        ],
      },
      {
        heading: 'Who it can help',
        bullets: [
          'It’s one of the main treatments for bulimia and binge eating disorder',
          'It’s also used for anorexia and OSFED, and in an adapted form for ARFID',
        ],
      },
      {
        heading: 'What to expect',
        bullets: [
          'Regular sessions with a therapist, in person or online',
          'Practice between sessions, like noticing patterns or trying something new',
          'A plan for handling setbacks, which are a normal part of recovery',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)', 'Merck Manual'],
  },

  fbt: {
    title: 'Family-Based Treatment',
    fullName: 'Also called FBT or the Maudsley approach',
    summary:
      'A treatment for young people where parents or caregivers take an active role in helping their child recover.',
    blocks: [
      {
        heading: 'How it works',
        paragraphs: [
          'In FBT, the family is seen as a key part of recovery, not the cause of the eating disorder. A therapist coaches parents to support eating at home at first, then gradually hands control back to the young person as they get well.',
        ],
      },
      {
        heading: 'Who it’s for',
        bullets: [
          'It’s one of the most studied treatments for teens with anorexia',
          'Family-based approaches are also used for bulimia and ARFID in young people',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'FBT can be hard on families. Caregivers deserve support too, through the care team, support groups, or NEDIC’s helpline.',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)', 'Merck Manual'],
  },

  'finding-care-canada': {
    title: 'Finding Care in Canada',
    summary: 'Eating disorder care in Canada can be hard to navigate. These steps can help.',
    blocks: [
      {
        heading: 'Ways to find care',
        bullets: [
          'Ask your family doctor or nurse practitioner about a referral to an eating disorder program in your province',
          'Search NEDIC’s free directory of providers across Canada at nedic.ca',
          'Call or chat with NEDIC for help finding options near you',
          'Check whether your school, campus, or workplace offers counselling',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'Many public programs need a doctor’s referral, and wait lists can be long. Getting on a list early, even while you look at other options, can help.',
        ],
      },
      {
        heading: 'Living somewhere rural or remote?',
        paragraphs: [
          'Many programs and providers now offer virtual care, which can help if there’s nothing close by.',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)', 'BC Medical Journal'],
  },

  'costs-coverage': {
    title: 'Costs and Coverage',
    summary: 'What you pay depends on the kind of care and where you live.',
    blocks: [
      {
        heading: 'Usually covered',
        paragraphs: [
          'Visits to your family doctor and hospital-based eating disorder programs are covered by provincial or territorial health insurance.',
        ],
      },
      {
        heading: 'Often not covered',
        paragraphs: [
          'Private therapists and dietitians usually charge a fee. Workplace or school health benefits may cover some of the cost, so check your plan. Some providers offer a sliding scale based on what you can afford.',
        ],
      },
      {
        heading: 'Free options',
        bullets: [
          'NEDIC’s helpline and live chat',
          'Community support groups (NEDIC’s directory lists some)',
          'School, campus, and community counselling services',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'Coverage is different in each province and territory. NEDIC can help you understand what’s available where you live.',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)'],
  },

  'while-you-wait': {
    title: 'While You Wait',
    summary: 'Waiting for treatment is hard. You deserve support in the meantime.',
    blocks: [
      {
        heading: 'Things that can help',
        bullets: [
          'Keep seeing your family doctor so they can check on your physical health',
          'Ask your doctor which changes mean you should get help sooner',
          'Connect with NEDIC for support and information',
          'Look into free support groups or counselling',
          'Lean on people you trust, and tell them how they can help',
          'Add things that help you cope to “Your Resources” in Beattie',
        ],
      },
      {
        heading: 'Get help right away if',
        paragraphs: [
          'You feel faint, have chest pain, or feel very unwell, or you’re having thoughts of suicide. Call 911 or go to the nearest emergency department, or call or text 988.',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)', 'BC Medical Journal'],
  },
};