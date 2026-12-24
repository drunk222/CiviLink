import {test,expect} from '@playwright/test';

test('home and atlas share a paper color and change within the same document',async({page})=>{
  let documents=0;page.on('request',request=>{if(request.isNavigationRequest()&&request.frame()===page.mainFrame())documents++;});
  await page.goto('/#home');await expect(page.locator('.intro26-canvas')).toHaveAttribute('data-ready','true');
  const homeColor=await page.locator('.intro26').evaluate(el=>getComputedStyle(el).backgroundColor);
  await page.evaluate(()=>{window.__civilinkDocumentMarker='same-document';});
  await page.locator('.intro26-enter').click();await expect(page.locator('.atlas-canvas')).toHaveAttribute('data-total-tiles','4312');
  await expect(page.locator('.atlas-browse input,.atlas-browse select,.atlas-browse form')).toHaveCount(0);
  expect(await page.locator('.atlas-stage').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(homeColor);
  expect(await page.evaluate(()=>window.__civilinkDocumentMarker)).toBe('same-document');
  await expect(page.locator('html')).not.toHaveAttribute('data-scene-transition',/.+/);
  await page.locator('.atlas-wordmark').click();await expect(page.locator('.intro26-canvas')).toHaveAttribute('data-ready','true');
  expect(await page.evaluate(()=>window.__civilinkDocumentMarker)).toBe('same-document');expect(documents).toBe(1);
});

test('homepage renders the infinity image ribbon, pauses and navigates from its four-item menu',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  const canvas=page.locator('.intro26-canvas');
  await expect(canvas).toHaveAttribute('data-ready','true');
  await expect(canvas).toHaveAttribute('data-total-images','4312');
  await expect(canvas).toHaveAttribute('data-shape','infinity');
  await expect(page.locator('.intro-label-left')).toHaveText('万象');
  await expect(page.locator('.intro-label-right')).toHaveText('同纹');
  await expect(canvas).toHaveAttribute('data-rendered-images','560');
  await expect(page.locator('main>section')).toHaveCount(1);
  await expect(page.locator('.site-header')).toHaveCount(0);
  await expect(page.locator('.site-footer')).toBeHidden();
  await page.getByRole('button',{name:'暂停图片动画',exact:true}).click();
  await expect(page.getByRole('button',{name:'播放图片动画',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await expect(page.locator('#site-menu')).toBeVisible();
  const panel=await page.locator('#site-menu').boundingBox();
  const viewport=page.viewportSize();expect(panel.width).toBeLessThan(viewport.width);expect(panel.height).toBeLessThan(viewport.height);
  await expect(page.locator('#site-menu nav a')).toHaveCount(4);
  await expect(page.locator('#site-menu a[href="#ceramics"]')).toHaveText('陶瓷形谱');
  await expect(page.locator('#site-menu a[href="#patterns"]')).toHaveCount(0);
  await page.locator('#site-menu a[href="#ceramics"]').click();
  await expect(page.getByRole('heading',{name:'陶瓷形谱',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Open menu',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await page.locator('[data-page="home"]').click();
  await expect(canvas).toHaveAttribute('data-ready','true');
  await page.locator('.intro26-enter').click();
  await expect(page.locator('.atlas-canvas')).toHaveAttribute('data-total-tiles','4312');
  expect(errors).toEqual([]);
});

test('mobile reduced-motion homepage is immediately visible, fits one screen and retains navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/dialogues.html#home');
  await expect(page.locator('.intro26-canvas')).toHaveAttribute('data-rendered-images','330');
  await expect(page.getByRole('button',{name:'播放图片动画',exact:true})).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight}))).toEqual({w:390,h:844});
  await page.getByRole('button',{name:'Open menu',exact:true}).click();
  await expect(page.locator('#site-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#site-menu')).toHaveAttribute('inert','');
  await expect(page.getByRole('button',{name:'Open menu',exact:true})).toBeFocused();
});
