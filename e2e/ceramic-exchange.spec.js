import {test,expect} from '@playwright/test';
for(const width of [1440,390])test('互鉴分层与实物对照 '+width,async({page},info)=>{
  test.setTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width,height:900});
  await page.goto('/dialogues.html#ceramics');
  const click=s=>page.locator(s).first().click();
  await click('[data-rv="vessel:1"]');
  for(const tab of [1,2]){
    if(tab===2)await click('[data-f="tab:2"]');
    await click('.ex-switch button:last-child');
    await expect(page.locator('.ex-strip button')).toHaveCount(tab===1?7:17);
    await page.mouse.move(0,0);
    await page.screenshot({path:info.outputPath('disc'+tab+'.jpg')});
    for(const id of tab===1?[50048,240,131791,132680]:[164,136,142,239]){
      await click('[data-piece="'+id+'"]');
      await click('[data-ex="phase:0"]');
      await expect(page.locator('.ex-pin').first()).toBeVisible();
      const first=await page.locator('.ex-pin').allTextContents();
      await click('[data-ex="phase:1"]');
      const second=await page.locator('.ex-pin').allTextContents();
      expect(second).not.toEqual(first);
      await click('[data-ex="phase:2"]');
      await expect(page.locator('.ex-pin')).toHaveCount(first.length+second.length);
      await page.locator('[data-pin="0"]').press('Enter');
      await expect(page.locator('.ex-right b')).toBeVisible();
      await click('[data-ex="layer:1"]');
      await expect(page.locator('.ex-right b')).toBeVisible();
      await click('[data-ex="pair"]');
      await expect(page.locator('.ex-items section')).toHaveCount(2);
      await click('[data-ex="spot:1"]');
      await expect(page.locator('.ex-items b')).toHaveCount(2);
      if(id===131791)await page.screenshot({path:info.outputPath('pair.jpg')});
      await page.keyboard.press('Escape');
    }
    for(const id of tab===1?[234,5491,220]:[150,56300,175,176,207,213,59463,59283,60277,153,158,190,228]){
      await click('[data-piece="'+id+'"]');
      await click('[data-ex="magnify"]');
      await expect(page.locator('.ex-macro img')).toBeVisible();
      await click('[data-ex="phase:0"]');
      await expect(page.locator('.ex-macro')).toHaveCount(0);
    }
    for(const item of await page.locator('.ex-strip button').all()){
      await item.click();
      await expect(page.locator('.ex-items h3')).toContainText(await item.getAttribute('data-photo'));
      await page.keyboard.press('Escape');
    }
    await click('.ex-strip button');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.ex-dialog')).toBeVisible();
    await page.mouse.click(2,2);
    await expect(page.locator('.ex-dialog')).not.toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);
    await click('.ex-switch button:first-child');
    await expect(page.locator('.rv-root>.rv-strip button')).toHaveCount(tab===1?49:737);
    expect(errors).toEqual([]);
  }
});
