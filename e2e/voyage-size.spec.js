import {test,expect} from '@playwright/test';
for(const [width,height] of [[1366,768],[390,844],[1920,1080],[1100,760]]){
  test('远行布局 '+width,async({page},info)=>{
    await page.setViewportSize({width,height});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/dialogues.html#journeys');
    await page.locator('.pattern-disc').waitFor();
    await page.waitForLoadState('networkidle');
    for(const key of ['overview','route','form','motif']){
      await page.locator('.cv-tab[data-cv-go="'+key+'"]').click();
      await expect(page.locator('.cv-tab[data-cv-go="'+key+'"]')).toHaveAttribute('aria-current','location');
      if(key==='form'){
        const drawing=await page.locator('.form-diagram-large svg').boundingBox();
        const board=await page.locator('.form-board').boundingBox();
        expect(drawing.y+drawing.height).toBeLessThanOrEqual(board.y+board.height);
      }
      await page.screenshot({path:info.outputPath(key+'.jpg')});
      if(key==='route'){
        for(const id of ['delft','barber','verplanck','grape']){
          await page.locator('[data-route-pick="'+id+'"]').click();
          await expect(page.locator('.route-link.is-active[data-route-case="'+id+'"]')).toHaveCount(1);
          if(id==='verplanck'){
            await expect(page.locator('[data-map-scale]')).toHaveAttribute('aria-pressed','true');
            await page.locator('[data-map-scale]').click();
            await expect(page.locator('[data-route-overlay]')).toContainText('纽约');
          }
          if(width===1366)await page.screenshot({path:info.outputPath(id+'.jpg')});
        }
      }
    }
    await expect(page.locator('.pattern-part-controls')).toBeInViewport({ratio:1});
    await expect(page.locator('.pattern-case-switcher')).toBeInViewport({ratio:1});
    expect((await page.locator('.pattern-disc').boundingBox()).width).toBeLessThanOrEqual(480);
    await page.locator('.pattern-case-switcher button').last().click();
    await expect(page.locator('[data-pattern-disc-name]')).toHaveText('万花筒纹盘');
    await page.locator('[data-pattern-part="2"]').click();
    await expect(page.locator('[data-pattern-part="2"]')).toHaveAttribute('aria-pressed','true');
    await page.locator('.pattern-case-switcher button').nth(1).click();
    await expect(page.locator('[data-pattern-part="2"]')).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.motif-reading')).toContainText('奥斯曼花园');
    await expect(page.locator('.pattern-case-switcher svg')).toHaveCount(3);
    await expect(page.locator('.pattern-river [data-lineage-motif="waves"]')).toHaveAttribute('aria-pressed','true');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  });
}
