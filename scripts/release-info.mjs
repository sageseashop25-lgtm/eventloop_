import {readFileSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
export function releaseInfo(root=process.cwd()){
 const hash=createHash('sha256');
 const walk=dir=>readdirSync(join(root,dir)).sort().flatMap(n=>{const p=join(dir,n);return statSync(join(root,p)).isDirectory()?walk(p):[p];});
 for(const file of [...walk('src'),...walk('shared'),...walk('scripts'), 'package.json','package-lock.json','vite.config.js','public/vision/model-info.json'])hash.update(file).update(readFileSync(join(root,file)));
 return {version:JSON.parse(readFileSync(join(root,'package.json'))).version,buildId:hash.digest('hex').slice(0,12)};
}
