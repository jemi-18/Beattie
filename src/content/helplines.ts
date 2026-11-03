// Helpline details shown in the app (Canada).
// Last checked: November 2026. Re-check these before every release.
// NOTE: NEDIC is not a crisis line, so always show the 988 crisis line with it.

export type Helpline = {
  name: string;
  description: string;
  hours: string;
  phoneDisplay: string;
  phoneDial: string;
  textNumber?: string; // number to open in Messages
  textLabel?: string; // button label, e.g. 'Text CONNECT to 686868'
  website?: string; // shown on the button, e.g. 'nedic.ca'
  url?: string; // full link opened in the browser
};

export const HELPLINES: Record<'edLine' | 'crisis' | 'kidsHelpPhone' | 'hopeForWellness', Helpline> = {
  edLine: {
    name: 'NEDIC eating disorder helpline',
    phoneDisplay: '1-866-633-4220',
    phoneDial: '18666334220',
    hours: 'Hours vary. See nedic.ca for current times and live chat.',
    description:
      'NEDIC (the National Eating Disorder Information Centre) runs Canada’s free national eating disorder helpline. Trained staff can listen, answer questions, and help you find support, for yourself or someone you care about.',
    website: 'nedic.ca',
    url: 'https://nedic.ca',
  },
  crisis: {
    name: '988 Suicide Crisis Helpline',
    phoneDisplay: '988',
    phoneDial: '988',
    textNumber: '988',
    textLabel: 'Text 988',
    hours: 'Call or text, 24/7',
    description:
      'If you’re in crisis or having thoughts of suicide, call or text 988 any time, day or night. If 988 doesn’t connect, call 1-833-456-4566. If you’re in immediate danger, call 911.',
    website: '988.ca',
    url: 'https://988.ca',
  },
  kidsHelpPhone: {
    name: 'Kids Help Phone',
    phoneDisplay: '1-800-668-6868',
    phoneDial: '18006686868',
    textNumber: '686868',
    textLabel: 'Text CONNECT to 686868',
    hours: 'Call or text, 24/7',
    description:
      'Free support for children, teens, and young adults across Canada, by phone or text, in English and French. Indigenous youth can text FIRST NATIONS, INUIT, or METIS to 686868 to ask for an Indigenous responder.',
    website: 'kidshelpphone.ca',
    url: 'https://kidshelpphone.ca',
  },
  hopeForWellness: {
    name: 'Hope for Wellness Helpline',
    phoneDisplay: '1-855-242-3310',
    phoneDial: '18552423310',
    hours: 'Phone and online chat, 24/7',
    description:
      'Counselling and crisis support for all Indigenous people across Canada. Available in English and French, and by phone in Cree, Ojibway, and Inuktitut on request.',
    website: 'hopeforwellness.ca',
    url: 'https://www.hopeforwellness.ca',
  },
};