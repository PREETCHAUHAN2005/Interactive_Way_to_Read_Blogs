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
  },{
    slug:'ds', title:"Do Things that Don't Scale", url:'https://paulgraham.com/ds.html', published:'July 2013',
    topic:'First users', audiences:['Builder','Founder'], stages:['Prototyping','Private beta'], difficulty:'Reaching users',
    activity:'Manual onboarding planner', minutes:10, version:1, reviewed:'Editorial review · 2026-12-07',
    why:'Decide how many people you can help in person this week and what you want to learn from that time.',
    situation:'You can reach your first few users, but helping each one competes with development time.',
    questions:['Where does a new user first get stuck?', 'Which setup step is worth watching yourself?', 'What other work would you postpone?'],
    tradeoff:'A short personal session may reveal a confusing step. The planner measures the time it takes; it cannot tell you whether someone will return.',
    scenario:{prompt:'Four people each need 25 minutes. How much of a three-hour window remains?',discussion:'The sessions use 100 of 180 minutes. That leaves 80 minutes before other commitments or breaks.'},
    fields:[{key:'users',label:'Initial users',required:true,numeric:true},{key:'minutes',label:'Minutes of help per user',required:true,numeric:true},
      {key:'hours',label:'Weekly project time (hours)',required:true,numeric:true},{key:'fixed',label:'Other fixed commitments (hours)',required:true,numeric:true},
      {key:'next',label:'What will you watch during onboarding?',group:'Next investigation',required:true}]
  },{
    slug:'makersschedule', title:"Maker's Schedule, Manager's Schedule", url:'https://paulgraham.com/makersschedule.html', published:'July 2009',
    topic:'Time and attention', audiences:['Student','Builder','Founder'], stages:['Prototyping','Private beta'], difficulty:'Protecting time',
    activity:'Work schedule comparison', minutes:12, version:1, reviewed:'Editorial review · 2026-12-07',
    why:'Place the same commitments in two versions of a day. See exactly where uninterrupted time remains.',
    situation:'Classes, check-ins and short meetings divide your available work window.',
    questions:['Which commitment can actually move?', 'Who else would have to agree?', 'Which time window could you protect this week?'],
    tradeoff:'A long gap is only usable if it suits your energy and collaborators. The comparison measures minutes between commitments.',
    scenario:{prompt:'Moving a check-in gives you a longer morning but costs a teammate their only free slot. Is the change worthwhile?',discussion:'Ask the teammate about their constraint and compare a third layout. A larger block on one calendar does not settle the decision.'},
    fields:[{key:'next',label:'Which change would you try?',required:true,group:'Next investigation'}]
  },{
    slug:'greatwork',title:'How to Do Great Work',url:'https://paulgraham.com/greatwork.html',published:'July 2023',
    topic:'Exploration',audiences:['Student','Builder'],stages:['Exploring','Prototyping'],difficulty:'Choosing a direction',
    activity:'Exploration journal',minutes:15,version:1,reviewed:'Editorial review · 2026-12-07',
    why:'Give an interest a small trial. Record the question you started with and the new question the trial raises.',
    situation:'Several fields appeal to you and you want a low-cost way to choose what to explore next.',
    questions:['What do you keep returning to on your own?', 'Which skill could a small attempt stretch?', 'What can you finish with your current tools?'],
    tradeoff:'A short trial shows what the work feels like at this scale. Equipment, mentorship and time can change that experience.',
    scenario:{prompt:'A student has one evening to explore image classifiers on a laptop. What would make a useful first trial?',discussion:'A FounderLab example is inspecting a handful of existing errors and writing one question about them. Define an end point you can reach in the time available.'},
    fields:[{key:'interest',label:'Interest you return to',required:true,group:'Exploration plan'},{key:'skill',label:'Skill you want to develop',required:true},
      {key:'question',label:'Question worth exploring',required:true},{key:'next',label:'Small project and stopping point',required:true},
      {key:'evidence',label:'Observations after trying it',group:'Journal',hint:'Return here after the trial.'}]
  },{
    slug:'before',title:'Before the Startup',url:'https://paulgraham.com/before.html',published:'October 2014',
    topic:'Student commitments',audiences:['Student','Founder'],stages:['Exploring'],difficulty:'Balancing commitments',
    activity:'Student commitment reflection',minutes:10,version:1,reviewed:'Editorial review · 2026-12-07',
    why:'Compare a bounded side project, more time to learn, and the obligations of starting a company during college.',
    situation:'A promising class project has you considering a substantial commitment.',
    questions:['What would you give up this term?', 'Who would rely on you if the project had paying users?', 'What could you learn while keeping your options open?'],
    tradeoff:'Company obligations can crowd out classes and open-ended learning. Continuing to study or running a limited side project are both reasonable outcomes.',
    scenario:{prompt:'Two classmates want to form a company before exams. What could they decide before making that commitment?',discussion:'Discuss weekly availability, who will help users during exams, and what each person wants to learn. A small trial or a deliberate pause can both fit those answers.'},
    fields:[{key:'learning',label:'Learning goals',group:'Commitments',required:true},{key:'commitments',label:'Existing commitments',required:true},
      {key:'scope',label:'A bounded side-project scope',required:true},{key:'cost',label:'What would starting a company now cost?',required:true},
      {key:'explore',label:'Reasons to keep exploring first'},{key:'next',label:'Your next decision and when to revisit it',required:true}]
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
