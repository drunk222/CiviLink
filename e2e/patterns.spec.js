import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{page._patternErrors=[];page.on('pageerror',e=>page._patternErrors.push(e.message));await page.goto('/dialogues.html#patterns');await expect(page.locator('.pattern-disc .pattern-plate')).toBeVisible();});
test.afterEach(async({page})=>expect(page._patternErrors).toEqual([]));

test('ring interaction remains while utility labels, links, counters and filters are removed',async({page})=>{
  await expect(page.locator('.patterns-experience a,.patterns-experience select,.pattern-detail-actions,.pattern-evidence,.pattern-lock-state,.workbench-count,[data-shared-filter]')).toHaveCount(0);
  const box=await page.locator('[data-pattern-disc]').boundingBox();await page.mouse.move(box.x+box.width*.94,box.y+box.height*.5);await expect(page.locator('[data-pattern-detail] h2')).toContainText('海浪');
  await page.mouse.click(box.x+box.width*.94,box.y+box.height*.5);await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await expect(page.locator('[data-pattern-detail] h2')).toContainText('海浪');
  await page.keyboard.press('Escape');await expect(page.locator('[data-pattern-detail] h2')).toContainText('葡萄');
  await page.locator('[data-ring="2"]').focus();await page.keyboard.press('Enter');await expect(page.locator('[data-ring="2"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('.pattern-case-switcher [data-pattern-case="met-453324"]').click();await page.locator('[data-pattern-part="1"]').click();await expect(page.locator('[data-pattern-detail] h2')).toContainText('莲瓣');
});

test('river reveals the shared wave motif and the locally reworked lotus',async({page})=>{
  const river=page.locator('.pattern-river');await river.locator('[data-lineage-motif="lotus"]').hover();await expect(river.locator('[data-lineage-path="lotus"]')).toHaveClass(/is-selected/);
  await river.locator('[data-lineage-motif="lotus"]').click();await expect(page.locator('[data-pattern-story]')).toContainText('莲瓣');await expect(page.locator('[data-pattern-story] figure')).toHaveCount(1);
  await river.locator('[data-lineage-motif="waves"]').focus();await page.keyboard.press('Enter');await expect(page.locator('[data-pattern-story] figure')).toHaveCount(2);
  await expect(page.locator('[data-pattern-story]')).toContainText('葡萄纹青花盘');await expect(page.locator('[data-pattern-story]')).toContainText('花卉纹多彩盘');
  await expect(river.locator('.river-connection')).toHaveCount(7);
});

test('MENU opens on hover without stealing focus, stays open across the panel and closes on leaving',async({page})=>{
  const menu=page.locator('[data-site-menu]');await page.locator('[data-pattern-part="0"]').focus();await menu.hover();await expect(menu).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('[data-pattern-part="0"]')).toBeFocused();await page.locator('#site-menu [data-page="atlas"]').hover();await expect(menu).toHaveAttribute('aria-expanded','true');
  await page.mouse.move(30,30);await expect(menu).toHaveAttribute('aria-expanded','false');
  await menu.hover();await page.locator('#site-menu [data-page="atlas"]').click();await expect(page.locator('.atlas-canvas')).toHaveAttribute('data-total-tiles','4312');
  await menu.hover();await expect(menu).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(menu).toHaveAttribute('aria-expanded','false');
});

test('phone uses a vertical river with readable labels and no horizontal overflow',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.pattern-river-mobile')).toBeVisible();await expect(page.locator('.pattern-river')).toBeHidden();
  await page.locator('.pattern-river-mobile [data-lineage-motif="garden"]').click();await expect(page.locator('[data-pattern-story]')).toContainText('郁金香');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
  const label=page.locator('.pattern-river-mobile .river-motif text').first();const sizes=await label.evaluate(el=>({box:el.getBoundingClientRect().height}));expect(sizes.box).toBeGreaterThan(13);
});
