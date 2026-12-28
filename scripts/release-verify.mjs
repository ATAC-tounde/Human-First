import {readFile,readdir} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {commonHeaders} from '../server/request-policy.mjs';

const supplied=process.argv[2];if(!supplied)throw Error('Usage: npm run release:verify -- https://your-site.example');
const base=new URL(supplied);
if((base.protocol!=='https:'&&!(base.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(base.hostname)))||
 base.pathname!=='/'||base.username||base.password||base.search||base.hash)throw Error('Use an HTTPS site origin (HTTP only on loopback)');
const root=resolve('public'),digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const get=(path,init={})=>fetch(new URL(path,base),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15_000),...init});
const verifyHeaders=res=>{
 for(const [key,value] of Object.entries(commonHeaders)){
  // An API response can specify an even narrower policy (sync); static/full
  // responses must match the common exact policy. No permissive sources added.
  if(key==='Content-Security-Policy'&&new URL(res.url).pathname.startsWith('/api/sync/')&&res.headers.get(key)==="default-src 'none'; frame-ancestors 'none'")continue;
  assert.equal(res.headers.get(key),value,key+' '+new URL(res.url).pathname);
 }
};
async function files(dir){
 const rows=await readdir(dir,{withFileTypes:true}),nested=await Promise.all(rows.map(row=>row.isDirectory()?files(resolve(dir,row.name)):[resolve(dir,row.name)]));
 return nested.flat();
}
const staticChecks=(await files(root)).map(path=>['/'+relative(root,path).split('\\').join('/'),path]);
for(const page of ['index','focus','learn','decide','journey','studio','library'])staticChecks.push([page==='index'?'/':'/'+page,resolve(root,page+'.html')]);
for(let offset=0;offset<staticChecks.length;offset+=6){
 await Promise.all(staticChecks.slice(offset,offset+6).map(async([path,file])=>{
  const res=await get(path);assert.equal(res.status,200,path);verifyHeaders(res);
  assert.equal(digest(Buffer.from(await res.arrayBuffer())),digest(await readFile(file)),path+' differs from release');
 }));
}
console.log(staticChecks.length+' public file/route responses match release bytes and security headers.');
for(const path of ['/.env','/.git/config','/server/catalog.mjs','/scripts/heritage-backup.mjs','/scripts/release-verify.mjs','/package.json','/docs/READINESS_HUMAN_FIRST.md']){
 const res=await get(path);assert.ok([403,404].includes(res.status),path+' must be private');
}
const api=async(path,init={})=>{
 const res=await get('/api/'+path,init);verifyHeaders(res);assert.equal(res.headers.get('cache-control'),'no-store',path);
 return {res,data:await res.json()};
};
const health=await api('health');
assert.equal(health.res.status,200);assert.equal(health.data.sessionsReady,true);assert.equal(health.data.research,'disabled');assert.equal(health.data.ai,'disabled');
assert.equal((await api('sync/config')).data.enabled,false);
assert.equal((await api('coach/config')).data.enabled,false);
for(const path of ['catalog','paths','learn/catalog'])assert.equal((await api(path)).res.status,200);
const post=(path,data,headers={})=>api(path,{method:'POST',headers:{'Content-Type':'application/json','X-Think-First':'1',Origin:base.origin,...headers},body:JSON.stringify(data)});
for(const item of [{root:'session',read:'session',key:'hf_session',payload:{adult:true,exerciseId:'causalite'},stage:'training'},{root:'learn',read:'learn/session',key:'hf_learn',payload:{adult:true,lessonId:'evidence'},stage:'learn-study'}]){
 for(const [payload,headers,expected] of [[null,{},400],[{...item.payload,adult:false},{},400],[item.payload,{Origin:'https://foreign.invalid'},403],[item.payload,{'X-Think-First':'0'},403]]){
  const failed=await post(item.root+'/start',payload,headers);assert.equal(failed.res.status,expected);assert.equal(failed.res.headers.get('set-cookie'),null);
 }
 const started=await post(item.root+'/start',item.payload);assert.equal(started.res.status,200);assert.equal(started.data.stage,item.stage);
 const [cookie,...attrs]=started.res.headers.get('set-cookie').split('; ');assert.ok(cookie.startsWith(item.key+'=v1.'));
 for(const flag of ['HttpOnly','SameSite=Strict','Path=/','Max-Age=7200',...(base.protocol==='https:'?['Secure']:[])])assert.ok(attrs.includes(flag),flag);
 const resumed=await api(item.read,{headers:{Cookie:cookie}});assert.equal(resumed.data.stage,item.stage);
 const ended=await post(item.root+'/reset',{},{Cookie:cookie});assert.equal(ended.data.stage,'idle');assert.match(ended.res.headers.get('set-cookie'),/Max-Age=0/);
}
console.log('Private files absent; health/catalogues, disabled external services, rejection of malformed/cross-origin requests, secure session start/read/reset passed.');
