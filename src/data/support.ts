// Real help, outside the app. Checked November 2026 against each service's own website.
// Please re-check these before any public release: numbers and hours can change.

export interface SupportResource {
  id: string;
  name: string;
  detail: string;
  hours?: string;
  actions: { label: string; url: string; icon: string }[];
}

export const EMERGENCY_NUMBER = '911';

export const SUPPORT_RESOURCES: SupportResource[] = [
  {
    id: 'nedic',
    name: 'NEDIC helpline',
    detail:
      'National Eating Disorder Information Centre. Free, confidential support for anyone in Canada worried about eating, food or body image.',
    hours: 'Phone weekdays (ET), live chat every day. See nedic.ca for current hours.',
    actions: [
      { label: 'Call 1-866-633-4220', url: 'tel:18666334220', icon: 'call-outline' },
      { label: 'Chat on nedic.ca', url: 'https://nedic.ca/contact/', icon: 'chatbubble-ellipses-outline' },
    ],
  },
  {
    id: '988',
    name: '9-8-8 Suicide Crisis Helpline',
    detail: 'If you are thinking about suicide or worried about someone. Anywhere in Canada.',
    hours: '24/7, call or text',
    actions: [
      { label: 'Call 988', url: 'tel:988', icon: 'call-outline' },
      { label: 'Text 988', url: 'sms:988', icon: 'chatbox-outline' },
    ],
  },
];
