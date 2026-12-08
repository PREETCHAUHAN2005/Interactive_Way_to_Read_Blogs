import { test, expect } from '@playwright/test';
import { guides } from '../../lib/catalog';

test('discovery, keyboard controls, source links and mobile layout',async({page},info)=>{
  await page.goto('/');
  await expect(page.getByRole('link',{name:'Work on my project'})).toBeVisible();
  await page.screenshot({path:info.outputPath('home-desktop.png')});
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await page.screenshot({path:info.outputPath('home-mobile.png')});
  await page.getByRole('link',{name:'Explore the essays',exact:true}).click();
  await expect(page.getByText('5 of 5 guides')).toBeVisible();
  await page.getByLabel('Search the collection').fill('onboarding');
  await expect(page.getByText('1 of 5 guides')).toBeVisible();
  await page.getByRole('button',{name:'Clear filters'}).click();
  await page.getByText('Filter guides',{exact:true}).click();
  await page.getByLabel('Audience',{exact:true}).selectOption('Student');
  await page.getByLabel('Available exercise time').selectOption('10');
  await expect(page.getByText('1 of 5 guides')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Before the Startup'})).toBeVisible();
  await page.getByLabel('Search the collection').fill('no matching guide');
  await expect(page.getByText('0 of 5 guides')).toBeVisible();
  for(const guide of guides){
    await page.goto('/explore/'+guide.slug);
    await expect(page.getByRole('link',{name:'Read original essay'})).toHaveAttribute('href',guide.url);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  }
  await page.goto('/explore/ds');
  await expect(page.getByText('80',{exact:true})).toBeVisible();
  await page.getByLabel('Initial users').fill('8');
  await expect(page.getByText('minutes over budget')).toBeVisible();
  await page.goto('/settings');
  await page.getByRole('button',{name:'Use light theme'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
