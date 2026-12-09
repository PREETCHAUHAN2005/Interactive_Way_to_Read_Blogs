import { expect, test } from 'vitest';
import { recommend } from '../lib/catalog';
import { attemptInput, experimentInput, observationInput, validateAnswers } from '../lib/validation';

test('problem discovery explains its match and supports partial drafts', () => {
  const result = recommend({ stage:'Exploring', difficulty:'Finding a problem' });
  expect(result.guide.slug).toBe('startupideas');
  expect(result.reasons.join(' ')).toContain('Finding a problem');
  const attempt = attemptInput.parse({slug:'startupideas',guide_version:1,revision:0,status:'draft',answers:{values:{assumption:'A question'}}});
  expect(validateAnswers(attempt,result.guide)).toBeNull();
  expect(validateAnswers({...attempt,status:'complete'},result.guide)).toContain('Specific audience');
});
test('an expectation cannot be saved as an observation', () => {
  const plan = { id:'39df6d8b-d98f-409e-a877-eb63d67bf340', source_slug:'startupideas',guide_version:1,hypothesis:'Maybe',action:'Observe',expected_signal:'A pause', due_date:null };
  expect(experimentInput.safeParse(plan).success).toBe(true);
  expect(observationInput.safeParse(plan).success).toBe(false);
});
