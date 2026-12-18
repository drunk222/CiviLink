import {test,expect} from '@playwright/test';

for(const width of [1440,390]){
 test('陶瓷形谱 · 跨专题与数据联动 '+width,async({page})=>{
  test.setTimeout(90000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width,height:900});
  await page.goto('/dialogues.html#ceramics');
  const click=cmd=>page.locator('[data-f="'+cmd+'"]').first().click();
  async function check(name){
   await page.waitForLoadState('networkidle');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);
   await page.screenshot({path:test.info().outputPath(name+'.png')});
   expect(errors).toEqual([]);
  }
  await expect(page.locator('.era-fan g[role]')).toHaveCount(6);
  await check('fan');
  await expect(page.locator('.sizes circle')).toHaveCount(217);
  await page.locator('.guide-open').click();
  await expect(page.locator('.cf-guide')).toBeVisible();
  await page.keyboard.press('Escape');
  await click('explore');await click('explore');
  await click('group:1');
  await click('group:3');
  await expect(page.locator('.era-fan [aria-pressed=true]')).toHaveCount(2);
  await click('tab:0');
  await click('max');
  await expect(page.locator('.fs-pair')).toBeVisible();
  await click('tab:2');
  await expect(page.locator('.mw-photo')).toContainText('28501');
  await check('wheel');
  await click('theme:0,28501');
  await expect(page.locator('.mw-photo')).toContainText('28501');
  await page.locator('.mw-rel [data-f="shared:1"]').click();
  await expect(page.locator('.mw-pages')).toContainText('1 / 35');
  await click('kind:1');
  await expect(page.locator('.mw-pages')).toContainText('1 / 13');
  await click('view:1');
  await click('workshop:8');
  await expect(page.locator('.workshops')).toContainText('奥格斯堡');
  await check('workshop');
  await click('view:0');await click('view:2');await click('story:1');await click('casepair');
  await expect(page.locator('.fs-pair')).toBeVisible();
  await click('tab:3');
  await page.locator('[data-sea="match:near"]').click();
  await expect(page.locator('[data-sea^="neighbor:"]')).toHaveCount(5);
  await check('scroll');
  await page.locator('[data-sea="layout"]').click();
  await page.locator('.sea-round').click({position:{x:130,y:80}});
  await check('sea');
  await page.locator('[data-sea="layout"]').click();
  await page.locator('[data-sea="omit"]').click();
  await page.locator('[data-sea="list"]').click();
  await expect(page.locator('.sea-list button')).toHaveCount(1);
  expect(errors).toEqual([]);
 });
}
