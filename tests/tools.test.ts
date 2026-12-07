import { expect,test } from 'vitest';
import { capacity,freeBlocks } from '../lib/calculations';
import { guides,recommend } from '../lib/catalog';
import { attemptInput,scheduleInput,validateAnswers } from '../lib/validation';
test.each(guides)('the selected difficulty explains the recommendation for $slug',g=>{
  const result=recommend({stage:g.stages[0],difficulty:g.difficulty});
  expect(result.guide.slug).toBe(g.slug);expect(result.reasons.join(' ')).toContain(g.difficulty);
});
test('arithmetic includes overbooking, zero capacity and invalid quantities',()=>{
  const numbers={users:'4',minutes:'25',hours:'3',fixed:'0'};
  expect(capacity(numbers)).toEqual({work:100,remaining:80});
  expect(capacity({...numbers,fixed:'2'})).toEqual({work:100,remaining:-40});
  expect(capacity({users:'0',minutes:'0',hours:'0',fixed:'0'})).toEqual({work:0,remaining:0});
  for(const value of ['','-1','1.1','NaN','1e6','10001']) expect(capacity({...numbers,users:value})).toBeNull();
  expect(capacity({...numbers,hours:'168.01'})).toBeNull();
  expect(capacity({...numbers,hours:'0.25',fixed:'0'})).toEqual({work:100,remaining:-85});
});
test('overlapping commitments are counted once; moving them can increase the longest block',()=>{
  const slot=(start:string,end:string)=>({label:'Meeting',start,end});
  expect(freeBlocks('09:00','12:00',[slot('10:00','10:30'),slot('10:15','11:00')])).toMatchObject({longest:60,total:120});
  expect(freeBlocks('09:00','12:00',[slot('09:00','09:30'),slot('09:15','10:00')])).toMatchObject({longest:120,total:120});
  expect(freeBlocks('09:00','12:00',[])).toMatchObject({longest:180,total:180});
  expect(freeBlocks('09:00','12:00',[slot('09:00','12:00')])).toMatchObject({longest:0,total:0});
  expect(freeBlocks('09:00','12:00',[slot('08:00','10:00')])).toBeNull();
  expect(scheduleInput.safeParse({timezone:'No/SuchZone',from:'09:00',to:'12:00',before:[],after:[]}).success).toBe(false);
});
test('invalid numeric fields cannot be persisted by bypassing the calculator UI',()=>{
  const guide=guides.find(g=>g.slug==='ds')!;
  const a=attemptInput.parse({slug:guide.slug,guide_version:1,revision:0,status:'draft',answers:{values:{users:'-1'}}});
  expect(validateAnswers(a,guide)).toContain('Initial users');
});
