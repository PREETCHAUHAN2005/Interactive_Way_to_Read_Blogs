import { test, expect } from '@playwright/test';
import { signIn } from './auth';
import { guides } from '../../lib/catalog';
import { randomUUID } from 'node:crypto';
test('four companion exercises persist their inputs, timezone and versioned progress',async({page})=>{
  const origin=process.env.BETTER_AUTH_URL!;
  await signIn(page.request, process.env.FOUNDERLAB_ENROLL_EMAIL!, process.env.FOUNDERLAB_ENROLL_PASSWORD!);
  const id=randomUUID(),name='Companion exercises '+id.slice(0,8);
  expect((await page.request.post('/api/projects',{headers:{Origin:origin},data:{id,name,audience:'Students',problem:'Finding lab notes',goal:'',constraints:'',difficulty:'Protecting time',stage:'Prototyping'}})).ok()).toBe(true);
  await page.goto('/workspace/'+id);
  await expect(page.getByLabel('Choose an exercise')).toHaveValue('makersschedule');
  await page.getByLabel('IANA timezone').fill('Asia/Kolkata');
  const current=page.getByRole('group',{name:'Current day'}),proposed=page.getByRole('group',{name:'Proposed day'});
  await current.getByRole('button',{name:'Add commitment'}).click();
  await current.getByRole('textbox',{name:'Commitment 1',exact:true}).fill('Office hours');
  await current.getByLabel('Starts',{exact:true}).fill('12:00');await current.getByLabel('Ends',{exact:true}).fill('13:00');
  await page.getByRole('button',{name:'Copy current day'}).click();
  await proposed.getByLabel('Starts',{exact:true}).fill('09:00');await proposed.getByLabel('Ends',{exact:true}).fill('10:00');
  await page.getByLabel('Which change would you try?').fill('Ask whether the earlier slot works.');
  await page.getByRole('button',{name:'Complete worksheet'}).click();
  await expect(page.getByText('Saved · complete',{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('IANA timezone')).toHaveValue('Asia/Kolkata');
  await expect(proposed.getByText('420 min',{exact:true})).toBeVisible();
  for(const slug of ['ds','greatwork','before']){
    const guide=guides.find(g=>g.slug===slug)!;
    await page.getByLabel('Choose an exercise').selectOption(slug);
    for(const field of guide.fields.filter(f=>f.required))await page.getByLabel(field.label,{exact:true}).fill(field.numeric?'2':'A small, bounded trial.');
    await page.getByRole('button',{name:'Complete worksheet'}).click();
    await expect(page.getByText('Saved · complete',{exact:true})).toBeVisible();
  }
  await page.getByText('Project brief',{exact:true}).click();
  await page.getByRole('button',{name:'Edit brief',exact:true}).click();
  await page.getByLabel('Current difficulty',{exact:true}).selectOption('Choosing a direction');
  await page.getByRole('button',{name:'Save project brief'}).click();
  await expect(page.getByRole('heading',{name:'How to Do Great Work',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Progress',exact:true}).click();
  await expect(page.getByRole('link').filter({hasText:name})).toContainText('4 complete');
});
