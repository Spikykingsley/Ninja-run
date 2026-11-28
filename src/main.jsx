import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Crown, Coins, Trophy, Gift, Wallet, UserRound, Gamepad2, Home, Pause, Play, RotateCcw, ArrowLeft, Zap, Volume2, VolumeX } from 'lucide-react';
import './style.css';
import { registerPlayer, loginPlayer, logoutPlayer, getCurrentPlayer } from './lib/auth.js';
import { supabase, supabaseConfigured } from './lib/supabase.js';
import { MessageCircle, Paperclip, Send } from 'lucide-react';
import ReferralPanel from './referrals/ReferralPanel.jsx';
import WithdrawalPanel from './wallet/WithdrawalPanel.jsx';

const games = [
  { name: 'Coin Rush', icon: '🪙', tag: 'TAP & EARN', color: 'gold', description: 'Collect coins and dodge obstacles in the arcade.' },
  { name: 'Tap Bird', icon: '🐦', tag: 'TAP TO WIN', color: 'blue', description: 'Tap to fly through the gates.' },
  { name: 'Puzzle Blast', icon: '🧩', tag: 'MATCH & EARN', color: 'pink', description: 'Blast matching blocks and build combos.' },
  { name: 'Turtle Run', icon: '🐢', tag: 'ENDLESS RUN', color: 'green', description: 'Run through the jungle, jump obstacles and collect coins.' }
];

function useTrustedGameSession(gameKey) {
  const [sessionId, setSessionId] = useState(null);
  const [notice, setNotice] = useState('');
  const submitted = useRef(false);
  const starting = useRef(false);
  const startSession = async () => {
    if (starting.current) return null;
    starting.current = true;
    submitted.current = false;
    setSessionId(null);
    setNotice('');
    try {
      if (!supabase) { setNotice('Sign in and connect your account to save scores.'); return null; }
      const { data, error } = await supabase.rpc('ppg_start_game', { p_game_key: gameKey });
      if (error) { setNotice(error.message?.includes('not_authenticated') ? 'Sign in to save your score and earn XP.' : `Game session unavailable: ${error.message}`); return null; }
      setSessionId(data);
      return data;
    } finally { starting.current = false; }
  };
  const submitScore = async (score) => {
    if (!sessionId || submitted.current || !supabase) return;
    submitted.current = true;
    const { data, error } = await supabase.rpc('ppg_submit_game_score', {
      p_session: sessionId, p_score: Math.max(0, Math.floor(score || 0))
    });
    if (error) setNotice(`Score was not accepted: ${error.message}`);
    else setNotice(`Score saved · +${data?.xpAwarded || 0} XP`);
  };
  return { sessionId, startSession, submitScore, notice };
}

function CoinRush({ onBack, balance = 0, title = 'Coin Rush', gameKey = 'coin-rush' }) {
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [lane, setLane] = useState(1);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [seconds, setSeconds] = useState(60);
  const [objects, setObjects] = useState([]);
  const [best, setBest] = useState(() => Number(localStorage.getItem('ppg-coinrush-best') || 0));
  const [sound, setSound] = useState(false);
  const touchStart = useRef(null);
  const { sessionId, startSession, submitScore, notice } = useTrustedGameSession(gameKey);

  const start = () => { void startSession(); setRunning(true); setPaused(false); setLane(1); setScore(0); setCoins(0); setSeconds(60); setObjects([]); };
  const move = (dir) => setLane(v => Math.max(0, Math.min(2, v + dir)));

  useEffect(() => {
    const key = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') move(-1); if (e.key === 'ArrowRight' || e.key === 'd') move(1); if (e.key === ' ' && running) setPaused(p => !p); };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [running]);

  useEffect(() => {
    if (!running || paused) return;
    const tick = setInterval(() => {
      setSeconds(t => { if (t <= 1) { setRunning(false); setPaused(false); return 0; } return t - 1; });
      setScore(s => s + 5);
      setObjects(prev => {
        const moved = prev.map(o => ({...o, y: o.y + 12})).filter(o => o.y < 100);
        const newObj = { id: Date.now() + Math.random(), lane: Math.floor(Math.random()*3), y: 0, type: Math.random() < .68 ? 'coin' : 'block' };
        return [...moved, newObj];
      });
    }, 750);
    return () => clearInterval(tick);
  }, [running, paused]);

  useEffect(() => {
    if (!running || paused) return;
    setObjects(prev => {
      const hit = prev.some(o => o.y > 76 && o.y < 96 && o.lane === lane && o.type === 'block');
      const collected = prev.filter(o => o.y > 76 && o.y < 96 && o.lane === lane && o.type === 'coin').length;
      if (hit) { setRunning(false); }
      if (collected) { setCoins(c => c + collected); setScore(s => s + collected*50); }
      return prev.filter(o => !(o.y > 76 && o.y < 96 && o.lane === lane));
    });
  }, [objects, lane, running, paused]);

  useEffect(() => { if (score > best) { setBest(score); localStorage.setItem('ppg-coinrush-best', String(score)); } }, [score, best]);

  const swipeStart = (e) => { touchStart.current = e.touches?.[0]?.clientX ?? e.clientX; };
  const swipeEnd = (e) => { if (touchStart.current == null) return; const x = e.changedTouches?.[0]?.clientX ?? e.clientX; const d = x - touchStart.current; if (Math.abs(d) > 30) move(d < 0 ? -1 : 1); touchStart.current = null; };
  const finished = !running && seconds === 0;
  const crashed = !running && seconds > 0 && score > 0;
  useEffect(() => { if (!running && sessionId && (finished || crashed)) void submitScore(score); }, [running, sessionId, finished, crashed, score]);

  return <div className="game-wrap">
    <header className="game-top"><button className="icon-btn" onClick={onBack}><ArrowLeft size={19}/></button><div className="brand-mini"><span className="crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><div className="balance-pill"><Coins size={20}/><strong>{Number(balance || 0).toFixed(2)}</strong></div></header>
    <div className="game-title"><div className="controller">🎮</div><div><h1>{title}</h1><p>{title === 'Turtle Run' ? 'Run through the jungle, dodge obstacles and collect coins!' : 'Collect coins, avoid obstacles!'}</p></div></div>
    <div className="stats-row"><div className="stat"><small>🏆 SCORE</small><strong>{score.toLocaleString()}</strong></div><div className="stat"><small>👑 BEST</small><strong>{best.toLocaleString()}</strong></div><div className="stat"><small>⏱️ TIME</small><strong>{String(seconds).padStart(2,'0')}s</strong></div></div>
    <div className="runner" onTouchStart={swipeStart} onTouchEnd={swipeEnd} onMouseDown={swipeStart} onMouseUp={swipeEnd}>
      <div className="sky-glow"></div><div className="scenery left"><div className="tree t1"></div><div className="tree t2"></div><div className="water"></div></div><div className="scenery right"><div className="tree t3"></div><div className="tree t4"></div><div className="water"></div></div>
      <div className="track"><div className="lane-line one"></div><div className="lane-line two"></div><div className="track-perspective"></div>
        {objects.map(o => <div key={o.id} className={`object ${o.type}`} style={{left:`${(o.lane+0.5)*33.33}%`,top:`${o.y}%`}}>{o.type === 'coin' ? '🪙' : '📦'}</div>)}
        <div className="player" style={{left:`${(lane+0.5)*33.33}%`}}><div className="player-shadow"></div><div className="turtle">🐢</div><div className="player-label">YOU</div></div>
      </div>
      <button className="pause-button" onClick={() => running && setPaused(p=>!p)}>{paused ? <Play/> : <Pause/>}</button>
      {!running && <div className="game-overlay"><div className="overlay-card"><div className="overlay-emoji">{finished ? '🏁' : crashed ? '💥' : '🪙'}</div><h2>{finished ? 'Time’s Up!' : crashed ? 'Oops! Try Again' : 'Ready, Player?'}</h2><p>{finished ? `You collected ${coins} coins and scored ${score} points.` : crashed ? 'You hit an obstacle. Give it another run!' : 'Swipe left or right to change lanes. Collect coins and avoid boxes.'}</p><button className="primary-btn" onClick={start}><Play size={17} fill="currentColor"/>{finished || crashed ? 'Play Again' : 'Start Game'}</button></div></div>}
      {paused && <div className="game-overlay"><div className="overlay-card"><div className="overlay-emoji">⏸️</div><h2>Game Paused</h2><p>Take a breather. Your run is waiting.</p><button className="primary-btn" onClick={() => setPaused(false)}><Play size={17} fill="currentColor"/>Resume</button><button className="secondary-btn" onClick={start}><RotateCcw size={17}/>Restart Run</button></div></div>}
    </div>
    <div className="control-row"><button className="direction" onClick={()=>move(-1)}>←</button><div className="controls-help"><strong>SWIPE TO MOVE</strong><span>or tap arrows</span></div><button className="direction" onClick={()=>move(1)}>→</button></div>
    <div className="game-foot"><div className="coin-count"><span>🪙</span><div><small>COINS THIS RUN</small><strong>{coins}</strong></div></div><button className="boost" onClick={()=>{if(running&&!paused){setScore(s=>s+100);setCoins(c=>c+2)}}}><Zap size={21} fill="currentColor"/><span><b>BOOST</b><small>+100 score · +2 coins</small></span></button><button className="sound-btn" onClick={()=>setSound(s=>!s)}>{sound?<Volume2/>:<VolumeX/>}</button></div>
    <p className="demo-note">{notice || 'Game results are saved only for signed-in players with the backend enabled.'}</p>
  </div>
}


function TapBird({onBack, balance = 0}) {
 const [started,setStarted]=useState(false),[over,setOver]=useState(false),[score,setScore]=useState(0),[birdY,setBirdY]=useState(48),[velocity,setVelocity]=useState(0),[gate,setGate]=useState(0);
 const { sessionId, startSession, submitScore, notice } = useTrustedGameSession('tap-bird');
 const flap=()=>{if(!started||over){void startSession();setStarted(true);setOver(false);setScore(0);setBirdY(48);setVelocity(-5);setGate(0);return;}setVelocity(-5.5);};
 useEffect(()=>{if(!started||over)return;const t=setInterval(()=>{setVelocity(v=>Math.min(5,v+0.55));setBirdY(y=>y+velocity);setGate(g=>{if(g>100){setScore(s=>s+1);return 0;}return g+2.2;});},60);return()=>clearInterval(t);},[started,over,velocity]);
 useEffect(()=>{if(started&&(birdY<4||birdY>91|| (gate>48&&gate<65&&birdY>35&&birdY<66))){setOver(true);setStarted(false);}},[birdY,gate,started]);
 useEffect(()=>{if(over&&sessionId)void submitScore(score);},[over,sessionId,score]);
 return <div className="game-wrap"><header className="game-top"><button className="icon-btn" onClick={onBack}><ArrowLeft/></button><div className="brand-mini"><span className="crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><div className="balance-pill">🪙<strong>{Number(balance || 0).toFixed(2)}</strong></div></header><div className="game-title"><div className="controller">🐦</div><div><h1>Tap Bird</h1><p>Tap to fly through the gates!</p></div></div><div className="stats-row"><div className="stat"><small>🏆 SCORE</small><strong>{score}</strong></div><div className="stat"><small>🎯 TARGET</small><strong>10</strong></div><div className="stat"><small>🪽 MODE</small><strong>FLY</strong></div></div><div className="bird-field" onClick={flap}><div className="bird-cloud cloud1">☁️</div><div className="bird-cloud cloud2">☁️</div><div className="bird-pipe top" style={{left:`${gate+65}%`}}></div><div className="bird-pipe bottom" style={{left:`${gate+65}%`}}></div><div className="bird-player" style={{top:`${birdY}%`}}>🐦</div><div className="bird-ground">🌿 🌳 🌿 🌳 🌿</div>{(!started||over)&&<div className="game-overlay"><div className="overlay-card"><div className="overlay-emoji">{over?'💥':'🐦'}</div><h2>{over?'Game Over!':'Tap Bird'}</h2><p>{over?`You passed ${score} gates. Tap to try again!`:'Tap the screen to flap your wings and fly between the pipes.'}</p><button className="primary-btn" onClick={flap}><Play fill="currentColor" size={16}/>{over?'Play Again':'Start Flying'}</button></div></div>}</div><div className="control-row"><button className="direction" onClick={flap}>⬆</button><div className="controls-help"><strong>TAP TO FLAP</strong><span>Keep the bird airborne</span></div><button className="direction" onClick={flap}>⬆</button></div><p className="demo-note">{notice || 'Sign in to save game results and earn XP.'}</p></div>
}
function PuzzleBlast({onBack, balance = 0}) {
 const { sessionId, startSession, submitScore, notice } = useTrustedGameSession('puzzle-blast');
 const colors=['🟣','🟡','🔵','🟢','🔴'];const [board,setBoard]=useState(()=>Array.from({length:7},()=>Array.from({length:7},()=>colors[Math.floor(Math.random()*colors.length)])));const [score,setScore]=useState(0),[moves,setMoves]=useState(20);
 const tap=(r,c)=>{if(moves<=0)return;const col=board[r][c],seen=new Set(),stack=[[r,c]],group=[];while(stack.length){const [x,y]=stack.pop(),key=x+','+y;if(x<0||y<0||x>=7||y>=7||seen.has(key)||board[x][y]!==col)continue;seen.add(key);group.push([x,y]);stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}if(group.length<3)return;if(!sessionId)void startSession();const next=board.map(row=>row.slice());group.forEach(([x,y])=>next[x][y]=null);for(let c2=0;c2<7;c2++){let vals=next.map(row=>row[c2]).filter(Boolean);while(vals.length<7)vals.unshift(colors[Math.floor(Math.random()*colors.length)]);for(let r2=0;r2<7;r2++)next[r2][c2]=vals[r2];}setBoard(next);setScore(s=>s+group.length*10+(group.length>4?50:0));setMoves(m=>m-1);};
 useEffect(()=>{if(moves===0&&sessionId)void submitScore(score);},[moves,sessionId,score]);
 return <div className="game-wrap"><header className="game-top"><button className="icon-btn" onClick={onBack}><ArrowLeft/></button><div className="brand-mini"><span className="crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><div className="balance-pill">🪙<strong>{Number(balance || 0).toFixed(2)}</strong></div></header><div className="game-title"><div className="controller">🧩</div><div><h1>Puzzle Blast</h1><p>Tap matching groups to blast blocks!</p></div></div><div className="stats-row"><div className="stat"><small>✨ SCORE</small><strong>{score}</strong></div><div className="stat"><small>👆 MOVES</small><strong>{moves}</strong></div><div className="stat"><small>🎯 GOAL</small><strong>500</strong></div></div><div className="puzzle-board">{board.map((row,r)=>row.map((v,c)=><button key={`${r}-${c}`} className="puzzle-cell" onClick={()=>tap(r,c)}>{v}</button>))}</div><div className="control-row"><div className="controls-help"><strong>HOW TO PLAY</strong><span>Tap groups of 3+ same-color blocks</span></div><button className="primary-btn puzzle-reset" onClick={()=>{void startSession();setBoard(Array.from({length:7},()=>Array.from({length:7},()=>colors[Math.floor(Math.random()*colors.length)])));setScore(0);setMoves(20);}}>↻ New Puzzle</button></div><p className="demo-note">{notice || 'Sign in to save game results and earn XP.'}</p></div>
}


function SupportScreen({ player }) {
  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const refreshThreads = async () => {
    if (!supabase || !player?.user) return;
    const { data, error } = await supabase.from('support_threads').select('id,subject,status,created_at,updated_at').eq('user_id',player.user.id).order('updated_at',{ascending:false});
    if (error) setNotice(error.message); else setThreads(data || []);
  };
  useEffect(()=>{ refreshThreads(); },[player]);
  const refreshMessages = async (threadId) => {
    if (!supabase || !threadId) return;
    const { data, error } = await supabase.from('support_messages').select('*').eq('thread_id',threadId).order('created_at',{ascending:true});
    if (error) { setNotice(error.message); return; }
    const hydrated = await Promise.all((data||[]).map(async m=>{
      if (!m.attachment_path) return m;
      const { data: signed } = await supabase.storage.from('support-attachments').createSignedUrl(m.attachment_path,3600);
      return {...m, attachment_url:signed?.signedUrl};
    }));
    setMessages(hydrated);
  };
  useEffect(()=>{
    if(!active||!supabase) return;
    refreshMessages(active);
    const channel=supabase.channel(`support-${active}`).on('postgres_changes',{event:'*',schema:'public',table:'support_messages',filter:`thread_id=eq.${active}`},()=>refreshMessages(active)).subscribe();
    const poll=setInterval(()=>refreshMessages(active),8000);
    return ()=>{supabase.removeChannel(channel);clearInterval(poll)};
  },[active]);
  const createThread = async () => {
    if(!supabase||!player?.user){setNotice('Sign in and configure Supabase to contact support.');return;}
    if(!subject.trim()){setNotice('Enter a subject first.');return;}
    setLoading(true);setNotice('');
    const {data,error}=await supabase.from('support_threads').insert({user_id:player.user.id,subject:subject.trim()}).select().single();
    setLoading(false);
    if(error){setNotice(error.message);return;}
    setSubject('');setActive(data.id);refreshThreads();
  };
  const sendMessage = async () => {
    if(!supabase||!player?.user||!active){setNotice('Sign in and open a support conversation first.');return;}
    if(!body.trim()&&!file)return;
    setLoading(true);setNotice('');let path=null,kind=null;
    if(file){
      kind=file.type.startsWith('image/')?'image':file.type.startsWith('video/')?'video':'file';
      path=`${player.user.id}/${active}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
      const {error:uploadError}=await supabase.storage.from('support-attachments').upload(path,file,{contentType:file.type,upsert:false});
      if(uploadError){setLoading(false);setNotice(uploadError.message);return;}
    }
    const {error}=await supabase.from('support_messages').insert({thread_id:active,sender_id:player.user.id,body:body.trim(),attachment_path:path,attachment_kind:kind});
    setLoading(false);
    if(error){setNotice(error.message);return;}
    setBody('');setFile(null);refreshMessages(active);refreshThreads();
  };
  return <div className="support-page">
    <div className="support-heading"><div className="support-icon"><MessageCircle/></div><div><h2>Support Center</h2><p>Contact our team. You can attach photos or videos.</p></div></div>
    {!supabaseConfigured&&<div className="support-warning">Backend setup required: configure Supabase in the environment before messages can be saved.</div>}
    {!active?<>
      <div className="support-new"><h3>Start a conversation</h3><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="What do you need help with?"/><button className="primary-btn" onClick={createThread} disabled={loading}>Create support ticket</button></div>
      <h3>Your conversations</h3>
      {threads.length===0?<div className="support-empty">No support conversations yet.</div>:threads.map(t=><button key={t.id} className="support-thread" onClick={()=>setActive(t.id)}><span className="thread-bubble">💬</span><span className="thread-copy"><b>{t.subject}</b><small>{t.status} · {new Date(t.updated_at||t.created_at).toLocaleDateString()}</small></span><span>›</span></button>)}
    </>:<>
      <button className="support-back" onClick={()=>setActive(null)}>← Back to conversations</button>
      <div className="support-thread-title">{threads.find(t=>t.id===active)?.subject||'Support conversation'}</div>
      <div className="support-messages">{messages.map(m=><div key={m.id} className={`support-message ${m.sender_id===player?.user?.id?'mine':'theirs'}`}><div>{m.body}</div>{m.attachment_url&&(m.attachment_kind==='image'?<img src={m.attachment_url} alt="Support attachment"/>:m.attachment_kind==='video'?<video controls src={m.attachment_url}/>:<a href={m.attachment_url} target="_blank" rel="noreferrer">Open attachment</a>)}<small>{new Date(m.created_at).toLocaleString()}</small></div>)}</div>
      <div className="support-compose"><textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="Write your message…"/><div className="support-compose-row"><label className="attach-btn"><Paperclip size={17}/>Attach<input type="file" accept="image/*,video/*" hidden onChange={e=>setFile(e.target.files?.[0]||null)}/></label>{file&&<small className="selected-file">{file.name}</small>}<button className="send-btn" onClick={sendMessage} disabled={loading}><Send size={16}/>{loading?'Sending':'Send'}</button></div></div>
    </>}
    {notice&&<p className="support-notice">{notice}</p>}
  </div>;
}

function AdminSupportInbox() {
  const [threads,setThreads]=useState([]); const [selected,setSelected]=useState(''); const [messages,setMessages]=useState([]); const [reply,setReply]=useState(''); const [notice,setNotice]=useState(''); const [busy,setBusy]=useState(false);
  const loadThreads=async()=>{if(!supabase){setNotice('Configure Supabase first.');return;}const {data,error}=await supabase.from('support_threads').select('id,user_id,subject,status,created_at,updated_at').order('updated_at',{ascending:false});if(error)setNotice(error.message);else setThreads(data||[]);};
  useEffect(()=>{loadThreads();},[]);
  const openThread=async(id)=>{setSelected(id);const {data,error}=await supabase.from('support_messages').select('*').eq('thread_id',id).order('created_at',{ascending:true});if(error)setNotice(error.message);else setMessages(data||[]);};
  const send=async()=>{if(!reply.trim()||!selected||!supabase)return;setBusy(true);const {data:{user}}=await supabase.auth.getUser();if(!user){setNotice('Sign in using an admin-authorized account to reply.');setBusy(false);return;}const {error}=await supabase.from('support_messages').insert({thread_id:selected,sender_id:user.id,body:reply.trim()});if(error)setNotice(error.message);else{setReply('');await openThread(selected);}setBusy(false);};
  return <div className="admin-list"><h3>Support Inbox</h3><button className="secondary-btn" onClick={loadThreads}>Refresh inbox</button>{notice&&<p className="support-notice">{notice}</p>}{threads.map(t=><button className="support-thread" key={t.id} onClick={()=>openThread(t.id)}><span className="thread-copy"><b>{t.subject}</b><small>{t.status} · user {t.user_id.slice(0,8)}…</small></span><span>›</span></button>)}{selected&&<><button className="support-back" onClick={()=>setSelected('')}>← Back to inbox</button><div className="support-messages">{messages.map(m=><div className="support-message" key={m.id}><div>{m.body}</div><small>{new Date(m.created_at).toLocaleString()}</small></div>)}</div><textarea value={reply} onChange={e=>setReply(e.target.value)} placeholder="Reply to player…"/><button className="primary-btn" disabled={busy} onClick={send}>{busy?'Sending…':'Send reply'}</button></>}</div>;
}

function AdminWithdrawals() {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const load = async () => {
    if (!supabase) return;
    setError('');
    const { data, error: queryError } = await supabase.from('ppg_withdrawal_requests')
      .select('id,user_id,amount,currency,payout_method,payout_details,status,created_at,admin_note')
      .in('status', ['pending','approved']).order('created_at', { ascending: true }).limit(200);
    if (queryError) throw queryError;
    setRows(data || []);
  };
  useEffect(() => { load().catch(e => setError(e.message || 'Could not load withdrawals.')); }, []);
  const resolve = async (row, status) => {
    let note = '';
    let paymentReference = null;
    if (status === 'rejected') { note = window.prompt('Reason for rejecting this withdrawal:') || ''; if (note.trim().length < 3) return; }
    if (status === 'paid') { paymentReference = window.prompt('Enter the verified payment transaction reference:') || ''; if (paymentReference.trim().length < 5) return; note = 'Payment verified by admin'; }
    if (status === 'approved') note = window.prompt('Optional admin note:') || '';
    setBusy(row.id); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('ppg_admin_resolve_withdrawal', {
        p_request: row.id, p_status: status, p_note: note, p_payment_reference: paymentReference
      });
      if (rpcError) throw rpcError;
      await load();
    } catch (e) { setError(e.message || 'Could not update withdrawal.'); }
    finally { setBusy(''); }
  };
  return <div className="admin-list"><div className="section-head"><h3>Withdrawal requests</h3><button onClick={()=>load().catch(e=>setError(e.message))}>Refresh</button></div>
    {error && <p className="error">{error}</p>}
    {rows.map(row=><div className="admin-withdrawal" key={row.id}>
      <b>{Number(row.amount).toLocaleString()} {row.currency} · {row.payout_method.toUpperCase()}</b>
      <small>Player: {row.user_id} · {new Date(row.created_at).toLocaleString()}</small>
      <code>{JSON.stringify(row.payout_details)}</code>
      <small>Status: {row.status}</small>
      <div className="admin-withdrawal-actions">
        {row.status==='pending' && <button disabled={busy===row.id} onClick={()=>resolve(row,'approved')}>Approve</button>}
        <button disabled={busy===row.id} onClick={()=>resolve(row,'paid')}>Mark paid</button>
        <button disabled={busy===row.id} onClick={()=>resolve(row,'rejected')}>Reject & refund</button>
      </div>
    </div>)}
    {!rows.length && !error && <p>No pending withdrawals.</p>}
    <small>Only mark a request paid after confirming the transfer. Rejection automatically refunds the reserved coins.</small>
  </div>;
}

function AdminDashboard({ onExit }) {
  const [tab, setTab] = useState('Overview');
  const [players, setPlayers] = useState([]);
  const [stats, setStats] = useState({ players: 0, games: 0, tournaments: 0, support: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const refresh = async () => {
    if (!supabase) return;
    setLoading(true); setError('');
    try {
      const [playerCount, gameCount, tournamentCount, supportCount] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('game_scores').select('id', { count: 'exact', head: true }),
        supabase.from('tournaments').select('id', { count: 'exact', head: true }),
        supabase.from('support_threads').select('id', { count: 'exact', head: true })
      ]);
      for (const result of [playerCount, gameCount, tournamentCount, supportCount]) if (result.error) throw result.error;
      setStats({ players: playerCount.count || 0, games: gameCount.count || 0, tournaments: tournamentCount.count || 0, support: supportCount.count || 0 });
      const all = []; let from = 0; const pageSize = 1000;
      while (true) {
        const { data, error: listError } = await supabase.from('profiles')
          .select('id,username,display_name,balance,score,level,xp,created_at')
          .order('created_at', { ascending: false }).range(from, from + pageSize - 1);
        if (listError) throw listError;
        all.push(...(data || []));
        if (!data || data.length < pageSize) break;
        from += pageSize;
      }
      setPlayers(all);
    } catch (e) { setError(e?.message || 'Could not load admin data.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { refresh(); }, []);

  const adjust = async (player, field) => {
    const raw = window.prompt(`Enter ${field} adjustment for ${player.display_name || player.username}. Use a negative number to subtract.`);
    if (raw === null) return;
    const delta = Number(raw);
    if (!Number.isFinite(delta) || delta === 0) { window.alert('Enter a non-zero number.'); return; }
    const reason = window.prompt('Reason for this adjustment:');
    if (!reason?.trim()) return;
    setBusyId(player.id); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('admin_adjust_player', {
        p_target_user: player.id, p_field: field, p_delta: delta, p_reason: reason.trim()
      });
      if (rpcError) throw rpcError;
      await refresh();
    } catch (e) { setError(e?.message || 'Adjustment failed.'); }
    finally { setBusyId(''); }
  };

  return <div className="admin-screen">
    <button className="icon-btn" onClick={onExit}>←</button>
    <h1>Admin Dashboard</h1><p className="admin-sub">Live player and game data</p>
    <div className="admin-tabs">{['Overview','Players','Scores','Withdrawals','Support','Settings'].map(t=><button key={t} className={tab===t?'selected':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {error && <p className="error">{error}</p>}
    {loading ? <p>Loading live admin data…</p> : tab==='Overview' ? <div className="admin-cards">
      <div><small>REGISTERED PLAYERS</small><strong>{stats.players.toLocaleString()}</strong></div>
      <div><small>GAME RECORDS</small><strong>{stats.games.toLocaleString()}</strong></div>
      <div><small>TOURNAMENTS</small><strong>{stats.tournaments.toLocaleString()}</strong></div>
      <div><small>SUPPORT TICKETS</small><strong>{stats.support.toLocaleString()}</strong></div>
    </div> : tab==='Players' || tab==='Scores' ? <div className="admin-list">
      <div className="section-head"><h3>Player Management ({players.length})</h3><button onClick={refresh}>Refresh</button></div>
      {players.map(player=><div className="admin-player" key={player.id}>
        <div><b>{player.display_name || player.username || 'Player'}</b><small>@{player.username || 'no-username'} · Balance: {Number(player.balance || 0).toFixed(2)} · Score: {Number(player.score || 0).toLocaleString()} · Level {player.level || 1}</small></div>
        <div className="admin-player-actions"><button disabled={busyId===player.id} onClick={()=>adjust(player,'balance')}>Balance ±</button><button disabled={busyId===player.id} onClick={()=>adjust(player,'score')}>Score ±</button></div>
      </div>)}
      {!players.length && <p>No player records found.</p>}
    </div> : tab==='Withdrawals' ? <AdminWithdrawals/> : tab==='Support' ? <AdminSupportInbox/> : <div className="admin-list">
      <h3>Platform settings</h3>
      <p>Ad, referral, reward, tournament and payout settings must be connected to their protected settings endpoints before they can be changed here.</p>
    </div>}
    <button className="secondary-btn" onClick={onExit}>Exit Admin</button>
  </div>;
}

function App() {
  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch((error) => console.warn('App offline support could not be enabled:', error));
    }
  }, []);
  const [screen, setScreen] = useState('home');
  const [tab, setTab] = useState('Home');
  const [selected, setSelected] = useState(null);
  const [adminTap, setAdminTap] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [authPlayer, setAuthPlayer] = useState(null);
  const [dailyState, setDailyState] = useState(null);
  const [dailyBusy, setDailyBusy] = useState(false);
  const [dailyMessage, setDailyMessage] = useState('');
  const [missionRows, setMissionRows] = useState([]);
  const [missionBusy, setMissionBusy] = useState('');
  const [missionMessage, setMissionMessage] = useState('');
  const [walletRows, setWalletRows] = useState([]);
  const [walletMessage, setWalletMessage] = useState('');
  const [progressStats, setProgressStats] = useState(null);
  const [profileProgress, setProfileProgress] = useState(null);
  const [leaderboardRows, setLeaderboardRows] = useState([]);
  const [leaderboardMessage, setLeaderboardMessage] = useState('');
  useEffect(() => { getCurrentPlayer().then(p => setAuthPlayer(p)).catch(() => {}); }, []);

  const loadRewards = async () => {
    if (!supabase || !authPlayer?.user?.id) { setDailyState(null); setMissionRows([]); return; }
    const today = new Date().toISOString().slice(0, 10);
    const [{ data: state, error: stateError }, { data: config, error: configError }, { data: missions, error: missionsError }, { data: progress, error: progressError }] = await Promise.all([
      supabase.from('ppg_daily_reward_state').select('streak,last_claim_date').eq('player_id', authPlayer.user.id).maybeSingle(),
      supabase.from('ppg_daily_reward_config').select('day_number,coins,xp').eq('enabled', true).order('day_number'),
      supabase.from('ppg_missions').select('id,title,description,target,reward_coins,reward_xp').eq('enabled', true),
      supabase.from('ppg_player_missions').select('mission_id,progress,completed_at,claimed_at').eq('player_id', authPlayer.user.id)
    ]);
    if (stateError || configError || missionsError || progressError) throw (stateError || configError || missionsError || progressError);
    const last = state?.last_claim_date || null;
    const streak = state?.streak || 0;
    const nextDay = last === today ? (streak || 1) : last === new Date(Date.now()-86400000).toISOString().slice(0,10) ? (streak >= 7 ? 1 : streak + 1) : 1;
    const reward = (config || []).find(x => x.day_number === nextDay) || (config || []).find(x => x.day_number === 1) || {coins:0,xp:0};
    setDailyState({ streak, claimedToday: last === today, reward, nextDay });
    const byId = new Map((progress || []).map(x => [x.mission_id, x]));
    setMissionRows((missions || []).map(m => ({...m, ...(byId.get(m.id) || {}), progress: byId.get(m.id)?.progress || 0})));
  };
  useEffect(() => { if (tab === 'Rewards' && authPlayer) loadRewards().catch(e => setDailyMessage(e.message || 'Could not load rewards')); }, [tab, authPlayer?.user?.id]);
  useEffect(() => {
    if (tab !== 'Profile' || !authPlayer?.user?.id || !supabase) return;
    let active = true;
    Promise.all([
      supabase.from('profiles').select('xp,level,score,balance').eq('id', authPlayer.user.id).maybeSingle(),
      supabase.from('public_leaderboard').select('id,username,display_name,score,level,score_rank').order('score_rank', { ascending: true }).limit(10)
    ]).then(([profile, leaderboard]) => {
      if (!active) return;
      if (profile.error) throw profile.error;
      if (leaderboard.error) throw leaderboard.error;
      setProfileProgress(profile.data || null);
      setLeaderboardRows(leaderboard.data || []);
      setLeaderboardMessage('');
    }).catch(e => { if (active) setLeaderboardMessage(e.message || 'Leaderboard is currently unavailable.'); });
    return () => { active = false; };
  }, [tab, authPlayer?.user?.id]);
  useEffect(() => {
    if (tab !== 'Wallet' || !authPlayer?.user?.id || !supabase) return;
    Promise.all([
      supabase.from('ppg_ledger').select('id,amount,kind,note,created_at').eq('player_id', authPlayer.user.id).order('created_at',{ascending:false}).limit(50),
      supabase.from('ppg_player_progress').select('xp,level,games_played,total_score,coins_earned').eq('player_id', authPlayer.user.id).maybeSingle()
    ]).then(([ledger,progress]) => {
      if (ledger.error) throw ledger.error; if (progress.error) throw progress.error;
      setWalletRows(ledger.data || []); setProgressStats(progress.data || null); setWalletMessage('');
    }).catch(e => setWalletMessage(e.message || 'Wallet history unavailable'));
  }, [tab, authPlayer?.user?.id]);
  const claimDaily = async () => {
    if (!authPlayer || !supabase) { setAuthOpen(true); setDailyMessage('Sign in to claim your daily reward.'); return; }
    setDailyBusy(true); setDailyMessage('');
    try { const {data,error}=await supabase.rpc('ppg_claim_daily_reward'); if(error) throw error; setDailyMessage(`Claimed day ${data.streak}: +${data.coins} coins and +${data.xp} XP.`); const p=await getCurrentPlayer(); if(p)setAuthPlayer(p); await loadRewards(); }
    catch(e) { setDailyMessage(e.message || 'Daily reward claim failed.'); } finally { setDailyBusy(false); }
  };
  const claimMissionReward = async (missionId) => {
    setMissionBusy(missionId); setMissionMessage('');
    try { const {error}=await supabase.rpc('ppg_claim_mission',{p_mission:missionId}); if(error) throw error; setMissionMessage('Mission reward claimed.'); const p=await getCurrentPlayer(); if(p)setAuthPlayer(p); await loadRewards(); }
    catch(e) { setMissionMessage(e.message || 'Mission claim failed.'); } finally { setMissionBusy(''); }
  };
  const submitAuth = async () => { setAuthBusy(true); setAuthMessage(''); try { if (authMode === 'signup') { await registerPlayer({ email: authEmail, password: authPassword, username: authUsername, displayName: authUsername }); setAuthMessage('Account created. Check your email if confirmation is enabled, then sign in.'); setAuthMode('login'); } else { await loginPlayer({ email: authEmail, password: authPassword }); const p = await getCurrentPlayer(); setAuthPlayer(p); setAuthOpen(false); setAuthMessage('Signed in successfully.'); } } catch (e) { setAuthMessage(e?.message || 'Authentication failed. Check your Supabase setup.'); } finally { setAuthBusy(false); } };
  const doLogout = async () => { try { await logoutPlayer(); setAuthPlayer(null); setAuthMessage('Signed out.'); } catch(e) { setAuthMessage(e?.message || 'Could not sign out.'); } };
  const [adminScreen, setAdminScreen] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminTab, setAdminTab] = useState('Overview');
  const [adminError, setAdminError] = useState('');
  const hiddenTap = () => { const next = adminTap + 1; setAdminTap(next); if (next >= 7) { setAdminTap(0); setAdminScreen(true); setAdminError(''); } window.setTimeout(() => setAdminTap(0), 1800); };
  const openGame = (g) => { setSelected(g); setScreen(g.name === 'Coin Rush' ? 'game' : g.name === 'Tap Bird' ? 'bird' : g.name === 'Puzzle Blast' ? 'puzzle' : g.name === 'Turtle Run' ? 'turtle' : 'coming'); };
  const returnHome = async () => { try { const latest = await getCurrentPlayer(); if (latest) setAuthPlayer(latest); } catch {} setScreen('home'); };
  return <div className="app-shell"><div className="app-bg"></div>{adminScreen ? <AdminDashboard onExit={()=>{setAdminScreen(false);setAdminUnlocked(false)}}/> : screen === 'game' ? <CoinRush balance={authPlayer?.profile?.balance ?? 0} onBack={returnHome}/> : screen === 'bird' ? <TapBird balance={authPlayer?.profile?.balance ?? 0} onBack={returnHome}/> : screen === 'puzzle' ? <PuzzleBlast balance={authPlayer?.profile?.balance ?? 0} onBack={returnHome}/> : screen === 'turtle' ? <CoinRush title="Turtle Run" gameKey="turtle-run" balance={authPlayer?.profile?.balance ?? 0} onBack={returnHome}/> : screen === 'coming' ? <div className="coming"><button className="icon-btn" onClick={()=>setScreen('home')}><ArrowLeft/></button><div className="coming-icon">{selected?.icon}</div><h1>{selected?.name}</h1><p>This game is planned for a future update.</p><button className="primary-btn" onClick={()=>setScreen('home')}>Back to games</button></div> : <>
    <header className="home-header"><div className="brand" onClick={hiddenTap} style={{cursor:"pointer"}}><span className="brand-crown">👑</span><div>PURE PERFECT <b>GAMES</b><small>ARCADE • PLAY • WIN</small></div></div><div className="header-actions"><div className="header-balance"><span>🪙</span><b>{Number(authPlayer?.profile?.balance ?? 0).toFixed(0)}</b></div><button className="notification" onClick={() => authPlayer ? doLogout() : (setAuthOpen(true),setAuthMode('login'))}>{authPlayer ? '↪' : '🔔'}</button></div></header>
    <div className="profile-card"><div className="avatar">🥷</div><div className="profile-info"><strong>{authPlayer?.profile?.display_name || authPlayer?.profile?.username || 'Guest Player'} {authPlayer && <span>✓</span>}</strong><small>{authPlayer ? authPlayer.user.email : 'Sign in to save your progress'}</small><div className="profile-level"><span>{profileProgress?.level ? `LEVEL ${profileProgress.level}` : 'LEVEL —'}</span><div className="level-track"><i style={{width:profileProgress ? '100%' : '0%'}}/></div><small>{profileProgress ? `${Number(profileProgress.xp || 0).toLocaleString()} XP` : 'XP not loaded'}</small></div></div><div className="vip"><Crown size={15}/> {authPlayer ? 'PLAYER' : 'GUEST'}</div></div>
    <div className="balance-card"><div className="balance-icon">🪙</div><div className="balance-text"><small>YOUR GAME BALANCE</small><strong>{Number(authPlayer?.profile?.balance ?? 0).toFixed(2)}</strong><span>Available rewards balance</span></div><button className="balance-action" onClick={()=>setTab('Wallet')} aria-label="Open wallet">↗</button></div>
    <div className="quick-actions"><button onClick={()=>setTab('Rewards')}><span>🎁</span><b>Daily Bonus</b></button><button onClick={()=>setTab('Profile')}><span>🏆</span><b>Leaderboard</b></button><button onClick={()=>setTab('Profile')}><span>👥</span><b>Refer & Earn</b></button><button onClick={()=>setTab('Wallet')}><span>🛍️</span><b>Shop</b></button></div>
    {tab === 'Home' ? <>
    <div className="hero-banner"><div className="hero-scene"><div className="hero-orb orb-one"></div><div className="hero-orb orb-two"></div><div className="hero-turtle" aria-label="PPG ninja mascot">🥷</div><div className="hero-platform"></div><span className="hero-coin coin-one">🪙</span><span className="hero-coin coin-two">💎</span></div><div className="hero-copy"><small>YOUR NEXT ADVENTURE STARTS HERE</small><h2>PLAY • EARN • WIN</h2><p>Jump into the arcade and collect your rewards.</p><button className="hero-play" onClick={()=>openGame(games[0])}><Play size={16} fill="currentColor"/> PLAY NOW</button></div><div className="hero-spark">✦</div></div>
    <div className="section-head"><h2>Featured Games</h2><button onClick={()=>setTab('Games')}>SEE ALL <span>›</span></button></div>
    <div className="game-grid">{games.map(g=><button className={`game-card ${g.color}`} key={g.name} onClick={()=>openGame(g)}><div className="game-art"><div className="game-art-halo"></div><span>{g.icon}</span><div className="art-stars">✦ ✧ ✦</div><div className="art-floor"></div></div><div className="game-card-info"><strong>{g.name}</strong><small>{g.tag}</small><span className="play-pill">PLAY <Play size={12} fill="currentColor"/></span></div></button>)}</div>
    <div className="mission-card"><div className="mission-icon">🎯</div><div><strong>Daily challenges</strong><p>Complete missions and collect your rewards.</p><small>Track your progress in the Rewards tab</small></div><button onClick={()=>setTab('Rewards')}>VIEW</button></div>
    </> : <div className="tab-view">{tab === 'Support' ? <SupportScreen player={authPlayer}/> : tab === 'Games' ? <><h2>🎮 Game Library</h2><p>Choose an arcade challenge. Four games are ready to play.</p><div className="tab-game-list">{games.map(g=><button key={g.name} onClick={()=>openGame(g)}><span>{g.icon}</span><b>{g.name}</b><small>{g.tag}</small></button>)}</div></> : tab === 'Rewards' ? <><h2>🎁 Rewards</h2>{!authPlayer ? <div className="feature-panel"><strong>Sign in to earn rewards</strong><p>Your daily streak and mission progress are saved to your account.</p><button className="primary-btn" onClick={()=>setAuthOpen(true)}>Sign in / Register</button></div> : <><div className="feature-panel"><strong>Daily reward · Day {dailyState?.nextDay || 1}</strong><p>{dailyState ? `${dailyState.reward.coins} coins + ${dailyState.reward.xp} XP · Current streak: ${dailyState.streak} day(s)` : 'Loading your reward…'}</p><button className="primary-btn" disabled={dailyBusy || !dailyState || dailyState.claimedToday} onClick={claimDaily}>{dailyBusy ? 'Claiming…' : dailyState?.claimedToday ? 'Claimed today' : 'Claim daily reward'}</button>{dailyMessage && <p role="status">{dailyMessage}</p>}</div><h3>🎯 Missions</h3>{missionRows.length ? missionRows.map(m=><div className="feature-panel" key={m.id}><strong>{m.title}</strong><p>{m.description}</p><div className="progress"><span style={{width:`${Math.min(100,Math.round((m.progress/Math.max(1,m.target))*100))}%`}}/></div><small>{m.progress}/{m.target} · {m.reward_coins} coins + {m.reward_xp} XP</small><p><button className="secondary-btn" disabled={!m.completed_at || !!m.claimed_at || missionBusy===m.id} onClick={()=>claimMissionReward(m.id)}>{m.claimed_at ? 'Claimed' : m.completed_at ? (missionBusy===m.id?'Claiming…':'Claim reward') : 'In progress'}</button></p></div>) : <p>Loading missions…</p>}{missionMessage && <p role="status">{missionMessage}</p>}</>}<h3>Watch Ads</h3><p>Ad providers are not connected yet. Ad rewards will remain disabled until a provider callback can be verified securely.</p></> : tab === 'Wallet' ? <><h2>🪙 Wallet</h2><div className="wallet-total"><small>YOUR BALANCE</small><strong>{Number(authPlayer?.profile?.balance ?? 0).toFixed(2)}</strong><p>{authPlayer ? 'Balance loaded from your player profile.' : 'Sign in to view your saved balance.'}</p></div>{progressStats && <div className="feature-panel"><strong>Player progress</strong><p>Level {progressStats.level} · {progressStats.xp} XP</p><p>{progressStats.games_played} games · {progressStats.total_score} total score</p></div>}<h3>Recent transactions</h3>{walletRows.length ? walletRows.map(t=><div className="feature-panel" key={t.id}><strong>{t.kind.replaceAll('_',' ')}</strong><p>{t.note || 'Wallet transaction'}</p><b>{t.amount > 0 ? '+' : ''}{Number(t.amount).toFixed(2)} coins</b><small> · {new Date(t.created_at).toLocaleString()}</small></div>) : <p>{authPlayer ? 'No wallet transactions yet.' : 'Sign in to view your transaction history.'}</p>}{walletMessage && <p role="status">{walletMessage}</p>}<WithdrawalPanel player={authPlayer} balance={authPlayer?.profile?.balance ?? 0} onBalanceUpdated={setAuthPlayer}/></> : <><h2>👤 Player Profile</h2><div className="profile-detail"><div className="avatar">🥷</div><b>{authPlayer?.profile?.display_name || authPlayer?.profile?.username || 'Guest Player'}</b><small>{authPlayer?.user?.email || 'Sign in to create your player profile'}</small><p>{profileProgress ? `Level ${profileProgress.level || 1} · ${Number(profileProgress.xp || 0).toLocaleString()} XP` : 'Player progress appears here when you sign in.'}</p><div className="profile-stats"><div><strong>{Number(profileProgress?.balance ?? authPlayer?.profile?.balance ?? 0).toLocaleString()}</strong><small>Coins</small></div><div><strong>{Number(profileProgress?.score ?? authPlayer?.profile?.score ?? 0).toLocaleString()}</strong><small>Total score</small></div></div><button className="primary-btn" onClick={()=>authPlayer?doLogout():setAuthOpen(true)}>{authPlayer?'Sign out':'Sign in / Register'}</button></div><h3>🏆 Leaderboard · Top players</h3>{leaderboardRows.length ? <ol className="leaderboard-live">{leaderboardRows.map((row,index)=><li key={row.id}><span><b>{index===0?'🥇':index===1?'🥈':index===2?'🥉':`#${index+1}`}</b> {row.display_name || row.username || 'Player'}</span><strong>{Number(row.score || 0).toLocaleString()} XP</strong></li>)}</ol> : <p className="profile-muted">{leaderboardMessage || (authPlayer ? 'Loading live leaderboard…' : 'Sign in to view player rankings.')}</p>}<h3>Referral Program</h3><ReferralPanel player={authPlayer}/></>}</div>}
    <nav className="bottom-nav">{[[Home,'Home'],[Gamepad2,'Games'],[Gift,'Rewards'],[Wallet,'Wallet'],[UserRound,'Profile'],[MessageCircle,'Support']].map(([Icon,label])=><button className={tab===label?'active':''} key={label} onClick={()=>setTab(label)}><Icon size={20}/><span>{label}</span></button>)}</nav>
    </>}
    {authOpen && <div className="auth-overlay"><div className="auth-card"><button className="auth-close" onClick={() => setAuthOpen(false)}>✕</button><div className="auth-brand">👑 PURE PERFECT GAMES</div><h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>Save your player progress when account features are connected.</p>{authMode === 'signup' && <input value={authUsername} onChange={e=>setAuthUsername(e.target.value)} placeholder="Username" autoComplete="username"/>}<input value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="Email address" type="email" autoComplete="email"/><input value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="Password (6+ characters)" type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}/><button className="primary-btn" disabled={authBusy || !authEmail || !authPassword || (authMode==='signup'&&!authUsername)} onClick={submitAuth}>{authBusy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button><button className="auth-switch" onClick={() => {setAuthMode(authMode==='login'?'signup':'login');setAuthMessage('')}}>{authMode==='login' ? 'New here? Create an account' : 'Already registered? Sign in'}</button>{authMessage && <small className="auth-message">{authMessage}</small>}<small className="auth-note">Requires Supabase URL and anon key in environment settings.</small></div></div>}
    </div>
}

createRoot(document.getElementById('root')).render(<App/>);
