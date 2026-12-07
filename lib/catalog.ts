export type Field = { key: string; label: string; hint?: string; group?: string; required?: boolean; numeric?: boolean };
export type Guide = {
  slug: string; title: string; url: string; published: string; topic: string; audiences: string[];
  stages: string[]; difficulty: string; activity: string; minutes: number; version: number;
  reviewed: string; why: string; situation: string; questions: string[]; tradeoff: string;
  scenario: { prompt: string; discussion: string }; fields: Field[];
};
export const stages = ['Exploring', 'Prototyping', 'Private beta'] as const;
export const difficulties = ['Finding a problem', 'Reaching users', 'Protecting time', 'Choosing a direction', 'Balancing commitments'] as const;
export const guides: Guide[] = [
  {
    slug: 'startupideas', title: 'How to Get Startup Ideas', url: 'https://paulgraham.com/startupideas.html', published: 'November 2012',
    topic: 'Problem discovery', audiences: ['Student', 'Builder'], stages: ['Exploring', 'Prototyping'], difficulty: 'Finding a problem',
    activity: 'Evidence worksheet', minutes: 15, version: 1, reviewed: 'Editorial review · 2026-12-07',
    why: 'Start with a moment you can describe. Use this worksheet to separate the trouble someone actually encountered from the explanation you are still testing.',
    situation: 'You have a project idea and can reach someone who does the task today.',
    questions: ['When did the difficulty last occur?', 'What did the person do next?', 'What would change your mind about the problem?'],
    tradeoff: 'A vivid incident can guide your next interview. One incident tells you little about frequency across an audience.',
    scenario: { prompt: 'A classmate likes your revision app idea. What could you ask them to show you?', discussion: 'Ask them to walk through their last revision session, including any materials they assembled. A compliment and an observed workaround answer different questions.' },
    fields: [
      { key: 'audience', label: 'Specific audience', group: 'Situation', required: true },
      { key: 'situation', label: 'When does the problem occur?', required: true },
      { key: 'workaround', label: 'Current workaround', hint: 'What does someone do today?' },
      { key: 'frequency', label: 'Frequency', hint: 'Leave blank if unknown.' }, { key: 'impact', label: 'Impact', hint: 'Leave blank if unknown.' },
      { key: 'evidence', label: 'What have you observed?', group: 'Observations', hint: 'Record an event you witnessed or a direct account. Leave blank if you have no observations.' },
      { key: 'assumption', label: 'Assumption to test', group: 'Assumptions', required: true },
      { key: 'access', label: 'Who can you reach?', group: 'Open questions' },
      { key: 'question', label: 'Neutral interview question', hint: 'Try asking someone to describe the last time this happened.' },
      { key: 'next', label: 'Next investigation', required: true }
    ]
  }
];
export function guideBySlug(slug: string) { return guides.find(g => g.slug === slug); }

export function recommend(project: { difficulty: string; stage: string }) {
  const ranked = guides.map(guide => {
    const reasons: string[] = [];
    let score = 0;
    if (guide.difficulty === project.difficulty) { score += 4; reasons.push('You selected “' + project.difficulty + '”.'); }
    if (guide.stages.includes(project.stage)) { score += 2; reasons.push('This activity fits the ' + project.stage.toLowerCase() + ' stage.'); }
    return { guide, score, reasons };
  });
  return ranked.sort((a, b) => b.score - a.score || a.guide.minutes - b.guide.minutes || a.guide.slug.localeCompare(b.guide.slug))[0];
}
