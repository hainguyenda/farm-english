import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./e2e',testMatch:'**/*.pw.js',workers:1,retries:0,timeout:120000,
  expect:{timeout:15000},
  use:{baseURL:process.env.TEST_URL||'http://localhost:3000',
    launchOptions:{executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--autoplay-policy=no-user-gesture-required']}},
});
