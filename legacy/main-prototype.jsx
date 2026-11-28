import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Crown, Coins, Trophy, Gift, Wallet, UserRound, Gamepad2, Home, Pause, Play, RotateCcw, ArrowLeft, Zap, Volume2, VolumeX } from 'lucide-react';
import './style.css';

const games = [
  { name: 'Coin Rush', icon: '🪙', tag: 'Arcade Runner', color: 'gold', description: 'Collect coins. Dodge obstacles. Chase your best score.' },
  { name: 'Tap Bird', icon: '🐦', tag: 'Skill', color: 'blue', description: 'Tap to fly and make it through the gates.' },
  { name: 'Puzzle Blast', icon: '🧩', tag: 'Puzzle', color: 'pink', description: 'Clear colorful blocks and build combos.' },
  { name: 'Fruit Slice', icon: '🍉', tag: 'Arcade', color: 'green', description: 'Slice fruit and avoid hazards.' },
  { name: 'Space Adventure', icon: '🚀', tag: 'Adventure', color: 'blue', description: 'Explore the stars in a future game mode.' },
  { name: 'Monster Run', icon: '👾', tag: 'Runner', color: 'green', description: 'Run, jump, and survive a monster world.' }
];

function CoinRush({ onBack }) {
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

  const start = () => { setRunning(true); setPaused(false); setLane(1); setScore(0); setCoins(0); setSeconds(60); setObjects([]); };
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

  return <div className="game-wrap">
    <header className="game-top"><button className="icon-btn" onClick={onBack}><ArrowLeft size={19}/></button><div className="brand-mini"><span className="crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><div className="balance-pill"><Coins size={20}/><strong>924.54</strong><button className="plus">+</button></div></header>
    <div className="game-title"><div className="controller">🎮</div><div><h1>Coin Rush</h1><p>Collect coins, avoid obstacles!</p></div></div>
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
    <p className="demo-note">Prototype gameplay • Demo coins only • No real-money rewards enabled</p>
  </div>
}


function TapBird({onBack}) {
 const [started,setStarted]=useState(false),[over,setOver]=useState(false),[score,setScore]=useState(0),[birdY,setBirdY]=useState(48),[velocity,setVelocity]=useState(0),[gate,setGate]=useState(0);
 const flap=()=>{if(!started||over){setStarted(true);setOver(false);setScore(0);setBirdY(48);setVelocity(-5);setGate(0);return;}setVelocity(-5.5);};
 useEffect(()=>{if(!started||over)return;const t=setInterval(()=>{setVelocity(v=>Math.min(5,v+0.55));setBirdY(y=>y+velocity);setGate(g=>{if(g>100){setScore(s=>s+1);return 0;}return g+2.2;});},60);return()=>clearInterval(t);},[started,over,velocity]);
 useEffect(()=>{if(started&&(birdY<4||birdY>91|| (gate>48&&gate<65&&birdY>35&&birdY<66))){setOver(true);setStarted(false);}},[birdY,gate,started]);
 return <div className="game-wrap"><header className="game-top"><button className="icon-btn" onClick={onBack}><ArrowLeft/></button><div className="brand-mini"><span className="crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><div className="balance-pill">🪙<strong>924.54</strong></div></header><div className="game-title"><div className="controller">🐦</div><div><h1>Tap Bird</h1><p>Tap to fly through the gates!</p></div></div><div className="stats-row"><div className="stat"><small>🏆 SCORE</small><strong>{score}</strong></div><div className="stat"><small>🎯 TARGET</small><strong>10</strong></div><div className="stat"><small>🪽 MODE</small><strong>FLY</strong></div></div><div className="bird-field" onClick={flap}><div className="bird-cloud cloud1">☁️</div><div className="bird-cloud cloud2">☁️</div><div className="bird-pipe top" style={{left:`${gate+65}%`}}></div><div className="bird-pipe bottom" style={{left:`${gate+65}%`}}></div><div className="bird-player" style={{top:`${birdY}%`}}>🐦</div><div className="bird-ground">🌿 🌳 🌿 🌳 🌿</div>{(!started||over)&&<div className="game-overlay"><div className="overlay-card"><div className="overlay-emoji">{over?'💥':'🐦'}</div><h2>{over?'Game Over!':'Tap Bird'}</h2><p>{over?`You passed ${score} gates. Tap to try again!`:'Tap the screen to flap your wings and fly between the pipes.'}</p><button className="primary-btn" onClick={flap}><Play fill="currentColor" size={16}/>{over?'Play Again':'Start Flying'}</button></div></div>}</div><div className="control-row"><button className="direction" onClick={flap}>⬆</button><div className="controls-help"><strong>TAP TO FLAP</strong><span>Keep the bird airborne</span></div><button className="direction" onClick={flap}>⬆</button></div><p className="demo-note">Playable prototype • Tap controls • Demo only</p></div>
}
function PuzzleBlast({onBack}) {
 const colors=['🟣','🟡','🔵','🟢','🔴'];const [board,setBoard]=useState(()=>Array.from({length:7},()=>Array.from({length:7},()=>colors[Math.floor(Math.random()*colors.length)])));const [score,setScore]=useState(0),[moves,setMoves]=useState(20);
 const tap=(r,c)=>{if(moves<=0)return;const col=board[r][c],seen=new Set(),stack=[[r,c]],group=[];while(stack.length){const [x,y]=stack.pop(),key=x+','+y;if(x<0||y<0||x>=7||y>=7||seen.has(key)||board[x][y]!==col)continue;seen.add(key);group.push([x,y]);stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}if(group.length<3)return;const next=board.map(row=>row.slice());group.forEach(([x,y])=>next[x][y]=null);for(let c2=0;c2<7;c2++){let vals=next.map(row=>row[c2]).filter(Boolean);while(vals.length<7)vals.unshift(colors[Math.floor(Math.random()*colors.length)]);for(let r2=0;r2<7;r2++)next[r2][c2]=vals[r2];}setBoard(next);setScore(s=>s+group.length*10+(group.length>4?50:0));setMoves(m=>m-1);};
 return <div className="game-wrap"><header className="game-top"><button className="icon-btn" onClick={onBack}><ArrowLeft/></button><div className="brand-mini"><span className="crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><div className="balance-pill">🪙<strong>924.54</strong></div></header><div className="game-title"><div className="controller">🧩</div><div><h1>Puzzle Blast</h1><p>Tap matching groups to blast blocks!</p></div></div><div className="stats-row"><div className="stat"><small>✨ SCORE</small><strong>{score}</strong></div><div className="stat"><small>👆 MOVES</small><strong>{moves}</strong></div><div className="stat"><small>🎯 GOAL</small><strong>500</strong></div></div><div className="puzzle-board">{board.map((row,r)=>row.map((v,c)=><button key={`${r}-${c}`} className="puzzle-cell" onClick={()=>tap(r,c)}>{v}</button>))}</div><div className="control-row"><div className="controls-help"><strong>HOW TO PLAY</strong><span>Tap groups of 3+ same-color blocks</span></div><button className="primary-btn puzzle-reset" onClick={()=>{setBoard(Array.from({length:7},()=>Array.from({length:7},()=>colors[Math.floor(Math.random()*colors.length)])));setScore(0);setMoves(20);}}>↻ New Puzzle</button></div><p className="demo-note">Playable puzzle • Demo scoring • No real rewards</p></div>
}

function App() {
  const [screen, setScreen] = useState('home');
  const [tab, setTab] = useState('Home');
  const [selected, setSelected] = useState(null);
  const [adminTap, setAdminTap] = useState(0);
  const [adminScreen, setAdminScreen] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminTab, setAdminTab] = useState('Overview');
  const [adminError, setAdminError] = useState('');
  const hiddenTap = () => { const next = adminTap + 1; setAdminTap(next); if (next >= 7) { setAdminTap(0); setAdminScreen(true); setPasscode(''); setAdminError(''); } window.setTimeout(() => setAdminTap(0), 1800); };
  const openGame = (g) => { setSelected(g); setScreen(g.name === 'Coin Rush' ? 'game' : g.name === 'Tap Bird' ? 'bird' : g.name === 'Puzzle Blast' ? 'puzzle' : 'coming'); };
  return <div className="app-shell"><div className="app-bg"></div>{adminScreen ? <div className="admin-screen"><button className="icon-btn" onClick={()=>{setAdminScreen(false);setAdminUnlocked(false)}}>←</button>{!adminUnlocked ? <div className="admin-login"><div className="admin-lock">🔐</div><h2>Admin Access</h2><p>Enter administrator passcode</p><input type="password" inputMode="numeric" value={passcode} onChange={e=>setPasscode(e.target.value)} placeholder="Passcode"/><button className="primary-btn" onClick={()=>{if(passcode==='123456'){setAdminUnlocked(true);setAdminError('')}else setAdminError('Incorrect passcode')}}>Unlock Dashboard</button>{adminError&&<small className="error">{adminError}</small>}<small className="demo-warning">Prototype passcode: 123456 (replace with secure server authentication before deployment)</small></div> : <><h1>Admin Dashboard</h1><p className="admin-sub">Pure Perfect Games · Demo panel</p><div className="admin-tabs">{['Overview','Players','Scores','Settings'].map(t=><button className={adminTab===t?'selected':''} onClick={()=>setAdminTab(t)}>{t}</button>)}</div>{adminTab==='Overview'?<div className="admin-cards"><div><small>PLAYERS</small><strong>1,284</strong></div><div><small>ACTIVE TODAY</small><strong>326</strong></div><div><small>TOURNAMENTS</small><strong>3</strong></div><div><small>SUPPORT MESSAGES</small><strong>12</strong></div></div>:adminTab==='Players'?<div className="admin-list"><h3>Player Management</h3>{['Player One · @playerone','TurtleKing · @turtleking','CoinMaster · @coinmaster'].map((u,i)=><div className="admin-player"><div><b>{u}</b><small>Balance: {(924.54+i*118).toFixed(2)} · Score: {1200+i*350} · Referrals: {i+2}</small></div><button onClick={()=>alert('Demo: score/balance adjustment controls are planned for secure backend integration.')}>Manage</button></div>)}</div>:adminTab==='Scores'?<div className="admin-list"><h3>Score adjustments</h3><p>Score and balance adjustment UI will connect to protected server functions in the backend stage.</p><input placeholder="Player ID"/><input placeholder="Adjustment amount (+/-)"/><input placeholder="Reason for adjustment"/><button className="primary-btn" onClick={()=>alert('Demo only — not saved yet.')}>Apply adjustment (demo)</button></div>:<div className="admin-list"><h3>Settings</h3><label>Referral reward <input defaultValue="25"/></label><label>Coin Rush reward <input defaultValue="10"/></label><p>Settings shown are demo values, not live configuration.</p></div>}<button className="secondary-btn" onClick={()=>{setAdminScreen(false);setAdminUnlocked(false)}}>Exit Admin</button></>}</div> : screen === 'game' ? <CoinRush onBack={()=>setScreen('home')}/> : screen === 'bird' ? <TapBird onBack={()=>setScreen('home')}/> : screen === 'puzzle' ? <PuzzleBlast onBack={()=>setScreen('home')}/> : screen === 'coming' ? <div className="coming"><button className="icon-btn" onClick={()=>setScreen('home')}><ArrowLeft/></button><div className="coming-icon">{selected?.icon}</div><h1>{selected?.name}</h1><p>This game is planned for a future update.</p><button className="primary-btn" onClick={()=>setScreen('home')}>Back to games</button></div> : <>
    <header className="home-header"><div className="brand" onClick={hiddenTap} style={{cursor:"pointer"}}><span className="brand-crown">👑</span><div>PURE PERFECT <b>GAMES</b></div></div><button className="notification">🔔</button></header>
    <div className="profile-card"><div className="avatar">🐢</div><div className="profile-info"><strong>Player One <span>💎</span></strong><small>Welcome back, gamer!</small></div><div className="vip"><Crown size={15}/> VIP 1</div></div>
    <div className="balance-card"><div className="balance-icon">🪙</div><div className="balance-text"><small>YOUR GAME BALANCE</small><strong>924.54</strong></div><button className="add-btn">+</button></div>
    <div className="quick-actions"><div><span>🎁</span><b>Daily Bonus</b></div><div><span>🏆</span><b>Leaderboard</b></div><div><span>👥</span><b>Refer & Earn</b></div><div><span>🛍️</span><b>Shop</b></div></div>
    <div className="hero-banner"><div className="hero-turtle">🐢</div><div className="hero-copy"><small>PLAY • COMPETE • HAVE FUN</small><h2>Game On!</h2><p>Pick a game and start your adventure.</p></div><div className="hero-spark">✨</div></div>
    <div className="section-head"><h2>Featured Games</h2><button>See all <span>›</span></button></div>
    <div className="game-grid">{games.map(g=><button className={`game-card ${g.color}`} key={g.name} onClick={()=>openGame(g)}><div className="game-art"><span>{g.icon}</span><div className="art-stars">✦ ✧ ✦</div></div><div className="game-card-info"><strong>{g.name}</strong><small>{g.tag}</small><span className="play-pill">PLAY <Play size={12} fill="currentColor"/></span></div></button>)}</div>
    <div className="mission-card"><div className="mission-icon">🎯</div><div><strong>Daily Mission</strong><p>Play any game for 3 minutes</p><div className="progress"><span style={{width:'28%'}}></span></div><small>0/3 minutes</small></div><button>GO</button></div>
    <nav className="bottom-nav">{[[Home,'Home'],[Gamepad2,'Games'],[Gift,'Rewards'],[Wallet,'Wallet'],[UserRound,'Profile']].map(([Icon,label])=><button className={tab===label?'active':''} key={label} onClick={()=>setTab(label)}><Icon size={20}/><span>{label}</span></button>)}</nav>
    </>}</div>
}

createRoot(document.getElementById('root')).render(<App/>);
