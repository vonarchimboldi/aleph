import {createHash,randomBytes} from 'node:crypto';
import {kvCommand} from './_platinum-progress-store.js';

const inviteLifetime=2*86400000;
const sessionLifetime=180*86400000;
const prefix='aleph:mock-browser:v1:';
const secretPattern=/^[A-Za-z0-9_-]{43}$/;
const digest=value=>createHash('sha256').update(value).digest('hex');
const inviteKey=code=>prefix+'invite:'+digest(code);
const sessionKey=token=>prefix+'session:'+digest(token);
const claim="local v=redis.call('GET',KEYS[1]); if not v then return 0 end; if cjson.decode(v).revision~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2],'KEEPTTL'); return 1";
const fail=(message,status=400)=>Object.assign(Error(message),{status});

export const mockBrowserCookie='__Host-aleph-mock-browser';

async function read(key) {
  const raw=await kvCommand(['GET',key]);
  return typeof raw==='string'?JSON.parse(raw):raw;
}

export function readBrowserCookie(header='') {
  const entry=header.split(';').map(part=>part.trim()).find(part=>part.startsWith(mockBrowserCookie+'='));
  const token=entry?.slice(mockBrowserCookie.length+1);
  return secretPattern.test(token??'')?token:null;
}

export function browserCookie(value,maxAge) {
  return `${mockBrowserCookie}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export async function createBrowserInvite(now) {
  const code=randomBytes(32).toString('base64url');
  const expiresAt=now+inviteLifetime;
  await kvCommand(['SET',inviteKey(code),JSON.stringify({revision:0,expiresAt,claimedBy:null,claimedAt:null}),
    'EX',String(inviteLifetime/1000)]);
  return {url:'/mock-prep/connect.html#code='+code,expiresAt:new Date(expiresAt).toISOString()};
}

export async function connectBrowser(code,nonce,now) {
  if(!secretPattern.test(code??'') || !/^[0-9a-f]{64}$/.test(nonce??'')) throw fail('Open a valid one-time Aleph connection link.',401);
  const id=inviteKey(code);
  const claimHash=digest(nonce);
  let grant=await read(id);
  if(!grant || grant.expiresAt<=now) throw fail('This connection link expired. Ask your mentor for a new link.',401);
  if(!grant.claimedBy){
    const next={...grant,revision:grant.revision+1,claimedBy:claimHash,claimedAt:now};
    const won=Number(await kvCommand(['EVAL',claim,1,id,String(grant.revision),JSON.stringify(next)]))===1;
    grant=won?next:await read(id);
  }
  if(!grant || grant.claimedBy!==claimHash) throw fail('This connection link was already used in another browser.',409);
  // Repeating the same claim safely returns the same session if its response was lost.
  const token=createHash('sha256').update('aleph-mock-browser\0'+code+':'+nonce).digest('base64url');
  const key=sessionKey(token);
  const expiresAt=grant.claimedAt+sessionLifetime;
  const maxAge=Math.ceil((expiresAt-now)/1000);
  const existing=await read(key);
  if(existing?.revokedAt) throw fail('This browser connection was removed. Use a new connection link.',401);
  if(!existing) await kvCommand(['SET',key,JSON.stringify({expiresAt}),'EX',String(maxAge)]);
  return {token,maxAge};
}

export async function browserConnected(token, now) {
  if(!secretPattern.test(token??'')) return false;
  const session=await read(sessionKey(token));
  return Boolean(session && !session.revokedAt && session.expiresAt>now);
}

export async function disconnectBrowser(token,now) {
  if(!secretPattern.test(token??'')) return;
  await kvCommand(['SET',sessionKey(token),JSON.stringify({expiresAt:now,revokedAt:now}),'EX',
    String(inviteLifetime/1000)]);
}
