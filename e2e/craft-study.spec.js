import {test,expect} from '@playwright/test';

for(const viewport of [{width:1366,height:768},{width:1440,height:900},{width:390,height:844}]){
 test('工艺解码 · 联动与屏幕适配 '+viewport.width,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize(viewport);await page.goto('/dialogues.html#ceramics');
  await page.locator('[data-f="tab:3"]').click();
  await expect(page.locator('.craft-heading h2')).toContainText('工艺解码');
  await expect(page.locator('.sea')).toHaveCount(0);
  await expect(page.locator('.craft-tool')).toHaveCount(4);
  await expect(page.locator('.craft-cell')).toHaveCount(16);
  await expect(page.locator('.craft-collection-heading h3')).toContainText('404');
  await expect.poll(()=>page.locator('.craft-tool image').evaluateAll(els=>Promise.all(els.map(el=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(true);i.onerror=()=>resolve(false);i.src=el.getAttribute('href')}))))).toEqual([true,true,true,true]);
  if(viewport.width>1000){
   const bounds=await page.evaluate(()=>({height:document.documentElement.scrollHeight,bottom:document.querySelector('.craft-collection').getBoundingClientRect().bottom}));
   expect(bounds.height).toBeLessThanOrEqual(viewport.height+1);expect(bounds.bottom).toBeLessThanOrEqual(viewport.height);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width+1);
  await page.locator('[data-craft-act="craft:inlay"]').first().click();
  await expect(page.locator('.craft-object')).toHaveCount(4);
  await expect(page.locator('.craft-tool[aria-pressed=true]')).toHaveAttribute('data-craft-act','craft:inlay');
  await expect(page.locator('.craft-link.is-dim')).not.toHaveCount(0);
  await page.locator('.craft-object').first().click();
  await expect(page.locator('.craft-detail')).toBeVisible();
  await expect(page.locator('.craft-detail blockquote')).toContainText(/inlaid|inlay/);
  await page.getByRole('button',{name:'关闭藏品依据',exact:true}).click();
  await page.locator('[data-craft-act="pair:paint,incise"]').click();
  await expect(page.locator('.craft-object')).toHaveCount(6);
  await expect(page.locator('.craft-reading')).toContainText('彩绘 ＋ 刻划');
  await page.locator('[data-craft-act="reset"]').click();
  const node=page.locator('[data-craft-act="effect:gesture"]');
  await node.focus();await page.keyboard.press('Enter');
  await expect(node).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.craft-collection-heading h3')).toContainText('346');
  await page.getByRole('spinbutton',{name:'工艺筛选起年'}).fill('1700');
  await page.getByRole('spinbutton',{name:'工艺筛选止年'}).fill('1800');
  await page.locator('[data-craft-act="apply-years"]').click();
  await expect(page.locator('.craft-time-label')).toContainText('1700—1800');
  await page.locator('[data-craft-act="time-reset"]').click();
  await expect(page.locator('.craft-time-label')).toHaveText('拖动框选年代');
  await page.locator('[data-craft-act="learn:paint"]').first().click();
  await expect(page.locator('.craft-detail')).toContainText('怎么做');
  await expect(page.locator('.craft-detail img')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('[data-f="tab:2"]').click();await page.locator('[data-f="tab:3"]').click();
  await expect(page.locator('.craft-study')).toHaveCount(1);
  expect(errors).toEqual([]);
 });
}

test('年代拖拽框选与空交集能够恢复',async({page})=>{
 await page.goto('/#ceramics');await page.locator('[data-f="tab:3"]').click();
 const svg=page.locator('.craft-timeline'),b=await svg.boundingBox();
 await page.mouse.move(b.x+b.width*.58,b.y+b.height*.4);await page.mouse.down();
 await page.mouse.move(b.x+b.width*.8,b.y+b.height*.4,{steps:6});await page.mouse.up();
 await expect(page.locator('.craft-time-label')).not.toHaveText('拖动框选年代');
 await page.locator('[data-craft-act="pair:paint,inlay"]').click();
 await expect(page.locator('.craft-empty')).toBeVisible();
 await page.locator('[data-craft-act="reset"]').click();
 await expect(page.locator('.craft-collection-heading h3')).toContainText('404');
});
