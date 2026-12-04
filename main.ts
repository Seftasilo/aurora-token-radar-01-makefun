import {copyFileSync,existsSync,mkdirSync,readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {boardIssue,buildRadar,dataScript,parseSnapshot} from './lib/model.ts';
import {buildDossier} from './vendor/makefun-board.ts';
const here=fileURLToPath(new URL('.',import.meta.url));
const arg=(n:string,d:string)=>{const i=process.argv.indexOf(`--${n}`);if(i>=0&&process.argv[i+1])return process.argv[i+1]!;const e=process.argv.find(x=>x.startsWith(`--${n}=`));return e?e.slice(n.length+3):d};
const input=arg('input','/input'),inputFile=input.endsWith('.json')?input:join(input,'snapshot.json');const out=arg('output',process.env.MAKEFUN_OUTPUT_DIR??'/output');
if(!existsSync(inputFile)){console.error(`aurora radar: no snapshot at ${inputFile}`);process.exit(2)}
const snapshot=parseSnapshot(readFileSync(inputFile,'utf8'));const {board,radar}=buildRadar(snapshot);const issue=boardIssue(board,snapshot);if(issue){console.error(`aurora radar: ${issue}`);process.exit(1)}
mkdirSync(out,{recursive:true});writeFileSync(join(out,'board.json'),JSON.stringify({rows:board})+'\n');writeFileSync(join(out,'data.js'),dataScript(radar));
function copyDir(from:string,to:string){if(!existsSync(from))return 0;mkdirSync(to,{recursive:true});let n=0;for(const name of readdirSync(from)){if(name.startsWith('.'))continue;const p=join(from,name);if(statSync(p).isFile()){copyFileSync(p,join(to,name));n++}}return n}
const dashboardCount=copyDir(join(here,'dashboard'),join(out,'dashboard'));const shots=copyDir(join(here,'screenshots'),join(out,'screenshots'));if(shots<3){console.error(`aurora radar: expected 3 screenshots, found ${shots}`);process.exit(1)}
writeFileSync(join(out,'dossier.json'),buildDossier(out,{text_max_bytes:65536,screenshots:{max:4,max_bytes:524288},dashboard:{max_files:400,max_bytes:4194304}}));
console.log(`aurora radar: ${snapshot.protocols.length} protocols; ${snapshot.watchlist.length}/${snapshot.watchlist.length} watchlist covered; ${board.length} scored rows; ${dashboardCount} dashboard files; ${shots} screenshots`);
