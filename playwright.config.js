import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./e2e',workers:1,maxFailures:1,timeout:45000,expect:{timeout:12000},reporter:'list',
  use:{baseURL:'http://127.0.0.1:5179',viewport:{width:1440,height:1000},headless:true,channel:process.env.CIVILINK_TEST_BROWSER||'msedge',launchOptions:{chromiumSandbox:true},screenshot:'only-on-failure'},
  webServer:{command:'node scripts/server.mjs',url:'http://127.0.0.1:5179/dialogues.html',env:{PORT:'5179'},reuseExistingServer:false,timeout:20000},
});
