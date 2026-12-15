// Room membership belongs to this tab. Codes may be shared, seat tokens never
// leave the same-origin POST body and are not embedded in links or profiles.
const sessionKey = 'volcan-cup.seat.v1';
const codePattern = /^[A-HJ-NP-Z2-9]{8}$/;
export const cleanCode = text => text.toUpperCase().replace(/[\s-]/g,'');
export const validCode = code => codePattern.test(code);
export function savedSeat() {
  try {
    const seat = JSON.parse(sessionStorage.getItem(sessionKey));
    if (validCode(seat?.code) && /^[0-9a-f]{48}$/.test(seat?.token) && seat.expires>Date.now()) return seat;
  } catch { /* A private tab can still play without refresh recovery. */ }
  return null;
}

export function roomClient(onState, onIssue, seat = null) {
  const token = seat?.token ?? Array.from(crypto.getRandomValues(new Uint8Array(24)), b=>b.toString(16).padStart(2,'0')).join('');
  let code = seat?.code;
  let stopped = false, busy = false, timer, controller, failures = 0;
  let state = null, saved = !!seat;
  function forget() {
    try {
      if (JSON.parse(sessionStorage.getItem(sessionKey))?.token===token) sessionStorage.removeItem(sessionKey);
    } catch { /* no persistent storage */ }
  }
  const post = async (action,data,signal,keepalive=false)=>{
    const response = await fetch('/api/school',{
      method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',referrerPolicy:'same-origin',
      credentials:'omit',headers:{'Content-Type':'application/json'},signal,keepalive,
      body:JSON.stringify({...data,action:'volcan-'+action,token,code})
    });
    if (!response.headers.get('Content-Type')?.includes('application/json')) throw new Error('unavailable');
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || 'unavailable');
    if (!validCode(body.code) || (code && body.code !== code) || !Number.isSafeInteger(body.turn) ||
        !['waiting','playing','bonus','done','left'].includes(body.phase)) throw new Error('unavailable');
    return body;
  };
  function poll(delay) {
    clearTimeout(timer);
    if (!stopped && !document.hidden) timer = setTimeout(()=>request('state'),delay);
  }
  function wake() {
    if (document.hidden) clearTimeout(timer);
    else if (!busy && code) poll(0);
  }
  function stop(leave=true) {
    stopped = true;
    clearTimeout(timer);
    controller?.abort();
    document.removeEventListener('visibilitychange',wake);
    window.removeEventListener('online',wake);
    window.removeEventListener('pageshow',wake);
    forget();
    if (leave && code && !['done','left'].includes(state?.phase)) post('leave',{},undefined,true).catch(()=>{});
  }
  async function request(action,data={}) {
    if (busy || stopped) return;
    clearTimeout(timer);
    busy = true;
    controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    let next, error;
    try {
      next = await post(action,data,controller.signal);
    } catch (e) {
      error = e.message;
    } finally {
      clearTimeout(timeout);
      busy = false;
    }
    if (stopped) return;
    if (!next) {
      // A join can have succeeded just before losing the response. Reuse
      // the exact same token so the second participant can reclaim the seat.
      if (action==='join' && !['full','expired','denied','invalid','code','origin','action','busy'].includes(error) && failures++ < 1)
        return request('join',data);
      // A missing acknowledgement is ambiguous. Read the server before
      // enabling input. Never manufacture success or resubmit a turn.
      const terminal = !code || ['full','expired','denied','invalid','code','origin','action','size','fighter'].includes(error)
        || (!state && !seat);
      if (terminal) stop(false);
      else poll(error==='turn' ? 30 : Math.min(10000,1000*2**Math.min(4,failures++)));
      onIssue(error,terminal);
      return;
    }
    code = next.code;
    failures = 0;
    const changed = !state || state.turn!==next.turn || state.phase!==next.phase;
    state = next;
    if (['done','left'].includes(state.phase)) stop(false);
    else {
      if (!saved) {
        try {
          sessionStorage.setItem(sessionKey,JSON.stringify({code,token,expires:state.expires}));
          saved = true;
        } catch { /* Room remains active in memory. */ }
      }
      // A player thinking about a question does not need rapid polling.
      poll(state.side===state.active ? 4500 : state.phase==='waiting' ? 1600 : 850);
    }
    onState(state,changed,saved);
  }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',wake);
  window.addEventListener('pageshow',wake);
  return {
    start(settings) {
      if (seat) return request('state');
      code = settings.code;
      return request(code?'join':'create',settings);
    },
    submit(action,data) {
      if (stopped || !state) return;
      // A read may already be on the wire when the child taps. Queue just
      // this intent for this turn. If the room moved on, discard the tap.
      const turn = state.turn;
      const send = ()=>{
        if (stopped || state.turn!==turn || state.side!==state.active) return;
        if (busy) return setTimeout(send,60);
        request(action,{turn,...data});
      };
      send();
    },
    stop,
  };
}
