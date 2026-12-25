import {test,expect} from '@playwright/test';
for(const [url,width] of [['/dialogues.html#atlas',1440],['/overview.html',390],['/overview.html',1440]]){
  test('藏品展签与面料对照 '+url+width,async({page},info)=>{
    await page.setViewportSize({width,height:840});
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    await page.evaluate(async()=>{
      const {ObjectDrawer}=await import('/object-drawer.js');
      const items=(await (await fetch('/data/official-collection.json')).json()).filter(x=>[595296,596080].includes(+x.mainId));
      const d=new ObjectDrawer({lookup:id=>items.find(x=>x.id===id)});
      if(document.body.classList.contains('cy-page')){
        d.el.classList.add('cy-legacy-detail');d.tray.classList.add('cy-legacy-tray');d.comparison.classList.add('cy-legacy-compare');
      }
      d.setSequence(items);d.open(items[0].id);
    });
    const drawer=page.locator('.object-drawer:visible');
    await expect(drawer.locator('.object-full-image img')).toBeVisible();
    await drawer.screenshot({path:info.outputPath('label.jpg')});
    await drawer.locator('[data-drawer-tab=raw]').click();
    await expect(drawer.locator('.object-fields')).toContainText('Metadata_EN');
    await drawer.locator('[data-drawer-compare]').click();
    await drawer.locator('[data-drawer-next]').click();
    await drawer.locator('[data-drawer-compare]').click();
    await page.locator('[data-compare-open]:visible').click();
    const dialog=page.locator('.object-comparison[open]');
    await expect(dialog).toContainText('亚麻布');
    await expect(dialog).toContainText('羊毛');
    await dialog.screenshot({path:info.outputPath('compare.jpg')});
    await page.mouse.click(1,1);
    await expect(dialog).toHaveCount(0);
  });
}
