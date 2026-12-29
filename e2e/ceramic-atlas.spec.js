import {test,expect} from '@playwright/test';

test('总览的陶瓷名录含多重母题，逐类核对藏品',async({page})=>{
  await page.goto('/overview.html');
  await page.locator('[data-color="motif"]').click();
  const select=page.locator('.cy-ceramic-index');
  await expect(select).toBeVisible();
  const rows=await (await page.request.get('/data/official-collection.json')).json();
  const ceramics=rows.filter(row=>row.material==='陶瓷');
  const tags=new Set(ceramics.flatMap(row=>row.motifs));
  expect(tags.size).toBe(15);
  for(const tag of [...tags,'未识别']){
    const count=ceramics.filter(row=>tag==='未识别'?!row.motifs.length:row.motifs.includes(tag)).length;
    await select.selectOption(tag);
    await expect(page.locator('#cy-results-title')).toHaveText('器物名录 · '+count+' 条');
    await page.locator('#cy-results-close').click();
  }
  await select.selectOption('虫蝶');
  await expect(page.locator('#cy-results-list [data-cy-result="cv-175"]')).toHaveCount(1);
});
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
  const rv=cmd=>page.locator('[data-rv="'+cmd+'"]').first().click();
  await expect(page.locator('.rv-strip button')).toHaveCount(52);
  await expect(page.locator('[data-part-band] text')).toHaveText(['口部','颈部','肩部','腹部','足部']);
  await expect(page.locator('[data-width]')).toHaveCount(0);
  for (const [type,count,parts,id,known] of [[1,49,4,149,4],[2,92,4,140,2],[3,129,5,197,5]]) {
    await rv('vessel:'+type);
    await expect(page.locator('.rv-strip button')).toHaveCount(count);
    await expect(page.locator('.rv-wheel [data-k]')).toHaveCount(parts*3);
    await expect(page.locator('[data-part-band]')).toHaveCount(parts);
    const links=await page.locator('[data-link="overview"]').evaluateAll(nodes=>nodes.map(g=>[Number(g.dataset.tip.match(/(\d+) 件/)[1]),g.lastElementChild.getAttribute('opacity')]));
    expect(links.length).toBeGreaterThan(0);
    for(const [n,opacity] of links) expect(opacity).toBe(n>=15?'.88':'.42');
    const item=page.locator('.rv-strip [data-id="'+id+'"]');
    await item.hover();
    await expect(page.locator('.tracing [data-k].traced')).toHaveCount(known);
    await expect(page.locator('.tracing [data-pair].traced')).toHaveCount(known*(known-1)/2);
    await item.click();
    await expect(page.locator('.rv-icons button')).toHaveCount(parts);
    await expect(page.locator('.rv-missing')).toHaveCount(parts-known);
    if(type===2){
      await rv('part:3');
      await expect(page.locator('.rv-part-panel')).toContainText('不足以判断');
    }
    await page.keyboard.press('Escape');
    await page.locator('.rv-wheel [data-k="0"]').press('Enter');
    expect(await page.locator('.rv-strip button').count()).toBeLessThan(count);
    await check('vessel '+type);
  }
  await rv('vessel:0');
  await page.locator('.rv-wheel [data-k="4"]').press('Enter');
  await page.locator('.rv-wheel [data-k="13"]').press('Enter');
  await expect(page.locator('[data-pair="4,13"]')).toHaveAttribute('data-link','selected');
  await expect(page.locator('.rv-strip button')).toHaveCount(5);
  await rv('clear');
  await expect(page.locator('.rv-wheel [data-link="overview"] path[opacity=".42"]').first()).toBeVisible();
  await page.locator('[data-k="5"]').press('Enter');
  await expect(page.locator('.rv-strip button')).toHaveCount(24);
  await page.locator('.rv-wheel [data-k="6"]').press('Enter');
  await expect(page.locator('[data-pair="5,6"]')).toHaveAttribute('data-link','selected');
  await expect(page.locator('[data-k="5"] .rv-count')).toHaveText('5 / 24');
  await expect(page.locator('[data-link="extra"]').first()).toBeVisible();
  await expect(page.locator('.rv-strip button')).toHaveCount(5);
  await page.locator('.rv-strip button[data-id="7424"]').hover();
  await expect(page.locator('.tracing .traced[data-k]')).toHaveCount(5);
  await expect(page.locator('.tracing .traced[data-pair]')).toHaveCount(4);
  await page.locator('.rv-strip button[data-id="7424"]').click();
  await expect(page.locator('.rv-icons svg')).toHaveCount(5);
  await rv('part:1');
  await expect(page.locator('.rv-part-panel')).toContainText('长颈');
  await expect(page.locator('.rv-near path')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-rv=measure]')).toHaveCount(0);
  await expect(page.locator('[data-rv="legacy"],[data-rv^="read:"]')).toHaveCount(0);
  await page.locator('.guide-open').click();
  await expect(page.locator('.cf-guide h2')).toHaveText('器形千年');
  await page.keyboard.press('Escape');
  await check('shape');
  await click('tab:2');
  await expect(page.locator('.rv-strip button')).toHaveCount(737);
  await check('wheel');
  const pickTag=i=>page.locator('[data-k="'+i+'"]').press('Enter');
  const countOf=i=>page.locator('[data-k="'+i+'"] .rv-count');
  await pickTag(1);
  await expect(page.locator('[data-link="extra"]')).toHaveCount(14);
  await pickTag(2);
  await expect(page.locator('[data-link="selected"]')).toHaveCount(1);
  await expect(countOf(1)).toHaveText('35 / 281');
  await pickTag(9);
  await expect(page.locator('[data-link="selected"]')).toHaveCount(3);
  await expect(page.locator('[data-link="extra"]')).toHaveCount(8);
  await expect(countOf(0)).toHaveText('7 / 94');
  await expect(countOf(11)).toHaveText('0 / 21');
  await page.locator('[data-link="extra"][data-pair$=",0"]').press('Enter');
  await expect(page.locator('.rv-strip button')).toHaveCount(7);
  await expect(page.locator('[data-link="selected"]')).toHaveCount(6);
  await pickTag(0);
  await expect(page.locator('.rv-strip button')).toHaveCount(12);
  await pickTag(11);
  await expect(page.locator('[data-pair]')).toHaveCount(0);
  await rv('clear');
  await expect(page.locator('.rv-wheel [data-k]')).toHaveCount(15);
  await expect(page.locator('.rv-wheel')).not.toContainText('undefined');
  await page.locator('[data-k="11"]').press('Enter');
  await expect(page.locator('.rv-strip button')).toHaveCount(21);
  await expect(page.locator('.rv-strip [data-id="175"]')).toHaveCount(1);
  await rv('clear');
  const figureDots=page.locator('[data-k="4"] [data-mark]');
  await expect(figureDots).toHaveCount(263);
  await rv('era:4');
  await expect(figureDots).toHaveCount(129);
  await expect(figureDots.first()).toHaveAttribute('data-tip',/人物 · 清/);
  await rv('clear');
  const jar=page.locator('.rv-strip button[data-id="28501"]');
  await jar.hover();
  await expect(page.locator('.tracing [data-k].traced')).toHaveCount(6);
  await expect(page.locator('.tracing [data-pair].traced')).toHaveCount(15);
  await expect(page.locator('.tracing [data-cell].traced')).toHaveCount(6);
  await expect(page.locator('.tracing [data-mark].traced')).toHaveCount(6);
  await page.mouse.move(1,1);
  await expect(page.locator('.rv-wheel .traced')).toHaveCount(0);
  for(const sel of ['[data-k="7"]','[data-cell="0,1"]','[data-pair="0,1"]']){
    await page.locator(sel).focus();
    await expect(page.locator(sel)).toHaveCSS('outline-style','none');
  }
  await page.locator('[data-pair="0,1"]').press('Enter');
  await expect(page.locator('.rv-strip button')).toHaveCount(69);
  await rv('clear');
  await page.locator('[data-cell="0,1"]').click();
  await expect(page.locator('.rv-strip button')).toHaveCount(17);
  await expect(page.locator('.rv-cats button')).toHaveText(['瓶 23','碗 17','盘碟 11','壶罐 27','其余 16']);
  await rv('facet:craft');
  await expect(page.locator('.rv-strip button')).toHaveCount(94);
  await expect(page.locator('.rv-cats')).toContainText('烧造施釉');
  await expect(page.locator('[data-f^="view:"]')).toHaveCount(0);
  await page.locator('.guide-open').click();
  await expect(page.locator('.cf-guide h2')).toHaveText('异域同纹');
  await page.keyboard.press('Escape');
  await click('tab:1');
  await expect(page.locator('.rv-strip button')).toHaveCount(5);
  await click('tab:2');
  await expect(page.locator('.rv-strip button')).toHaveCount(94);
  await click('tab:3');
  await expect(page.locator('.craft-tool')).toHaveCount(4);
  await page.locator('[data-craft-act="craft:inlay"]').first().click();
  await expect(page.locator('.craft-step-description')).toHaveCount(3);
  await check('craft');
  await page.locator('.craft-phase-labels [data-craft-act="phase:fire"]').click();
  await expect(page.locator('.craft-step-description')).toHaveCount(4);
  await page.locator('.craft-phase-labels [data-craft-act="phase:decorate"]').click();
  await page.locator('.craft-tool[data-craft-act="craft:paint"]').click();
  await expect(page.locator('.craft-tool[data-craft-act="craft:paint"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('nav[aria-label="陶瓷形谱专题"] button')).toHaveCount(3);
  await expect(page.locator('[data-f="tab:4"]')).toHaveCount(0);
  await expect(page.locator('.sea')).toHaveCount(0);
  expect(errors).toEqual([]);
 });
}

for(const width of [1440,390]){
 test('双器对照、放大与弹窗关闭 '+width,async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width,height:850});
  await page.goto('/dialogues.html#ceramics');
  const dlg=page.locator('.rv-dialog');
  for(const [kind,id,other] of [[0,5434,7424],[1,149,136],[2,140],[3,197],['motif',12657,28501]]){
   if(kind==='motif')await page.locator('[data-f="tab:2"]').click();
   else if(kind)await page.locator('[data-rv="vessel:'+kind+'"]').click();
   await page.locator('.rv-strip [data-id="'+id+'"]').click();
   await expect(dlg.locator('.rv-facts')).toContainText('年代');
   if(id===5434)await expect(dlg.locator('.rv-facts')).toContainText('O496989');
   if(id===149)await expect(dlg.locator('.rv-facts')).not.toContainText('馆藏号');
   if(kind==='motif')await expect(dlg).toContainText('高足杯');
   await dlg.locator('[data-action=pick]').click();
   await expect(dlg.locator('[data-other="'+id+'"]')).toHaveCount(0);
   if(other)await dlg.getByRole('searchbox').fill(String(other));
   await dlg.locator(other?'[data-other="'+other+'"]':'[data-other]').first().click();
   await expect(dlg.locator('.rv-piece')).toHaveCount(2);
   const tops=await dlg.locator('.rv-lens').evaluateAll(boxes=>boxes.map(b=>b.getBoundingClientRect().top));
   expect(Math.abs(tops[0]-tops[1])).toBeLessThan(1);
   if(kind===0||kind==='motif')await page.screenshot({path:test.info().outputPath('pair-'+kind+'.png')});
   await expect(dlg.locator('.rv-visual p')).not.toBeEmpty();
   if(kind===0)await expect(dlg.locator('.rv-overlay path')).toHaveCount(3);
   if(kind==='motif')await expect(dlg.locator('.rv-motif-row')).toHaveCount(3);
   else await expect(dlg.locator('.rv-feature')).toHaveCount([5,4,4,5][kind]);
   expect(await dlg.evaluate(d=>d.scrollWidth-d.clientWidth)).toBeLessThanOrEqual(2);
   await dlg.locator('.rv-lens').first().click();
   await expect(dlg.locator('output')).toHaveText('2.5×');
   await expect(dlg.locator('.rv-lens img').last()).toHaveCSS('transform','matrix(2.5, 0, 0, 2.5, 0, 0)');
   await dlg.locator('[data-action=reset]').click();
   await dlg.locator('[data-action=change]').click();
   await dlg.locator('[data-action=back]').click();
   await expect(dlg.locator('.rv-bio h3')).toContainText(String(id));
   await page.mouse.click(3,3);
   await expect(dlg).not.toBeVisible();
  }
  expect(errors).toEqual([]);
 });
}

test('展签按当前筛选顺序翻页，双器对照保留方向键操作',async({page})=>{
  await page.goto('/dialogues.html#ceramics');
  const dlg=page.locator('.rv-dialog');
  for(const tab of [1,2]){
    if(tab===2)await page.locator('[data-f="tab:2"]').click();
    await page.locator(tab===1?'[data-k="5"]':'[data-k="1"]').first().press('Enter');
    const strip=page.locator('.rv-strip button');
    const ids=await strip.evaluateAll(nodes=>nodes.map(b=>b.dataset.id));
    await strip.first().click();
    await expect(dlg.locator('.rv-story p').first()).not.toBeEmpty();
    const heading=dlg.locator('.rv-card:not([inert]) .rv-bio h3');
    await expect(dlg.locator('[data-action=close]')).toHaveCount(0);
    await expect(dlg.locator('.rv-card')).toHaveCSS('scrollbar-width','none');
    const box=await dlg.locator('.rv-detail>img').boundingBox();
    await page.mouse.move(box.x+box.width*.8,box.y+50);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*.2,box.y+50,{steps:8});
    await page.mouse.up();
    await expect(heading).toContainText(ids[1]);
    await page.keyboard.press('ArrowLeft');
    await expect(heading).toContainText(ids[0]);
    await page.keyboard.press('ArrowRight');
    await expect(heading).toContainText(ids[1]);
    await dlg.getByRole('button',{name:'上一件'}).click();
    await expect(heading).toContainText(ids[0]);
    await page.keyboard.press('ArrowLeft');
    await expect(heading).toContainText(ids.at(-1));
    await dlg.getByRole('button',{name:'下一件'}).click();
    await expect(heading).toContainText(ids[0]);
    await dlg.locator('[data-action=pick]').click();
    await page.keyboard.press('ArrowLeft');
    await expect(dlg.getByRole('searchbox')).toBeVisible();
    await page.keyboard.press('Escape');
  }
});
