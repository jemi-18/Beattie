// Content for the Knowledge detail pages.
// RULES: no numbers for weight, calories, BMI, food amounts, or how often behaviors happen,
// and never describe HOW to do a harmful behavior.
// Have someone with clinical knowledge review this content before release.

export type KnowledgeBlock = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type KnowledgePage = {
  title: string;
  fullName?: string;
  summary: string;
  blocks: KnowledgeBlock[];
  sources: string[];
};

export const KNOWLEDGE_PAGES: Record<string, KnowledgePage> = {
  // ---------- Learn the Basics ----------

  anorexia: {
    title: 'Anorexia Nervosa',
    summary:
      'An eating disorder where someone severely limits how much they eat, often alongside an intense fear of gaining weight.',
    blocks: [
      {
        heading: 'What it is',
        paragraphs: [
          'Anorexia nervosa is a serious mental illness, not a choice or a phase. People with anorexia restrict food in ways that put their health at risk, and they may see their body very differently from how others see it.',
          'Some people mainly restrict. Others also go through episodes of binge eating or purging.',
        ],
      },
      {
        heading: 'Signs to notice',
        bullets: [
          'Eating very little, or cutting out whole groups of foods',
          'A strong fear of gaining weight, even when health is suffering',
          'Judging self-worth mostly by body shape or weight',
          'Rigid rules or rituals around food, or avoiding eating with others',
          'Often feeling cold, tired, dizzy, or weak',
          'Missed periods, for people who menstruate',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'Anorexia can affect anyone, of any age, gender, or background. It can seriously affect the heart, bones, and other parts of the body, which is why medical care is an important part of recovery.',
        ],
      },
      {
        heading: 'Recovery and support',
        paragraphs: [
          'Treatment usually involves a team: a doctor to look after physical health, a therapist, and a dietitian.',
          'For teens, family-based treatment, where parents help support eating at home, is one of the most studied approaches.',
          'Recovery takes time, and setbacks are a normal part of it. People do recover.',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)'],
  },

  bulimia: {
    title: 'Bulimia Nervosa',
    summary:
      'Repeated episodes of binge eating, followed by behaviors meant to make up for the eating.',
    blocks: [
      {
        heading: 'What it is',
        paragraphs: [
          'Bulimia nervosa involves cycles of eating a large amount of food while feeling out of control, then trying to undo it, for example through purging, fasting, or exercising excessively.',
          'These cycles are often kept secret and come with a lot of shame. People with bulimia can be any body size, so it often goes unnoticed.',
        ],
      },
      {
        heading: 'Signs to notice',
        bullets: [
          'Feeling unable to stop eating during a binge',
          'Behaviors meant to undo eating, like purging, fasting, or over-exercising',
          'Self-worth closely tied to body shape or weight',
          'A sore throat, swollen cheeks or jaw, or damage to the teeth',
          'Stomach problems such as acid reflux',
          'Feeling guilty, ashamed, or anxious about eating',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'Purging can upset the body’s balance of electrolytes, which can affect the heart. If you are purging, it’s important to tell a doctor, even if you feel okay.',
        ],
      },
      {
        heading: 'Recovery and support',
        paragraphs: [
          'Cognitive behavioral therapy (CBT) is one of the most effective treatments for bulimia. A doctor may also suggest medication as part of treatment.',
          'Recovery is possible, and many people find the shame gets lighter once they start talking about it.',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)'],
  },

  'binge-eating': {
    title: 'Binge Eating Disorder',
    summary:
      'Repeated episodes of eating a large amount of food while feeling out of control, without regular behaviors to make up for it.',
    blocks: [
      {
        heading: 'What it is',
        paragraphs: [
          'Binge eating disorder is one of the most common eating disorders. It isn’t about willpower. Binges are often linked to stress, difficult emotions, or long stretches of not eating enough.',
          'Unlike bulimia, binges aren’t regularly followed by purging, fasting, or over-exercising.',
        ],
      },
      {
        heading: 'Signs to notice',
        bullets: [
          'Eating much faster than usual during a binge',
          'Eating until uncomfortably full, or when not hungry',
          'Eating alone or in secret because of embarrassment',
          'Feeling guilty, ashamed, or low afterward',
          'Feeling distressed about the binge eating',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'People of any body size can have binge eating disorder. Dieting to “fix” it often makes the cycle stronger, so treatment usually focuses on regular, steady eating instead.',
        ],
      },
      {
        heading: 'Recovery and support',
        paragraphs: [
          'Cognitive behavioral therapy (CBT) is a well-studied treatment, and a doctor may also suggest medication. A dietitian can help rebuild a calmer relationship with food.',
          'With support, binges can become less frequent and less frightening. Recovery is possible.',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)'],
  },

  arfid: {
    title: 'ARFID',
    fullName: 'Avoidant/Restrictive Food Intake Disorder',
    summary: 'Avoiding or limiting food for reasons that aren’t about weight or body image.',
    blocks: [
      {
        heading: 'What it is',
        paragraphs: [
          'ARFID is more than picky eating. Someone with ARFID eats so little, or so few kinds of food, that it affects their health, growth, or daily life.',
          'Unlike anorexia, ARFID isn’t driven by a fear of gaining weight or concerns about body shape.',
        ],
      },
      {
        heading: 'Common reasons behind it',
        bullets: [
          'Strong sensitivity to the taste, texture, smell, or look of food',
          'Fear of choking, vomiting, or feeling sick, often after a bad experience',
          'Little interest in eating, or a low appetite',
        ],
      },
      {
        heading: 'Signs to notice',
        bullets: [
          'Eating only a small range of “safe” foods',
          'Avoiding meals with others, like school lunches, work events, or family dinners',
          'Weight loss, or a child not growing as expected',
          'Feeling anxious around new or unfamiliar foods',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'ARFID often starts in childhood but can begin at any age and affect people of any body size. It often shows up alongside anxiety, autism, or ADHD.',
        ],
      },
      {
        heading: 'Recovery and support',
        paragraphs: [
          'Cognitive behavioral therapy and family-based approaches can help. Treatment often includes gently trying new foods at a pace that feels manageable.',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)', 'Merck Manual'],
  },

  osfed: {
    title: 'OSFED',
    fullName: 'Other Specified Feeding or Eating Disorder',
    summary:
      'A serious eating disorder that doesn’t match the exact criteria for anorexia, bulimia, or binge eating disorder.',
    blocks: [
      {
        heading: 'What it is',
        paragraphs: [
          'OSFED is the diagnosis given when someone’s eating disorder causes real distress or harm but doesn’t fit one of the other categories exactly. It used to be called EDNOS.',
          'OSFED is not a “milder” eating disorder. It can be just as serious as any other.',
        ],
      },
      {
        heading: 'Some examples',
        bullets: [
          'Atypical anorexia: the signs of anorexia, while the person’s weight is in or above the typical range',
          'Bulimia or binge eating that happens less often, or hasn’t lasted as long',
          'Purging disorder: purging without binge eating',
          'Night eating syndrome: repeatedly eating after waking at night, or eating a lot late in the evening',
        ],
      },
      {
        heading: 'Good to know',
        paragraphs: [
          'Because OSFED can look different from the “textbook” picture, people often feel they aren’t “sick enough” to ask for help. Everyone who is struggling deserves support.',
        ],
      },
      {
        heading: 'Recovery and support',
        paragraphs: [
          'OSFED is treated much like other eating disorders, with therapy, nutrition support, and medical care as needed. Recovery is possible.',
        ],
      },
    ],
    sources: ['International Association of Eating Disorders Professionals (IAEDP)', 'Mount Sinai'],
  },

  // ---------- Recommended Reading ----------

  'book-life-without-ed': {
    title: 'Life Without Ed',
    fullName: 'By Jenni Schaefer with Thom Rutledge',
    summary:
      'A hopeful, personal book about recovery, written by someone who lived through an eating disorder, together with her therapist.',
    blocks: [
      {
        heading: 'About the book',
        paragraphs: [
          'Jenni Schaefer shares her own recovery story. The book’s central idea is to think of the eating disorder as a separate voice, nicknamed “Ed,” so you can start to notice it, question it, and stop following it.',
          'It mixes personal stories with short, practical ideas developed with her therapist, Thom Rutledge.',
        ],
      },
      {
        heading: 'Who it may help',
        bullets: [
          'People in recovery who want to hear from someone who has been there',
          'Anyone who feels their eating disorder thoughts are hard to tell apart from their own',
          'Family and friends who want to understand what recovery can feel like from the inside',
        ],
      },
      {
        heading: 'Reading safely',
        paragraphs: [
          'Personal stories can sometimes bring up difficult feelings. It’s okay to skip sections or take breaks, and it can help to talk about what you read with someone on your care team.',
        ],
      },
    ],
    sources: ['Publisher and author information'],
  },

  'book-overcoming-binge-eating': {
    title: 'Overcoming Binge Eating',
    fullName: 'By Christopher G. Fairburn',
    summary:
      'A self-help guide to binge eating, written by a psychiatrist who helped develop cognitive behavioural therapy (CBT) for eating disorders.',
    blocks: [
      {
        heading: 'About the book',
        paragraphs: [
          'The first part explains what binge eating is and why it keeps happening. The second part is a step-by-step self-help program based on CBT.',
          'This kind of self-help program has been studied in research, and some care teams use the book as part of guided self-help.',
        ],
      },
      {
        heading: 'Who it may help',
        bullets: [
          'People who binge eat, including people with bulimia or binge eating disorder',
          'People on a wait list who want something structured to start with',
          'Anyone who wants to understand how CBT for eating disorders works',
        ],
      },
      {
        heading: 'Reading safely',
        paragraphs: [
          'Self-help works best with support. If you try the program, let your doctor or therapist know, and reach out for more help if things feel harder rather than easier.',
        ],
      },
    ],
    sources: ['Publisher and author information'],
  },

  'book-help-your-teenager': {
    title: 'Help Your Teenager Beat an Eating Disorder',
    fullName: 'By James Lock & Daniel Le Grange',
    summary:
      'A guide for parents and caregivers, written by two of the experts behind family-based treatment (FBT).',
    blocks: [
      {
        heading: 'About the book',
        paragraphs: [
          'The authors explain eating disorders in young people and how families can help, based on the ideas behind family-based treatment.',
          'It focuses on practical support at home, working with a care team, and not blaming yourself or your child.',
        ],
      },
      {
        heading: 'Who it may help',
        bullets: [
          'Parents and caregivers of a teen with an eating disorder',
          'Families starting family-based treatment who want to understand it better',
          'Anyone supporting a young person while they wait for care',
        ],
      },
      {
        heading: 'Reading safely',
        paragraphs: [
          'Supporting a child through an eating disorder is hard. Caregivers deserve support too, so consider reaching out to NEDIC or a caregiver support group.',
        ],
      },
    ],
    sources: ['Publisher and author information'],
  },

  // ---------- Going Further ----------

  'myths-facts': {
    title: 'Myths and Facts',
    summary:
      'Myths about eating disorders can make it harder to ask for help. Here are some common ones.',
    blocks: [
      {
        heading: 'Myth: You can tell by looking at someone',
        paragraphs: [
          'Fact: People of any size, shape, or weight can have an eating disorder. Many people who are struggling look “healthy” to others.',
        ],
      },
      {
        heading: 'Myth: Eating disorders are a choice',
        paragraphs: [
          'Fact: They’re serious illnesses, shaped by a mix of genes, biology, and life experiences. Nobody chooses to have one.',
        ],
      },
      {
        heading: 'Myth: Only young women get eating disorders',
        paragraphs: [
          'Fact: Eating disorders affect people of all genders, ages, cultures, and backgrounds.',
        ],
      },
      {
        heading: 'Myth: Families cause eating disorders',
        paragraphs: [
          'Fact: Families aren’t to blame. In fact, they can be one of the biggest sources of support in recovery.',
        ],
      },
      {
        heading: 'Myth: If you’re eating, it can’t be an eating disorder',
        paragraphs: [
          'Fact: Eating disorders aren’t only about eating too little. They can involve binge eating, purging, a very limited range of foods, or constant distressing thoughts about food and body.',
        ],
      },
      {
        heading: 'Myth: People don’t really recover',
        paragraphs: [
          'Fact: Recovery is possible. Getting support early can make a big difference, and it’s never too late to reach out.',
        ],
      },
    ],
    sources: ['National Institute of Mental Health (NIMH)', 'National Eating Disorder Information Centre (NEDIC)'],
  },

  'what-recovery-looks-like': {
    title: 'What Recovery Can Look Like',
    summary:
      'Recovery isn’t a straight line, and it looks different for everyone. Progress often shows up in small, everyday ways.',
    blocks: [
      {
        heading: 'Signs of progress',
        bullets: [
          'Food takes up less space in your thoughts',
          'You have more energy and find it easier to focus',
          'Eating with other people feels a little less scary',
          'You speak to yourself more kindly',
          'You make plans that aren’t about food or your body',
          'You get back to people and activities you enjoy',
        ],
      },
      {
        heading: 'About setbacks',
        paragraphs: [
          'Slips and hard days are a normal part of recovery. A setback doesn’t erase your progress or mean you’re starting over.',
          'If you notice old patterns coming back, tell someone on your care team. Catching it early makes it easier to get back on track.',
        ],
      },
      {
        heading: 'Small things that help',
        bullets: [
          'Keeping regular appointments with your care team',
          'Having people you can text or call on hard days',
          'Adding coping ideas to “Your Resources” in Beattie',
          'Noticing and celebrating small wins',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)'],
  },

  'family-friends': {
    title: 'For Family and Friends',
    summary:
      'Supporting someone with an eating disorder can be hard. Your care and patience really do matter.',
    blocks: [
      {
        heading: 'If you’re worried about someone',
        bullets: [
          'Pick a calm, private time to talk',
          'Share what you’ve noticed and how you feel, using “I” statements like “I’ve been worried about you”',
          'Focus on how they’re doing, not on food, weight, or how they look',
          'They may deny it or get upset. That’s common, so stay patient and keep the door open',
          'Gently encourage them to talk to a doctor or contact NEDIC',
        ],
      },
      {
        heading: 'Things that can help',
        bullets: [
          'Learn about eating disorders so you know what they’re facing',
          'Avoid comments about weight, bodies, or “good” and “bad” foods, including your own',
          'Keep including them in everyday life, not just conversations about recovery',
          'Remember you don’t have to be their therapist. Your job is to support, not to fix',
        ],
      },
      {
        heading: 'Take care of yourself too',
        paragraphs: [
          'Supporting someone you love is tiring. NEDIC’s helpline supports family and friends as well, and caregiver support groups and your own counselling can help.',
        ],
      },
      {
        heading: 'If it’s an emergency',
        paragraphs: [
          'If they seem very physically unwell, or they talk about suicide, call 911 or go to the nearest emergency department. You can also call or text 988.',
        ],
      },
    ],
    sources: ['National Eating Disorder Information Centre (NEDIC)', 'National Institute of Mental Health (NIMH)'],
  },
};