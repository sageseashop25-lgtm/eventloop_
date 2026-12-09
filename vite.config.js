import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {releaseInfo} from './scripts/release-info.mjs';
const release=releaseInfo();
export default defineConfig({define:{__EVENTLOOP_VERSION__:JSON.stringify(release.version),__EVENTLOOP_BUILD__:JSON.stringify(release.buildId)},plugins:[react()],base:'./',server:{host:'0.0.0.0',allowedHosts:true,proxy:{'/api':'http://127.0.0.1:3000','/health':'http://127.0.0.1:3000'}},preview:{host:'0.0.0.0',allowedHosts:true}});
