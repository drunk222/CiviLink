import {test,expect} from '@playwright/test';

test('陶瓷形谱各专题的页眉和导航位置一致',async({page})=>{
  await page.goto('/dialogues.html#ceramics');
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    let initial;
    for(const tab of [1,2,3,1]){
      await page.locator('[data-f="tab:'+tab+'"]').click();
      await expect(page.locator(tab===3?'.craft-root':'.rv-root')).toBeVisible();
      const positions=await page.locator('.cf > header, .cf > header > *, .cf .fs > nav, .cf .fs > nav button').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().toJSON()));
      initial??=positions;
      expect(positions).toEqual(initial);
    }
  }
});

test('馆藏、形谱、远行共用页眉尺寸',async({page})=>{
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    let expected;
    for(const [url,head,title,nav] of [
      ['/overview.html','.cy-topline','.cy-page-title','.cy-toolbar'],
      ['/dialogues.html#ceramics','.cf>header','.cf h1','.fs>nav'],
      ['/dialogues.html#journeys','.cv-head','.cv-head-title','.cv-tabs']
    ]){
      await page.goto(url);
      await page.locator(nav).waitFor({timeout:8000});
      const sizes=await page.evaluate(([h,t,n])=>{
        const elem=s=>document.querySelector(s);
        const rect=s=>elem(s).getBoundingClientRect();
        return [rect(h).y,rect(h).height,rect(n).y,rect(n).height,getComputedStyle(elem(t)).fontSize,
          getComputedStyle(elem(n+' button')).fontSize,Math.round(rect(h+' > :first-child').width)];
      },[head,title,nav]);
      expected??=sizes;
      expect(sizes,url).toEqual(expected);
    }
  }
});
