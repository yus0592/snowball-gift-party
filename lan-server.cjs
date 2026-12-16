const http = require('node:http');
const { randomUUID } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { networkInterfaces } = require('node:os');
const path = require('node:path');

const files = new Map([
  ['/','text/html; charset=utf-8'], ['/index.html','text/html; charset=utf-8'],
  ['/app.js','text/javascript; charset=utf-8'], ['/game.js','text/javascript; charset=utf-8'],
  ['/lan-peer.js','text/javascript; charset=utf-8'], ['/style.css','text/css; charset=utf-8'],
  ['/santa.png','image/png'],
]);
const peers = new Map();
const tokens = new Map();
const port = Number(process.env.PORT || 8787);

function json(response,status,data) {
  response.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
  response.end(JSON.stringify(data));
}
function notify(peer,event) {
  if (peer?.stream && !peer.stream.destroyed) peer.stream.write('data: '+JSON.stringify(event)+'\n\n');
}
function remove(peer) {
  if (tokens.get(peer.token) !== peer) return;
  tokens.delete(peer.token);
  peers.delete(peer.id);
  clearTimeout(peer.expiry);
  for (const remote of peer.links) {
    peers.get(remote)?.links.delete(peer.id);
    notify(peers.get(remote),{type:'close',from:peer.id});
  }
  peer.stream?.end();
}
async function relay(request,response,action) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 128_000) { json(response,413,{error:'Message too large'}); return; }
  }
  const data = JSON.parse(body);
  if (action === 'register') {
    const host = data.id !== undefined;
    if (host && !/^gift-party-tw-v\d+-[a-z2-9]{6}$/.test(data.id)) return json(response,400,{error:'Invalid room'});
    if (tokens.size >= 100) return json(response,503,{error:'Server full'});
    const id = host ? data.id : randomUUID();
    if (peers.has(id)) return json(response,409,{error:'Room already in use'});
    const peer = {id,host,token:randomUUID(),links:new Set()};
    peers.set(id,peer);
    tokens.set(peer.token,peer);
    peer.expiry = setTimeout(()=>remove(peer),30000);
    return json(response,200,{token:peer.token});
  }
  const peer = tokens.get(data.token);
  if (!peer) return json(response,403,{error:'Unknown connection'});
  const remote = peers.get(data.remote);
  if (action === 'connect') {
    if (peer.host || !remote?.host || !remote.stream || !peer.stream) return json(response,404,{error:'Room unavailable',type:'peer-unavailable'});
    if (peer.links.size || remote.links.size >= 25) return json(response,409,{error:'Room connection limit'});
    peer.links.add(remote.id);
    remote.links.add(peer.id);
    notify(remote,{type:'incoming',from:peer.id});
    notify(peer,{type:'open',from:remote.id});
  } else if (action === 'send') {
    if (!peer.links.has(data.remote) || !remote?.stream) return json(response,410,{error:'Connection closed'});
    notify(remote,{type:'data',from:peer.id,message:data.message});
  } else if (action === 'leave') {
    remove(peer);
  } else return json(response,404,{error:'Unknown action'});
  json(response,200,{});
}

const server = http.createServer(async (request,response)=>{
  try {
    const url = new URL(request.url,'http://localhost');
    if (request.method === 'GET' && url.pathname === '/relay/events') {
      const peer = tokens.get(url.searchParams.get('token'));
      if (!peer || peer.stream) return json(response,403,{error:'Unknown connection'});
      clearTimeout(peer.expiry);
      response.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store','X-Accel-Buffering':'no'});
      response.write(': connected\n\n');
      peer.stream = response;
      const heartbeat = setInterval(()=>response.write(': ping\n\n'),10000);
      response.on('close',()=>{ clearInterval(heartbeat); remove(peer); });
      return;
    }
    if (request.method === 'POST' && url.pathname.startsWith('/relay/') && request.headers['content-type'] === 'application/json') {
      await relay(request,response,url.pathname.slice('/relay/'.length));
      return;
    }
    const type = files.get(url.pathname);
    if (request.method !== 'GET' || !type) return json(response,404,{error:'Not found'});
    const file = url.pathname === '/' ? 'index.html' : path.basename(url.pathname);
    const content = await readFile(path.join(__dirname,file));
    response.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});
    response.end(file === 'index.html' ? content.toString().replace(
      '<script defer src="https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js"></script>',
      '<script defer src="lan-peer.js"></script>',
    ) : content);
  } catch {
    if (!response.headersSent) json(response,400,{error:'Request failed'});
    else response.end();
  }
});
server.listen(port,'0.0.0.0',()=>{
  console.log('Open the same address on the host computer and all phones:');
  for (const addresses of Object.values(networkInterfaces())) {
    for (const address of addresses) {
      if (!address.internal && address.family === 'IPv4') console.log('http://'+address.address+':'+port+'/');
    }
  }
});
