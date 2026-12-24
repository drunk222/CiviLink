import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page._appErrors=errors;
});
test.afterEach(async({page})=>{expect(page._appErrors).toEqual([]);});
const count=page=>page.locator('.workbench-count strong');

test('geography selects a real relation and carries the records across workbenches and atlas',async({page})=>{
  await page.goto('/dialogues.html#encounters');await expect(count(page)).toHaveText('4,312');
  await expect(page.locator('[data-worldmap] .geo-land')).toHaveAttribute('d',/.{10000,}/);
  await page.locator('.relation-ranking [data-relation="design|jp|cn"]').click();await expect(count(page)).toHaveText('21');
  await page.evaluate(()=>{location.hash='patterns';});await expect(page.locator('body')).toHaveClass(/patterns-page/);await expect(page.locator('.pattern-river')).toBeVisible();expect(new URL(page.url()).searchParams.get('relation')).toBe('design|jp|cn');
  await page.getByRole('button',{name:'Open menu',exact:true}).click();await page.getByRole('link',{name:'陶瓷远行',exact:true}).click();await expect(page.locator('.cv')).toBeVisible();
  await page.getByRole('button',{name:'Open menu',exact:true}).click();await page.getByRole('link',{name:'地理交汇',exact:true}).click();await expect(count(page)).toHaveText('21');
  await page.getByRole('button',{name:'在图卷中展开',exact:true}).click();await expect(page.locator('.atlas-canvas')).toHaveAttribute('data-total-tiles','21');
  await expect(page.locator('[data-atlas-status]')).toContainText('全库 4,312');
});

test('pattern page focuses on motif connections and removes the former filters and links',async({page})=>{
  await page.goto('/dialogues.html#patterns');await expect(page.locator('.pattern-river')).toBeVisible();
  await expect(page.locator('#site-menu [aria-current="page"]')).toHaveCount(0);
  await expect(page.locator('.patterns-experience a,.patterns-experience select,[data-shared-filter]')).toHaveCount(0);
  await page.locator('.pattern-river [data-lineage-motif="lotus"]').click();await expect(page.locator('[data-pattern-story]')).toContainText('莲瓣');
});

test('voyage overview, route, form and embedded 纹样共生 are selectable and linked',async({page})=>{
  await page.goto('/dialogues.html#journeys');
  await expect(page.locator('.ov-node')).toHaveCount(9);await expect(page.locator('.ov-ribbon-item')).toHaveCount(9);
  await expect(page.locator('.site-footer')).toHaveCount(1);await expect(page.locator('.cv-footer')).toHaveCount(0);
  await expect(page.locator('#cv-method')).toHaveCount(0);
  await expect(page.locator('[data-cv-go="method"]')).toHaveCount(0);
  await expect(page.locator('.ov-case')).toContainText('一船长沙窑，驶向季风海路');
  await page.locator('.ov-node[data-ov-case="kendi"]').click();
  await expect(page.locator('.ov-case')).toContainText('肯迪：器形保留，用途改写');
  await expect(page.locator('.ov-node[data-ov-case="kendi"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('.cv-tab[data-cv-go="route"]').click();
  await expect(page.locator('.cv-tab[data-cv-go="route"]')).toHaveAttribute('aria-current','location');
  await expect(page.locator('#cv-route')).toBeInViewport();
  await page.locator('[data-route-pick="delft"]').click();
  await expect(page.locator('[data-route-panel]')).toContainText('一盘两段');
  await expect(page.locator('[data-route-overlay]')).toContainText('代尔夫特');
  await page.locator('.cv-tab[data-cv-go="form"]').click();
  await page.locator('[data-form-case="barber"]').click();
  await expect(page.locator('[data-form-stage]')).toContainText('器形从欧洲来，画面仍是中国');
  await page.locator('.form-hotspot[data-hotspot="0"]').click();
  await expect(page.locator('.form-step[data-form-step="0"]')).toHaveClass(/is-on/);
  await page.locator('.cv-tab[data-cv-go="overview"]').click();
  await page.locator('.ov-node[data-ov-case="grape"]').click();
  await page.locator('.ov-case [data-case-go]').click();
  await expect(page.locator('.cv-tab[data-cv-go="motif"]')).toHaveAttribute('aria-current','location');
  await expect(page.locator('#cv-motif')).toBeInViewport();
  await expect(page.locator('.pattern-case-switcher button[aria-pressed="true"]')).toHaveText('葡萄与海浪');
  await expect(page.locator('.pattern-river [data-lineage-motif="waves"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('.pattern-river [data-lineage-motif="lotus"]').click();
  await expect(page.locator('[data-pattern-story]')).toContainText('莲瓣');
  await page.locator('.cv-tab[data-cv-go="overview"]').click();
  await expect(page.locator('#cv-overview')).toBeInViewport();
  await page.locator('.ov-case [data-object]').click();
  const drawer=page.locator('.object-drawer');await expect(drawer).toBeVisible();
  const close=page.getByRole('button',{name:'关闭文物详情'});await expect(close).toBeVisible();
  expect(await close.evaluate(el=>{
    const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return hit===el||el.contains(hit);
  })).toBe(true);
  await close.click();await expect(drawer).toBeHidden();
  await page.locator('.cv-head [data-cv-guide]').click();
  await expect(page.locator('#cv-guide')).toBeVisible();
  await page.locator('#cv-guide .cv-guide-close').click();
  await expect(page.locator('#cv-guide')).toBeHidden();
  await page.locator('[data-site-menu]').click();
  await expect(page.locator('#site-menu nav a')).toHaveCount(5);
  await expect(page.locator('#site-menu [data-page="patterns"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
});

test('picture wall keeps navigation, zooms, pans and opens the selected record',async({page})=>{
  await page.goto('/dialogues.html#atlas');const canvas=page.locator('.atlas-canvas');await expect(canvas).toHaveAttribute('data-total-tiles','4312');
  await expect(page.getByRole('button',{name:'Open menu',exact:true})).toBeVisible();await expect(page.locator('.site-footer')).toBeHidden();
  await expect(page.locator('.page-heading,.shared-filters,.atlas-toolbar,.atlas-minimap,.atlas-groups')).toHaveCount(0);
  await canvas.press('Enter');await expect(canvas).toHaveAttribute('data-focused-id',/cv-/);await canvas.press('Enter');
  await expect(page.locator('.object-drawer')).toBeVisible();await page.getByRole('tab',{name:'全部原始字段'}).click();await expect(page.locator('.object-fields')).toContainText('Metadata_EN');
  await page.getByRole('button',{name:'关闭文物详情'}).click();await page.getByRole('button',{name:'重置视角',exact:true}).click();
  await page.getByRole('button',{name:'放大图卷',exact:true}).click();await page.getByRole('button',{name:'放大图卷',exact:true}).click();await expect(page.locator('[data-atlas-percent]')).toHaveText('156%');
  const before=await canvas.getAttribute('data-camera-x');
  const box=await canvas.boundingBox();await page.mouse.move(box.x+box.width*.4,box.y+box.height*.4);await page.mouse.down();await page.mouse.move(box.x+box.width*.4+100,box.y+box.height*.4+40,{steps:10});await page.mouse.up();await expect(page.locator('.object-drawer')).toBeHidden();
  await expect(canvas).not.toHaveAttribute('data-camera-x',before);
  await canvas.dblclick();await expect(page.locator('.object-drawer')).toBeHidden();
  await expect(page.locator('[data-atlas-percent]')).toHaveText('250%');await page.getByRole('button',{name:'重置视角',exact:true}).click();
  await expect(page.locator('[data-atlas-percent]')).toHaveText('100%');
});

test('atlas retains category switching without the removed filters',async({page})=>{
  await page.goto('/#atlas');const canvas=page.locator('.atlas-canvas');await expect(canvas).toHaveAttribute('data-total-tiles','4312');
  await expect(page.locator('.atlas-browse select,.atlas-browse input,.atlas-browse form,.atlas-browse-foot')).toHaveCount(0);
  await page.getByRole('button',{name:'按博物馆',exact:true}).click();await expect(canvas).toHaveAttribute('data-group-count','8');
  await page.getByRole('button',{name:'全部图片',exact:true}).click();await expect(canvas).toHaveAttribute('data-group-count','0');
  await page.getByRole('button',{name:'按年份',exact:true}).click();await expect(canvas).toHaveAttribute('data-category','year');
  await expect(canvas).toHaveAttribute('data-total-tiles','4312');
});

test('archive islands morph continuously and the bottom Guide reuses the live image canvas',async({page})=>{
  await page.goto('/#atlas');const canvas=page.locator('.atlas-canvas');
  await expect(canvas).toHaveAttribute('data-sprite-sheets','5');await expect(canvas).toHaveAttribute('data-total-tiles','4312');
  await page.getByRole('button',{name:'按博物馆',exact:true}).click();await expect(canvas).toHaveAttribute('data-animating','true');
  await page.getByRole('button',{name:'按年份',exact:true}).click();await expect(canvas).toHaveAttribute('data-category','year');
  await expect(canvas).toHaveAttribute('data-animating','false');
  await page.locator('[data-atlas-guide]').click();const guide=page.locator('.atlas-guide-story');
  await expect(guide).toBeVisible();await expect(canvas).toBeVisible();await expect(page.locator('.atlas-browse-host')).toBeHidden();
  await guide.locator('[data-guide-next]').click();await expect(canvas).toHaveAttribute('data-category','pair');
  await expect(canvas).toHaveAttribute('data-total-tiles','2');await expect(canvas).toHaveAttribute('data-group-count','0');
  const comparison=page.locator('.atlas-guide-comparison');await expect(comparison).toBeVisible();
  await expect(comparison.locator('article')).toHaveCount(2);await expect(comparison).toContainText('青釉莲花尊');await expect(comparison).toContainText('1127-1200');
  await guide.locator('[data-guide-next]').click();await expect(canvas).toHaveAttribute('data-total-tiles','1');
  await expect(comparison).toBeHidden();
  await guide.locator('[data-guide-next]').click();await expect(canvas).toHaveAttribute('data-category','museum');await expect(canvas).toHaveAttribute('data-total-tiles','4312');
  await guide.locator('[data-guide-start]').click();await expect(guide).toBeHidden();await expect(canvas).toHaveAttribute('data-category','year');
});

test('reduced-motion archive changes categories immediately',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#atlas');const canvas=page.locator('.atlas-canvas');
  await expect(canvas).toHaveAttribute('data-total-tiles','4312');await page.getByRole('button',{name:'按博物馆',exact:true}).click();
  await expect(canvas).toHaveAttribute('data-category','museum');await expect(canvas).toHaveAttribute('data-animating','false');
});

test('motif comparison follows the documented sea-wave relationship',async({page})=>{
  await page.goto('/dialogues.html#patterns');await expect(page.locator('.pattern-river')).toBeVisible();
  await page.locator('.pattern-river [data-lineage-motif="waves"]').click();
  await expect(page.locator('[data-pattern-story] figure')).toHaveCount(2);
  await expect(page.locator('[data-pattern-story]')).toContainText('葡萄纹青花盘');
  await expect(page.locator('[data-pattern-story]')).toContainText('花卉纹多彩盘');
});

test('all workbenches fit a mobile viewport and retain full record access',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  for(const route of ['home','encounters','ceramics','patterns','journeys','atlas']){
    await page.goto(`/dialogues.html#${route}`);await expect(page.locator('main h1').first()).toBeVisible();
    if(route==='atlas')await expect(page.locator('.atlas-canvas')).toHaveAttribute('data-total-tiles','4312');
    const sizes=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));expect(sizes.width).toBeLessThanOrEqual(sizes.viewport+2);
  }
});

test('desktop workbench visual checkpoints',async({page})=>{
  for(const route of ['home','encounters','ceramics','patterns','journeys','atlas']){
    await page.goto(`/dialogues.html#${route}`);await expect(page.locator('main h1').first()).toBeVisible();
    if(route==='atlas')await expect(page.locator('.atlas-canvas')).toHaveAttribute('data-total-tiles','4312');
    if(route==='journeys')await expect(page.locator('.ov-node')).toHaveCount(9);
    await page.screenshot({path:test.info().outputPath(`preview-${route}.png`),fullPage:true});
  }
});
