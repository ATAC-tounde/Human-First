/** Shared response/transport policy for the local server and serverless adapter.
 * Keep the static Vercel headers in parity with these values (release test).
 */
export const commonHeaders=Object.freeze({
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'X-Frame-Options':'DENY',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
 'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
});
export const isLoopback=value=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(value);
export function secureTransport(req,env=process.env){
 if(env.VERCEL||req.socket?.encrypted)return true;
 const peer=req.socket?.remoteAddress,configured=env.HF_TRUSTED_PROXY_ADDRESS||env.HF_SYNC_TRUSTED_PROXY_ADDRESS;
 const trusted=isLoopback(peer)||Boolean(configured&&peer===configured);
 return env.TRUST_PROXY==='1'&&trusted&&req.headers['x-forwarded-proto']==='https';
}
export function sameOrigin(req,env=process.env){
 // Requests from same-site sibling origins are not same-origin. A browser cannot
 // set Sec-Fetch-Site or bypass CORS with the required custom mutation header.
 if(['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return false;
 const origin=req.headers.origin;
 if(origin===undefined)return true; // Non-browser callers still need the endpoint's explicit auth/mutation controls.
 if(typeof origin!=='string'||typeof req.headers.host!=='string')return false;
 try{
  const url=new URL(origin),scheme=secureTransport(req,env)?'https:':'http:';
  return url.origin===origin&&url.protocol===scheme&&url.host.toLowerCase()===req.headers.host.toLowerCase();
 }catch{return false;}
}
