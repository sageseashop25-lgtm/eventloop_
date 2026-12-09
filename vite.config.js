import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],base:'./',server:{host:'0.0.0.0',allowedHosts:true,proxy:{'/api':'http://127.0.0.1:3000','/health':'http://127.0.0.1:3000'}},preview:{host:'0.0.0.0',allowedHosts:true}});
