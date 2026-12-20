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
   expect(errors).toEqual([]);
  }
  await expect(page.locator('.era-fan g[role]')).toHaveCount(6);
  await expect(page.locator('.era-fan')).toContainText('宋以前');
  await expect(page.locator('.era-fan')).toContainText('民国及以后');
  await expect(page.locator('.fan-area')).toHaveCount(1);
  await expect(page.locator('.fan-envelope')).toHaveCount(1);
  await expect(page.locator('.single-observation')).toBeVisible();
  await expect(page.locator('.fs-pair')).toHaveCount(0);
  await expect(page.locator('.fan-caption,.forms-side')).toHaveCount(0);
  await expect(page.locator('.fs-ranks')).toHaveCount(0);
  await expect(page.locator('.observed-vessel .vessel-dimensions')).toHaveCount(1);
  const fanBox=await page.locator('.era-fan').boundingBox();
  expect(fanBox.y+fanBox.height).toBeLessThanOrEqual(900);
  await check('fan');
  await click('statistics');
  await expect(page.locator('.form-extra')).toBeVisible();
  await expect(page.locator('.sizes circle')).toHaveCount(217);
  await click('size:瓶');
  await expect(page.locator('.form-extra')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.guide-open').click();
  await expect(page.locator('.cf-guide')).toBeVisible();
  await page.keyboard.press('Escape');
  await click('explore');
  await expect(page.locator('.form-extra .fs-map circle')).toHaveCount(52);
  await click('clear');
  await page.keyboard.press('Escape');
  await click('group:1');
  expect(await page.locator('.fan-period[data-f="group:1"]').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('none');
  await expect(page.locator('.inspector-heading h3')).toHaveText('宋');
  await expect(page.locator('.observed-vessel figcaption')).toContainText('宋');
  await click('part:2');
  await expect(page.locator('.reading-summary')).toContainText('颈长');
  await expect(page.locator('.era-fan [aria-pressed=true]')).toHaveCount(1);
  await click('group:3');
  await expect(page.locator('.era-fan [aria-pressed=true]')).toHaveCount(2);
  await expect(page.locator('.fs-pair')).toBeVisible();
  await expect(page.locator('.inspector-heading h3')).toHaveText('宋 · 明');
  await expect(page.locator('.pair-object>small').first()).toContainText('宋');
  await expect(page.locator('.pair-object>small').last()).toContainText('明');
  await click('part:4');
  await expect(page.locator('.pair-measurement')).toContainText('自口沿向下');
  await click('part:1');
  await expect(page.locator('.pair-measurement strong').first()).toContainText('倍');
  await expect(page.locator('.fs-pot .dimension-line')).toHaveCount(4);
  await click('part:2');
  await expect(page.locator('.pair-measurement')).toContainText('颈长占器高');
  await expect(page.locator('.inspector-heading h3')).toHaveText('宋 · 明');
  await click('sample-side:b');
  await page.locator('.sample-ribbon button').last().click();
  const rightId=await page.locator('select[name=b]').inputValue();
  await click('part:5');
  await expect(page.locator('select[name=b]')).toHaveValue(rightId);
  await check('reading-comparison');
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
  await expect(page.locator('.craft-tool')).toHaveCount(4);
  await page.locator('[data-craft-act="craft:inlay"]').first().click();
  await expect(page.locator('.craft-step')).toHaveCount(3);
  await check('craft');
  await page.locator('[data-craft-act="gallery"]').click();
  await expect(page.locator('.craft-object')).toHaveCount(4);
  await page.locator('[data-craft-act="close"]').click();
  await page.locator('.craft-tool[data-craft-act="craft:paint"]').click();
  await expect(page.locator('.craft-leaf')).toHaveCount(4);
  expect(errors).toEqual([]);
 });
}

test('器形千年在笔记本屏幕内完成观察与对读',async({page})=>{
 for(const viewport of [{width:1366,height:768},{width:1440,height:900},{width:1920,height:1080}]){
  await page.setViewportSize(viewport);
  await page.goto('/dialogues.html#ceramics');
  await expect(page.locator('.single-observation')).toBeVisible();
  const bounds=async()=>page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bottom:document.querySelector('.form-samples').getBoundingClientRect().bottom,fan:document.querySelector('.era-fan').getBoundingClientRect().bottom}));
  for(const mode of ['single','pair']){
   if(mode==='pair'){
    await page.locator('.fan-period[data-f="group:1"]').click();
    await page.locator('.fan-period[data-f="group:3"]').click();
    await expect(page.locator('.fs-pair')).toBeVisible();
   }
   const box=await bounds();
   expect(box.width).toBeLessThanOrEqual(viewport.width+1);
   expect(box.height).toBeLessThanOrEqual(viewport.height+1);
   expect(box.bottom).toBeLessThanOrEqual(viewport.height);
   expect(box.fan).toBeLessThan(box.bottom);
  }
 }
});
