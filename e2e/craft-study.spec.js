import {test,expect} from '@playwright/test';
for(const viewport of [{width:1366,height:768},{width:1440,height:900},{width:390,height:844}]){
 test('工艺步骤与固定半瓶尺寸 '+viewport.width,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize(viewport);
  await page.goto('/dialogues.html#ceramics');await page.locator('[data-f="tab:3"]').click();
  await expect(page.locator('.craft-heading h2')).toHaveText('工艺解码');
  const geometry=()=>page.locator('.craft-vase').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}}));
  const initial=await geometry();
  for(const phase of ['form','decorate','fire']){
   await page.locator(`.craft-phase-labels [data-craft-act="phase:${phase}"]`).click();
   await expect(page.locator('.craft-process-spread')).toHaveAttribute('data-phase',phase);
   await expect(page.locator('.craft-process-intro,.craft-stage-analysis,.craft-decoration-reading,.craft-controls,.craft-actions,.craft-illustration-note,.craft-vessel-heading,.craft-vessel-foot')).toHaveCount(0);
   expect(await geometry()).toEqual(initial);
   await expect(page.locator('.craft-step-description')).toHaveCount(phase==='decorate'?3:4);
   await expect.poll(()=>page.locator('.craft-canvas img,.craft-canvas image').evaluateAll(els=>Promise.all(els.map(el=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(true);i.onerror=()=>resolve(false);i.src=el.getAttribute('src')||el.getAttribute('href')}))))).not.toContain(false);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width+1);
   if(viewport.width>1000){expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height+1);const box=await page.locator('.craft-study').boundingBox();expect(box.y+box.height).toBeLessThanOrEqual(viewport.height+1)}
  }
  await page.locator('.craft-vase-zone[data-craft-act="phase:decorate"]').focus();await page.keyboard.press('Enter');
  await page.locator('[data-craft-act="craft:inlay"]').click();await expect(page.locator('.craft-step-description').last()).toContainText('基本齐平');
  await page.locator('[data-f="tab:2"]').click();await page.locator('[data-f="tab:3"]').click();await expect(page.locator('[data-craft-act="craft:inlay"]')).toHaveAttribute('aria-pressed','true');
  expect(errors).toEqual([]);
 });
}
test('首页入口使用同一精简布局',async({page})=>{
 await page.goto('/#ceramics');await page.locator('[data-f="tab:3"]').click();
 await expect(page.locator('.craft-vase')).toHaveCount(2);await expect(page.locator('.craft-tool')).toHaveCount(4);
 await expect(page.locator('.craft-actions,.craft-controls,.craft-process-intro')).toHaveCount(0);
});
