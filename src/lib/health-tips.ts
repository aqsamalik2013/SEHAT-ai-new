const tips = [
  {
    title: 'Hydration matters',
    body: 'Aim for 6-8 glasses of water daily. Keep a bottle nearby and sip throughout the day to support energy, focus, and digestion.',
  },
  {
    title: 'Micro-movements count',
    body: 'Break up long sitting periods with 2-minute walks or stretches every hour. Small movements improve circulation and reduce stiffness.',
  },
  {
    title: 'Protein at breakfast',
    body: 'Include a protein source in the morning—eggs, yogurt, beans, or nuts—to stabilize energy and help manage cravings.',
  },
  {
    title: 'Sleep-winddown',
    body: 'Create a 20-minute winddown: dim lights, avoid screens, and do light stretching or breathing to signal your body it’s bedtime.',
  },
  {
    title: 'Label check',
    body: 'When taking medicines, read labels for dosage, timing, and food interactions. If unsure, ask a pharmacist or doctor.',
  },
];

export function getHealthTipOfDay() {
  const index = new Date().getDate() % tips.length;
  return tips[index];
}

