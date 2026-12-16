class LanEvents {
  handlers = new Map();
  on(name, handler) {
    if (!this.handlers.has(name)) this.handlers.set(name, []);
    this.handlers.get(name).push(handler);
  }
  emit(name, value) {
    for (const handler of this.handlers.get(name) ?? []) handler(value);
  }
}

class LanConnection extends LanEvents {
  open = false;
  constructor(peer, remote) {
    super();
    this.peer = peer;
    this.remote = remote;
  }
  send(message) {
    if (this.open) this.peer.post('send', {remote:this.remote,message}).catch(error=>this.emit('error',error));
  }
}

window.LanPeer = class extends LanEvents {
  connections = new Map();
  queue = Promise.resolve();
  destroyed = false;
  constructor(id) {
    super();
    this.post('register',{id}).then(({token})=>{
      this.token = token;
      if (this.destroyed) { this.post('leave').catch(()=>{}); return; }
      this.stream = new EventSource('/relay/events?token='+encodeURIComponent(token));
      this.stream.onopen = ()=>this.emit('open');
      this.stream.onmessage = event=>this.receive(JSON.parse(event.data));
      this.stream.onerror = ()=>{
        if (this.destroyed) return;
        this.emit('error',new Error('房間伺服器連線中斷'));
        for (const link of this.connections.values()) {
          link.open = false;
          link.emit('close');
        }
        this.destroy();
      };
    }).catch(error=>this.emit('error',error));
  }
  post(action, values = {}) {
    const request = this.queue.then(async ()=>{
      const response = await fetch('/relay/'+action,{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({token:this.token,...values}),
      });
      const result = await response.json();
      if (!response.ok) throw Object.assign(new Error(result.error),{type:result.type});
      return result;
    });
    this.queue = request.catch(()=>{});
    return request;
  }
  connect(remote) {
    const link = new LanConnection(this,remote);
    this.connections.set(remote,link);
    this.post('connect',{remote}).catch(error=>this.emit('error',error));
    return link;
  }
  receive(event) {
    let link = this.connections.get(event.from);
    if (event.type === 'incoming') {
      link = new LanConnection(this,event.from);
      link.open = true;
      this.connections.set(event.from,link);
      this.emit('connection',link);
    } else if (event.type === 'open' && link) {
      link.open = true;
      link.emit('open');
    } else if (event.type === 'data' && link?.open) {
      link.emit('data',event.message);
    } else if (event.type === 'close' && link) {
      link.open = false;
      this.connections.delete(event.from);
      link.emit('close');
    }
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stream?.close();
    if (this.token) this.post('leave').catch(()=>{});
  }
};
