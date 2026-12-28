import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {commonHeaders,sameOrigin,secureTransport} from '../server/request-policy.mjs';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';

test('V2.3 static Vercel policy is exactly the server policy, including unexpected route responses',async()=>{
 const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
 const rule=config.headers.find(r=>r.source==='/(.*)');
 assert.deepEqual(Object.fromEntries(rule.headers.map(h=>[h.key,h.value])),commonHeaders);
 assert.ok(commonHeaders['Content-Security-Policy'].includes("frame-ancestors 'none'"));
 assert.ok(!commonHeaders['Content-Security-Policy'].includes('unsafe-inline'));
});
test('V2.3 request origin is exact including scheme; only trusted TLS proxies can assert HTTPS',()=>{
 const make=(origin,peer='127.0.0.1',headers={})=>({headers:{host:'example.test',origin,...headers},socket:{remoteAddress:peer}});
 assert.equal(sameOrigin(make('http://example.test'),{}),true);
 assert.equal(sameOrigin(make('https://example.test'),{}),false);
 assert.equal(sameOrigin(make('https://example.test'),{VERCEL:'1'}),true);
 for(const origin of ['null','https://foreign.test','https://example.test/','https://example.test:444','https://evil@example.test','https://example.test?x=1'])assert.equal(sameOrigin(make(origin),{VERCEL:'1'}),false,origin);
 assert.equal(sameOrigin(make(undefined,'127.0.0.1',{'sec-fetch-site':'cross-site'}),{}),false);
 assert.equal(sameOrigin(make(undefined,'127.0.0.1',{'sec-fetch-site':'same-site'}),{}),false);
 assert.equal(sameOrigin(make(undefined),{}),true);
 const env={TRUST_PROXY:'1',HF_TRUSTED_PROXY_ADDRESS:'203.0.113.50'};
 assert.equal(secureTransport(make(undefined,'203.0.113.2',{'x-forwarded-proto':'https'}),env),false);
 assert.equal(secureTransport(make(undefined,'203.0.113.50',{'x-forwarded-proto':'https'}),env),true);
 assert.equal(secureTransport(make(undefined,'127.0.0.1',{'x-forwarded-proto':'https'}),env),true);
 assert.equal(secureTransport(make(undefined,'127.0.0.1',{'x-forwarded-proto':'https'}),{}),false);
});
test('V2.3 controlled service: malformed JSON, cross-origin and missing mutation header rejected without cookie; private paths absent',async t=>{
 const reserve=createServer();reserve.listen(0,'127.0.0.1');await once(reserve,'listening');const port=reserve.address().port;await new Promise(r=>reserve.close(r));
 const env={...process.env,PORT:String(port),HOST:'127.0.0.1',HF_SESSION_SECRET:randomBytes(32).toString('hex'),HF_AI_ENABLED:'1',GROQ_API_KEY:'fake-test-only',NODE_ENV:'production'};
 delete env.VERCEL;delete env.HF_SYNC_ENABLED;
 const child=spawn(process.execPath,['server/index.mjs'],{env,stdio:'ignore'});t.after(()=>child.kill());
 const base='http://127.0.0.1:'+port;
 for(let i=0;i<50;i++){try{if((await fetch(base+'/api/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,40));}
 const post=(path,body,headers={})=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json','X-Think-First':'1',...headers},body});
 for(const path of ['/api/session/start','/api/learn/start']){
  for(const payload of ['null','[]','123','"bad"','{']){
   const res=await post(path,payload);assert.equal(res.status,400,payload);assert.equal(res.headers.get('set-cookie'),null);
  }
  for(const headers of [{Origin:'https://example.invalid'},{'X-Think-First':'0'},{'Sec-Fetch-Site':'cross-site'}]){
   const res=await post(path,'{"adult":true}',headers);assert.equal(res.status,403);assert.equal(res.headers.get('set-cookie'),null);
  }
 }
 for(const path of ['/server/catalog.mjs','/scripts/heritage-backup.mjs','/.env','/.git/config','/package.json']){
  const res=await fetch(base+path);assert.equal(res.status,404,path);
  assert.equal(res.headers.get('x-content-type-options'),'nosniff');
 }
 const config=await (await fetch(base+'/api/coach/config')).json();assert.equal(config.enabled,false,'Production must never call external provider despite configured key');
 const sync=await (await fetch(base+'/api/sync/config')).json();assert.equal(sync.enabled,false);
 const page=await fetch(base+'/library');assert.equal(page.status,200);assert.equal(page.headers.get('content-security-policy'),commonHeaders['Content-Security-Policy']);
});
