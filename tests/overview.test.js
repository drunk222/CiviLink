import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('overview.html', root), 'utf8');
const js = readFileSync(new URL('cangyu.js', root), 'utf8');
const css = readFileSync(new URL('cangyu.css', root), 'utf8');
const titleCss = readFileSync(new URL('overview-title.css', root), 'utf8');
const sidebarCss = readFileSync(new URL('overview-sidebar.css', root), 'utf8');
const themeCss = readFileSync(new URL('overview-theme.css', root), 'utf8');
const navJs = readFileSync(new URL('site-navigation.js', root), 'utf8');

test('overview is now the 藏域 demo stage with 00–04 removed', () => {
  assert.ok(html.includes('<title>馆藏总览 · 万象同纹</title>'));
  assert.ok(!html.includes('藏域 · SEMANTIC TERRAIN') && !html.includes('cy-kicker'), 'the 藏域 title label is removed from the page header');
  assert.ok(html.includes('<body class="cy-page is-loading">'), 'uses the full-viewport demo body');
  assert.ok(html.includes('<link rel="stylesheet" href="cangyu.css">') && html.includes('<link rel="stylesheet" href="overview-title.css">') && html.includes('<link rel="stylesheet" href="overview-sidebar.css">') && html.includes('<link rel="stylesheet" href="site-navigation.css">') && html.includes('<script type="module" src="cangyu.js"></script>') && html.includes('<script type="module" src="site-navigation.js"></script>'));
  assert.ok(html.includes('<link rel="stylesheet" href="overview-theme.css">'));
  assert.ok(html.indexOf('overview-title.css') > html.indexOf('cangyu.css') && html.indexOf('overview-theme.css') > html.indexOf('overview-title.css') && html.indexOf('overview-sidebar.css') > html.indexOf('overview-theme.css') && html.indexOf('site-navigation.css') > html.indexOf('overview-sidebar.css'), 'page overrides load after cangyu.css and site navigation last');
  for (const gone of ['app.js', 'overview.css', 'atlas.css', 'overview-territory.css', 'charts.js', 'overview-charts.js', 'overview-flow.js']) {
    assert.ok(!html.includes(gone), `legacy asset is no longer loaded: ${gone}`);
  }
  for (const gone of [
    'id="explore"', 'id="filter-toggle"', 'id="filter-panel"', 'id="ov-jump"', 'id="top-reset"',
    'id="composition"', 'id="time"', 'id="star"', 'id="institutions"', 'id="geography"', 'id="territory"',
    'id="ov-results"', 'class="ov-', '00 / COMPOSITION', '01 / TIME SPAN', '02 / OBJECT CONSTELLATION',
    '03 / MATERIAL FLOWS', '04 / GEOGRAPHY', '05 / SEMANTIC TERRAIN', '万象构成', '岁时织图', '器物星野',
    '材谱流脉', '万国来路', '筛选', '重置筛选', '快速切片', 'ov-footer', 'ov-masthead', 'ChinaVis',
  ]) assert.ok(!html.includes(gone), `removed overview marker: ${gone}`);
  assert.ok(!/<section\b/.test(html), 'page has no 00–04 section wrappers');
  assert.ok(!html.includes('overview-page') && !html.includes('ov-territory'), 'embed-only overrides are not referenced');
});

test('overview follows the standalone demo UI with cleaned copy and no jump links', () => {
  assert.ok(html.includes('class="cy-topline"') && html.includes('class="cy-toolbar"'));
  assert.ok(html.includes('<span class="cy-brand">万象同纹</span>') && !html.includes('<a class="cy-brand"'), 'brand wordmark stays plain text without a link');
  assert.ok(html.includes('<h1 class="cy-page-title">馆藏总览</h1>'), 'page title follows the centered ceramic/atlas masthead');
  assert.ok(html.includes('<span class="cy-topline-spacer" aria-hidden="true"></span>'), 'empty right column keeps the page title centered');
  assert.ok(!html.includes('cy-titlebar') && !html.includes('cy-titleblock') && !html.includes('界面探索 · SEMANTIC TERRAIN') && !html.includes('藏域 · SEMANTIC TERRAIN'), 'old oversized demo title and 藏域 label are removed');
  for (const id of [
    'cy-loading', 'cy-loading-text', 'cy-main', 'cy-canvas', 'cy-head', 'cy-color-label', 'cy-color', 'cy-layer-label', 'cy-layers',
    'cy-labels', 'cy-tip', 'cy-foot', 'cy-status', 'cy-legend-title', 'cy-legend', 'cy-scrim', 'cy-drawer', 'cy-drawer-close',
    'cy-d-kicker', 'cy-d-figure', 'cy-d-img', 'cy-d-body', 'cy-d-eyebrow', 'cy-d-title', 'cy-d-date', 'cy-d-fields', 'cy-d-tags',
    'cy-d-prev', 'cy-d-pos', 'cy-d-next', 'cy-live',
  ]) assert.ok(html.includes(`id="${id}"`), `overview has #${id}`);
  for (const attr of ['data-color="material"', 'data-color="museum"', 'data-color="technique"', 'data-color="motif"', 'data-color="origin"', 'data-color="era"', 'data-layer="density"', 'data-layer="anchors"', 'data-layer="labels"']) {
    assert.ok(html.includes(attr), attr);
  }
  assert.ok(html.includes('aria-hidden="true" aria-labelledby="cy-d-title" inert'), 'closed drawer is inert');
  // 00–04 与目录一并移除后，页面不再保留任何跳转链接（演示版的品牌链接、顶部导航与馆方记录外链均不带入总览）
  assert.equal((html.match(/<a\b/g) || []).length, 0, 'no anchors remain in the overview page');
  assert.ok(!html.includes('cy-topnav') && !html.includes('cy-d-link') && !html.includes('href="index.html') && !html.includes('href="weave.html'));
  assert.ok(html.includes('id="cy-results"') && html.includes('id="cy-results-list"') && html.includes('id="cy-results-more"') && html.includes('id="cy-results-close"'), 'legacy results sidebar markup is present for settlement clicks');
  const note=html.slice(html.indexOf('class="cy-edge-note"'), html.indexOf('id="cy-labels"'));
  assert.ok(note.includes('读图 · VISUAL ENCODING') && note.includes('558 组') && note.includes('2 倍加权重新投影') && note.includes('等高线为密度轮廓'), 'edge reading note explains the visual encoding without blocking the map');
  assert.ok(!/<svg\b/.test(html), 'brand icon from the demo title bar is removed in favor of the plain wordmark');
  // 说明文案保持清理后的状态
  for (const gone of ['cy-sub', '主维度加权 ×2', '切换着色即按该维度加权重新投影', '点击重心锚点锁定类别']) {
    assert.ok(!html.includes(gone), `cleaned copy stays out: ${gone}`);
  }
});

test('overview loads the shared site directory with overview-aware links', () => {
  assert.ok(navJs.includes("['overview','馆藏总览','overview.html']"), 'directory lists the overview entry');
  assert.ok(navJs.includes('const onOverview=/overview\\.html$/.test(location.pathname);') && navJs.includes('const external=this.legacy||onOverview;'), 'overview uses index.html hash links without the legacy footer');
  assert.ok(navJs.includes("href=\"${external?'index.html':''}#home\"") && navJs.includes("href=\"${href||`${external?'index.html':''}#${route}`}\""), 'directory link prefixes are overview-aware');
});

test('overview IDs and styles satisfy cangyu.js for the full demo stage', () => {
  const ids = new Set([...js.matchAll(/\$\('#([a-z0-9-]+)'\)/g)].map(m => m[1]));
  assert.ok(ids.size >= 28);
  for (const id of ids) {
    if (id === 'cy-d-link') continue;
    assert.ok(html.includes(`id="${id}"`), `cangyu.js #${id} exists in overview.html`);
  }
  assert.ok(!html.includes('cy-d-link'), 'overview omits the optional museum link');
  assert.ok(js.includes('els.dLink') && js.includes('if (els.dLink)'), 'cangyu.js tolerates the omitted museum link');
  for (const hook of ['state.projections', 'function applyProjection(dim)', 'LABEL_MANUAL', 'data-cy-clear', "document.body.classList.add('is-ready')", "import {ObjectDrawer} from './object-drawer.js'", 'function openLegacyResults(profile)', 'function openLegacyDetail(id)', 'function closeLegacyResults(', 'cy-legacy-detail', 'data-cy-result', 'cy-results-more']) {
    assert.ok(js.includes(hook), `cangyu.js includes ${hook}`);
  }
  assert.ok(js.includes('if (els.legacyResults) openLegacyResults(hit.target);') && js.includes('else openRecord(hit.target.members[0], hit.target.members);'), 'overview bubble clicks use the legacy sidebar while cangyu.html keeps the demo drawer');
  assert.ok(js.includes("edgeNote: $('.cy-edge-note')") && js.includes('const noteBottom = noteR ? noteR.bottom - shellR.top : headBottom;') && js.includes('Math.max(headBottom, noteBottom)'), 'map layout reserves space below the edge note so it never covers the terrain or labels');
  assert.ok(sidebarCss.includes('.cy-page .cy-results') && sidebarCss.includes('.cy-page .cy-legacy-detail .object-drawer-header') && sidebarCss.includes('grid-template-columns: 24px 54px minmax(0, 1fr)'), 'legacy results list and ObjectDrawer styles are scoped to the overview page');
  assert.ok(css.includes('height: 100svh') && css.includes('.cy-titleblock h1') && css.includes('.cy-foot') && css.includes('.cy-drawer'), 'full-viewport demo stage styles are present');
  for (const hook of ['.cy-page-title', 'letter-spacing: 0.32em', 'grid-template-columns: 1fr auto 1fr', '.cy-toolbar', 'justify-content: center']) assert.ok(titleCss.includes(hook), `overview-title.css includes ${hook}`);
  for (const hook of ['--cy-paper: #fcfaf7', '--cy-ink: #1c4051', 'background: #fcfaf7', 'body.cy-page::before { content: none; }', 'body.cy-page .cy-shell { min-height: 0; }', 'font: 400 15px/1.2 var(--cy-serif)', 'font: 400 12.5px/1.4 var(--cy-serif)', '.cy-shell .cy-edge-note', 'font: 400 12.5px/1.75 var(--cy-serif)']) assert.ok(themeCss.includes(hook), `overview-theme.css includes ${hook}`);
  assert.ok(!themeCss.includes('.cy-edge-note { display: none') && !/cy-edge-note[^}]*display:\s*none/.test(themeCss), 'edge note is never hidden by height media queries');
});
