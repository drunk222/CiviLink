import {test,expect} from '@playwright/test';

for(const viewport of [{width:1366,height:768},{width:1440,height:900},{width:390,height:844}]){
 test('环形工艺图谱 · 交互与屏幕适配 '+viewport.width,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize(viewport);await page.goto('/dialogues.html#ceramics');await page.locator('[data-f="tab:3"]').click();
  await expect(page.locator('.craft-heading h2')).toHaveText('工艺解码');
  await expect(page.locator('.craft-tool')).toHaveCount(4);await expect(page.locator('.craft-leaf')).toHaveCount(4);
  await expect(page.locator('.craft-cell,.craft-timeline,.sea')).toHaveCount(0);
  await expect(page.locator('.craft-proof')).toHaveCount(3);
  await expect.poll(()=>page.locator('.craft-graph image').evaluateAll(els=>Promise.all(els.map(el=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(true);i.onerror=()=>resolve(false);i.src=el.getAttribute('href')}))))).toEqual(Array(12).fill(true));
  const fit=async()=>{
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width+1);
   if(viewport.width>1000){
    const bounds=await page.evaluate(()=>({height:document.documentElement.scrollHeight,bottom:document.querySelector('.craft-study').getBoundingClientRect().bottom}));
    expect(bounds.height).toBeLessThanOrEqual(viewport.height+1);expect(bounds.bottom).toBeLessThanOrEqual(viewport.height+1);
    expect((await page.locator('.craft-central-figure image').boundingBox()).width).toBeLessThanOrEqual(270);
   }
  };
  await fit();await page.locator('.craft-tool[data-craft-act="craft:inlay"]').click();
  await expect(page.locator('.craft-step')).toHaveCount(3);await fit();
  await page.locator('[data-craft-act="step:0"]').click();await expect(page.locator('.craft-section-detail .craft-section')).toHaveAttribute('data-progress','0');
  await page.locator('[data-craft-act="step:1"]').focus();await page.keyboard.press('Enter');await expect(page.locator('.craft-stage-live')).toHaveText('填入异色泥');
  await page.getByRole('slider',{name:'制作进度'}).fill('100');await expect(page.locator('.craft-section-detail .craft-section')).toHaveAttribute('data-progress','1');
  await expect(page.locator('.craft-section-fill')).toHaveAttribute('data-flush','true');
  await page.locator('[data-craft-act="step:2"]').click();await expect(page.locator('.craft-surface-study')).toHaveAttribute('data-kind','fill');
  await page.locator('.craft-proof').first().click();await expect(page.locator('.craft-detail blockquote')).toContainText(/inlaid|inlay/);await page.locator('[data-craft-act="close"]').click();
  await page.locator('[data-craft-act="gallery"]').click();await expect(page.locator('.craft-object')).toHaveCount(4);
  await page.locator('.craft-object').first().click();await expect(page.locator('.craft-detail blockquote')).toContainText(/inlaid|inlay/);
  await page.locator('[data-craft-act="close"]').click();
  await page.locator('[data-craft-act="learn:inlay"]').click();await expect(page.locator('.craft-detail')).toContainText('适合什么');await page.keyboard.press('Escape');
  await page.locator('[data-f="tab:2"]').click();await page.locator('[data-f="tab:3"]').click();
  await expect(page.locator('.craft-surface-study')).toHaveAttribute('data-kind','fill');
  await page.locator('.craft-tool[data-craft-act="craft:paint"]').click();await expect(page.locator('.craft-leaf')).toHaveCount(4);
  expect(errors).toEqual([]);
 });
}

test('重演过程结束、暂停和切页清理',async({page})=>{
 await page.goto('/#ceramics');await page.locator('[data-f="tab:3"]').click();
 await page.locator('.craft-tool[data-craft-act="craft:incise"]').click();await page.locator('[data-craft-act="play"]').click();
 await expect(page.locator('[data-craft-act="play"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.craft-stage-live')).toHaveText('留下凹槽',{timeout:6500});
 await expect(page.locator('[data-craft-act="play"]')).toHaveAttribute('aria-pressed','false',{timeout:6500});
 await page.locator('[data-craft-act="play"]').click();await page.locator('[data-f="tab:1"]').click();
 await page.locator('[data-f="tab:3"]').click();await expect(page.locator('[data-craft-act="play"]')).toHaveAttribute('aria-pressed','false');
});
