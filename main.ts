import {cpSync,mkdirSync,writeFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier} from './vendor/makefun-game.ts';
const root=fileURLToPath(new URL('.',import.meta.url));
const out=resolve(process.env.MAKEFUN_OUTPUT_DIR??'/output');
// 拒绝写入源码目录或混入上一次比赛遗留的文件。
const inside=(parent:string,child:string)=>{const part=relative(parent,child);return !part||(!part.startsWith('..')&&!isAbsolute(part));};
for(const name of ['game','screenshots'])if(inside(join(root,name),out)||inside(out,root))throw Error('请使用独立输出目录');
function verifyTree(source:string,dest:string){if(!existsSync(dest))return;for(const item of readdirSync(dest,{withFileTypes:true})){const peer=join(source,item.name);if(!existsSync(peer)||item.isSymbolicLink())throw Error('输出目录含旧文件，请改用空目录');if(item.isDirectory())verifyTree(peer,join(dest,item.name));}}
mkdirSync(out,{recursive:true});
if(readdirSync(out).some(name=>!['game','screenshots','dossier.json'].includes(name)))throw Error('请使用干净输出目录');
for(const name of ['game','screenshots']){verifyTree(join(root,name),join(out,name));cpSync(join(root,name),join(out,name),{recursive:true});}
writeFileSync(join(out,'dossier.json'),buildDossier(out,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000}));
