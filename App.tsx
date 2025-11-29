
import React, { useState, DragEvent, useEffect, useRef, useCallback } from 'react';
import { StepCard } from './components/StepCard';
import { CodeBlock } from './components/CodeBlock';

// =================================================================================
// 0. AUDIO ENGINE (Web Audio API)
// =================================================================================
const AudioEngine = {
  ctx: null as AudioContext | null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  play(type: 'jump' | 'coin' | 'die' | 'win' | 'shoot' | 'slash' | 'spring' | 'teleport' | 'enemy_hit') {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === 'jump') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.1);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      osc.start(t);
      osc.stop(t + 0.1);
    } 
    else if (type === 'coin') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, t);
      osc.frequency.setValueAtTime(1600, t + 0.05);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
    }
    else if (type === 'die') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.linearRampToValueAtTime(50, t + 0.3);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
      osc.start(t);
      osc.stop(t + 0.3);
    }
    else if (type === 'win') {
      osc.type = 'triangle';
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const o = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        o.type = 'triangle';
        o.connect(g);
        g.connect(this.ctx!.destination);
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.1, t + i*0.1);
        g.gain.exponentialRampToValueAtTime(0.001, t + i*0.1 + 0.3);
        o.start(t + i*0.1);
        o.stop(t + i*0.1 + 0.3);
      });
    }
    else if (type === 'shoot') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      osc.start(t);
      osc.stop(t + 0.1);
    }
    else if (type === 'slash') {
      const whiteNoise = this.ctx.createBufferSource();
      const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < buffer.length; i++) data[i] = Math.random() * 2 - 1;
      whiteNoise.buffer = buffer;
      whiteNoise.connect(gain);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      whiteNoise.start(t);
    }
    else if (type === 'spring') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.linearRampToValueAtTime(600, t + 0.1); // Boing up
      osc.frequency.linearRampToValueAtTime(400, t + 0.2); // Wobble
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.3);
      osc.start(t);
      osc.stop(t + 0.3);
    }
    else if (type === 'teleport') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.linearRampToValueAtTime(800, t + 0.2);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.2);
    }
    else if (type === 'enemy_hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(10, t + 0.1);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.1);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }
};

// =================================================================================
// 1. GUIDE & MODAL COMPONENTS
// =================================================================================

const GuideContent: React.FC = () => {
  return (
    <>
      <header className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400 mb-2">
          火柴人游戏开发教练 🚀
        </h1>
        <p className="text-lg text-gray-400">
          现在是动作闯关版！增加了武器、新敌人和机关！
        </p>
      </header>
      <main>
        <StepCard step="一" title="操作指南 (已更新)" emoji="🎮">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-bold text-yellow-400 mb-2">基础移动</h3>
                <ul className="text-sm space-y-2 text-gray-300">
                  <li>⬅️ ➡️ <strong>左右箭头</strong>: 移动</li>
                  <li>⬆️ <strong>上箭头</strong>: 跳跃</li>
                  <li>⌨️ <strong>Y 键</strong>: 切换 编辑/游玩 模式</li>
                </ul>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-bold text-red-400 mb-2">战斗与互动</h3>
                <ul className="text-sm space-y-2 text-gray-300">
                  <li>捡到 🔪 或 🔫 后...</li>
                  <li>␣ <strong>空格键 (Space)</strong>: 攻击！</li>
                  <li>⏫ <strong>弹簧</strong>: 踩上去会起飞</li>
                  <li>🌀 <strong>传送门</strong>: 瞬间移动</li>
                </ul>
              </div>
            </div>
          </StepCard>

          <StepCard step="二" title="新道具介绍" emoji="📦">
             <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm text-gray-300">
                <CodeBlock title="🦸‍♂️ 武器系统" color="blue">
                   <p><strong>大刀 (Sword):</strong> 近战王者，按空格挥砍。</p>
                   <p><strong>手枪 (Gun):</strong> 远程射击，按空格发射子弹。</p>
                </CodeBlock>
                <CodeBlock title="👾 新敌人" color="red">
                   <p><strong>蝙蝠 (Bat):</strong> 在空中飞舞，不会掉下来。</p>
                   <p><strong>史莱姆 (Slime):</strong> 会突然跳起来，小心它的头顶！</p>
                </CodeBlock>
             </div>
          </StepCard>
      </main>
    </>
  );
};

const ModalBase: React.FC<{ isOpen: boolean; onClose: () => void; children: React.ReactNode; title?: string }> = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative border border-gray-600" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white text-3xl font-bold">&times;</button>
        {title && <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>}
        {children}
      </div>
    </div>
  );
};

// =================================================================================
// 2. GAME ASSETS & CONSTANTS
// =================================================================================

const PALETTE_ITEMS = [
    'player', 'platform', 'goal', 'coin', 'spike', 
    'enemy', 'enemy_flying', 'enemy_jumper', 
    'spring', 'portal', 
    'pickup_sword', 'pickup_gun'
] as const;

type GameObjectType = typeof PALETTE_ITEMS[number];

interface GameObject {
  id: number;
  type: GameObjectType;
  x: number;
  y: number;
  facingLeft?: boolean; 
}

interface Projectile {
    id: number;
    x: number;
    y: number;
    vx: number;
    life: number; // Frames to live
}

interface SavedLevel {
    id: string;
    name: string;
    timestamp: number;
    objects: GameObject[];
}

const STORAGE_KEY = 'STICKMAN_MAKER_SAVES_V1';

// Actual sizes in the game
const OBJECT_DIMS: Record<GameObjectType, { w: number, h: number }> = {
  player: { w: 32, h: 48 },
  platform: { w: 96, h: 32 },
  enemy: { w: 32, h: 32 },
  enemy_flying: { w: 32, h: 32 },
  enemy_jumper: { w: 32, h: 32 },
  spike: { w: 32, h: 32 },
  coin: { w: 32, h: 32 },
  goal: { w: 32, h: 48 },
  spring: { w: 32, h: 32 },
  portal: { w: 32, h: 64 },
  pickup_sword: { w: 32, h: 32 },
  pickup_gun: { w: 32, h: 32 },
};

const GRID_SIZE = 32;
const LEVEL_WIDTH = 4000; 

const PHYSICS = {
  gravity: 0.6,
  jumpForce: -12,
  moveSpeed: 5,
  enemySpeed: 2,
};

// Component to render the visual of an object
const GameObjectDisplay: React.FC<{ type: GameObjectType, isPalette?: boolean, facingLeft?: boolean, weapon?: string }> = ({ type, isPalette, facingLeft, weapon }) => {
  const dims = OBJECT_DIMS[type];
  
  const style: React.CSSProperties = isPalette ? {
      width: `${dims.w}px`,
      height: `${dims.h}px`,
      transform: 'scale(0.6)', 
      transformOrigin: 'center center',
      position: 'absolute', 
      top: '50%',
      left: '50%',
      marginTop: `-${dims.h/2}px`,
      marginLeft: `-${dims.w/2}px`,
  } : { 
    width: `${dims.w}px`, 
    height: `${dims.h}px`,
    position: 'absolute',
    transform: facingLeft ? 'scaleX(-1)' : 'none', 
    transition: 'transform 0.1s', 
  };

  const renderContent = () => {
    switch (type) {
      case 'player':
        return (
          <div className="flex flex-col items-center justify-center relative w-full h-full">
            <div className="w-4 h-4 rounded-full bg-gray-200 z-10 relative">
                 {/* Bandana/Headband if armed */}
                 {weapon !== 'none' && <div className="absolute -top-1 w-full h-1 bg-red-500"></div>}
            </div>
            <div className="w-1 h-6 bg-gray-200 relative z-0">
               {/* Arms */}
               <div className={`absolute top-2 -left-3 w-7 h-1 ${weapon !== 'none' ? 'bg-yellow-400' : 'bg-gray-200'}`}></div>
               {/* Weapon visual */}
               {weapon === 'sword' && (
                   <div className="absolute top-0 -right-4 w-8 h-2 bg-gray-300 border border-gray-500 origin-left -rotate-45"></div>
               )}
               {weapon === 'gun' && (
                   <div className="absolute top-1 -right-3 w-4 h-2 bg-black"></div>
               )}
            </div>
            {/* Legs */}
            <div className="absolute bottom-0 w-full flex justify-center">
               <div className="w-1 h-4 bg-gray-200 transform -rotate-12 origin-top"></div>
               <div className="w-1 h-4 bg-gray-200 transform rotate-12 origin-top"></div>
            </div>
          </div>
        );
      case 'platform':
        return <div className="w-full h-full bg-amber-700 border-2 border-amber-900 rounded-sm shadow-sm box-border relative">
             <div className="absolute top-0 left-0 w-full h-1 bg-green-800 opacity-50"></div>
        </div>;
      case 'enemy': // Red Walker
        return (
          <div className="w-full h-full bg-red-600 rounded-full border-2 border-red-800 flex items-center justify-center shadow-lg box-border">
            <div className="space-x-1 flex relative top-[-2px]">
               <div className="w-3 h-3 bg-white rounded-full flex items-center justify-center"><div className="w-1 h-1 bg-black rounded-full ml-1"></div></div>
               <div className="w-3 h-3 bg-white rounded-full flex items-center justify-center"><div className="w-1 h-1 bg-black rounded-full ml-1"></div></div>
            </div>
          </div>
        );
      case 'enemy_flying': // Bat
        return (
            <div className="w-full h-full relative flex items-center justify-center animate-bounce">
                <div className="w-4 h-4 bg-purple-700 rounded-full z-10"></div>
                <div className="absolute w-8 h-4 bg-purple-900 -z-0 rounded-full top-1"></div>
                <div className="absolute -top-2 w-full text-center text-[8px] text-white">🦇</div>
            </div>
        );
      case 'enemy_jumper': // Slime
        return (
            <div className="w-full h-full flex items-end justify-center">
                <div className="w-6 h-5 bg-green-500 rounded-t-full border-2 border-green-700 opacity-90">
                    <div className="flex justify-center space-x-1 mt-1">
                         <div className="w-1 h-1 bg-black rounded-full"></div>
                         <div className="w-1 h-1 bg-black rounded-full"></div>
                    </div>
                </div>
            </div>
        );
      case 'spike':
         return (
          <div className="w-full h-full flex items-end justify-center">
            <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-b-[32px] border-b-gray-400"></div>
          </div>
        );
      case 'coin':
        return (
          <div className="w-full h-full flex items-center justify-center animate-pulse">
             <div className="w-6 h-6 bg-yellow-400 rounded-full border-2 border-yellow-600 shadow-[0_0_10px_rgba(250,204,21,0.8)] flex items-center justify-center font-bold text-yellow-900 text-xs">$</div>
          </div>
        );
      case 'goal':
        return (
          <div className="w-full h-full flex relative">
            <div className="w-1 h-full bg-gray-400 ml-1"></div>
            <div className="w-6 h-5 bg-green-500 absolute top-1 left-1.5 animate-pulse"></div>
          </div>
        );
      case 'spring':
          return (
              <div className="w-full h-full flex flex-col justify-end items-center">
                  <div className="w-6 h-2 bg-orange-500 mb-1"></div>
                  <div className="w-4 h-4 border-2 border-gray-400 rounded-full"></div>
                  <div className="w-8 h-2 bg-gray-700"></div>
              </div>
          );
      case 'portal':
          return (
              <div className="w-full h-full rounded-full border-4 border-cyan-400 bg-black animate-spin-slow shadow-[0_0_15px_rgba(34,211,238,0.5)] flex items-center justify-center">
                  <div className="w-4 h-4 bg-cyan-200 rounded-full blur-sm"></div>
              </div>
          );
      case 'pickup_sword':
          return <div className="text-2xl filter drop-shadow-md">⚔️</div>;
      case 'pickup_gun':
          return <div className="text-2xl filter drop-shadow-md">🔫</div>;
      default:
        return null;
    }
  };

  return (
      <div style={style} className={isPalette ? 'pointer-events-none' : ''}>
          {renderContent()}
      </div>
  );
};

// =================================================================================
// 3. MAIN APP & LOGIC
// =================================================================================

export default function App() {
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  
  const [mode, setMode] = useState<'edit' | 'play'>('edit');
  const [objects, setObjects] = useState<GameObject[]>([]);
  const [levelSnapshot, setLevelSnapshot] = useState<GameObject[]>([]);
  
  const [score, setScore] = useState(0);
  const [gameMessage, setGameMessage] = useState<string | null>(null);
  const [cameraX, setCameraX] = useState(0);
  
  // Storage State
  const [saveName, setSaveName] = useState('');
  const [savedGames, setSavedGames] = useState<SavedLevel[]>([]);

  // Player Physics & Combat State
  const playerRef = useRef<{ 
      x: number, y: number, vx: number, vy: number, 
      onGround: boolean, facingLeft: boolean,
      weapon: 'none' | 'sword' | 'gun',
      lastAttackTime: number,
      isAttacking: boolean 
  }>({ 
      x: 0, y: 0, vx: 0, vy: 0, 
      onGround: false, facingLeft: false, 
      weapon: 'none', lastAttackTime: 0, isAttacking: false
  });

  const enemyStatesRef = useRef<Map<number, { vx: number, vy: number, startY: number, timer: number }>>(new Map());
  const projectilesRef = useRef<Projectile[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]); 

  const keysRef = useRef<{ [key: string]: boolean }>({});
  const requestRef = useRef<number>(0);
  const objectsRef = useRef<GameObject[]>([]); 
  const canvasRef = useRef<HTMLDivElement>(null);
  const lastTeleportTimeRef = useRef(0);

  useEffect(() => {
    objectsRef.current = objects;
  }, [objects]);

  // --- Load Saves from LocalStorage ---
  useEffect(() => {
      try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
              setSavedGames(JSON.parse(raw));
          }
      } catch (e) {
          console.error("Failed to load saves", e);
      }
  }, []);

  // --- Keyboard Listeners ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { 
        // Prevent browser scrolling/default actions for game keys
        if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }

        keysRef.current[e.code] = true; 
        // Mode Switch on Y key
        if (e.code === 'KeyY') {
            setMode(prev => prev === 'edit' ? 'play' : 'edit');
        }
    };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // --- Drag and Drop ---
  const handleDragStart = (e: React.DragEvent, type: GameObjectType) => {
    e.dataTransfer.setData('text/plain', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    if (mode === 'play') return; 

    const type = e.dataTransfer.getData('text/plain') as GameObjectType;
    if (!type || !OBJECT_DIMS[type]) return;

    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scrollLeft = canvasRef.current.scrollLeft;
    
    const rawX = e.clientX - rect.left + scrollLeft;
    const rawY = e.clientY - rect.top;

    const dims = OBJECT_DIMS[type];
    const snappedX = Math.round((rawX - dims.w / 2) / GRID_SIZE) * GRID_SIZE;
    const snappedY = Math.round((rawY - dims.h / 2) / GRID_SIZE) * GRID_SIZE;

    const newObj: GameObject = {
      id: Date.now(),
      type,
      x: snappedX,
      y: snappedY,
    };

    if (type === 'player') {
       setObjects(prev => [...prev.filter(o => o.type !== 'player'), newObj]);
    } else {
       setObjects(prev => [...prev, newObj]);
    }
  };

  const handleDeleteObject = (id: number) => {
      if (mode === 'play') return;
      setObjects(prev => prev.filter(o => o.id !== id));
  };

  // --- Save / Load Handlers ---
  const saveGame = () => {
      if (!saveName.trim()) {
          alert("请输入关卡名称！");
          return;
      }
      const newSave: SavedLevel = {
          id: Date.now().toString(),
          name: saveName,
          timestamp: Date.now(),
          objects: objects
      };
      const newSaves = [newSave, ...savedGames];
      setSavedGames(newSaves);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSaves));
      setIsSaveModalOpen(false);
      setSaveName('');
      alert("✅ 保存成功！");
  };

  const loadGame = (save: SavedLevel) => {
      if(objects.length > 0 && !confirm("加载将会覆盖当前画板，确定吗？")) {
          return;
      }
      setObjects(save.objects);
      setMode('edit');
      setIsLoadModalOpen(false);
  };

  const deleteSave = (id: string) => {
      if(!confirm("确定要删除这个存档吗？")) return;
      const newSaves = savedGames.filter(s => s.id !== id);
      setSavedGames(newSaves);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSaves));
  };

  // --- Game Loop ---
  const gameLoop = useCallback(() => {
    if (mode !== 'play') return;
    if (gameMessage) {
       requestRef.current = requestAnimationFrame(gameLoop);
       return; 
    }

    const player = playerRef.current;
    let currentObjs = [...objectsRef.current]; 
    const now = Date.now();

    // ================== 1. PLAYER INPUT & PHYSICS ==================
    if (keysRef.current['ArrowRight']) {
        player.vx = PHYSICS.moveSpeed;
        player.facingLeft = false;
    } else if (keysRef.current['ArrowLeft']) {
        player.vx = -PHYSICS.moveSpeed;
        player.facingLeft = true;
    } else {
        player.vx = 0;
    }

    if (keysRef.current['ArrowUp'] && player.onGround) {
        player.vy = PHYSICS.jumpForce;
        player.onGround = false;
        AudioEngine.play('jump');
    }

    // ATTACK LOGIC (Space)
    if (keysRef.current['Space'] && player.weapon !== 'none' && now - player.lastAttackTime > 500) {
        player.lastAttackTime = now;
        player.isAttacking = true;
        
        if (player.weapon === 'gun') {
            AudioEngine.play('shoot');
            // Spawn Projectile
            const bulletY = player.y + 20;
            const bulletX = player.facingLeft ? player.x - 10 : player.x + OBJECT_DIMS.player.w + 10;
            const bulletVx = player.facingLeft ? -10 : 10;
            projectilesRef.current.push({
                id: now, x: bulletX, y: bulletY, vx: bulletVx, life: 60
            });
        } else if (player.weapon === 'sword') {
            AudioEngine.play('slash');
            // Melee Hitbox check immediately
            const attackRange = 60;
            const attackRect = {
                x: player.facingLeft ? player.x - attackRange : player.x + OBJECT_DIMS.player.w,
                y: player.y,
                w: attackRange,
                h: OBJECT_DIMS.player.h
            };
            
            // Check enemies in range
            const hitEnemies = currentObjs.filter(o => 
                (o.type.startsWith('enemy')) && 
                checkCollision(attackRect, { x: o.x, y: o.y, w: OBJECT_DIMS[o.type].w, h: OBJECT_DIMS[o.type].h })
            );
            
            if (hitEnemies.length > 0) {
                AudioEngine.play('enemy_hit');
                currentObjs = currentObjs.filter(o => !hitEnemies.includes(o));
            }
        }
        
        // Reset attack visual after short delay
        setTimeout(() => { playerRef.current.isAttacking = false; }, 200);
    }

    player.vy += PHYSICS.gravity;
    player.x += player.vx;
    player.y += player.vy;

    if (player.y > 800) {
        AudioEngine.play('die');
        resetPlayer();
        return; 
    }

    // AABB Collision Helper
    function checkCollision(r1: any, r2: any) {
        return (r1.x < r2.x + r2.w && r1.x + r1.w > r2.x &&
                r1.y < r2.y + r2.h && r1.y + r1.h > r2.y);
    }

    // ================== 2. PROJECTILES LOOP ==================
    let activeProjectiles = projectilesRef.current;
    if (activeProjectiles.length > 0) {
        activeProjectiles = activeProjectiles.filter(p => {
            p.x += p.vx;
            p.life--;
            if (p.life <= 0) return false;

            // Check walls
            const hitWall = currentObjs.some(o => o.type === 'platform' && checkCollision({x:p.x, y:p.y, w:8, h:8}, {x:o.x, y:o.y, w:OBJECT_DIMS.platform.w, h:OBJECT_DIMS.platform.h}));
            if (hitWall) return false;

            // Check enemies
            const hitEnemy = currentObjs.find(o => o.type.startsWith('enemy') && checkCollision({x:p.x, y:p.y, w:8, h:8}, {x:o.x, y:o.y, w:OBJECT_DIMS[o.type].w, h:OBJECT_DIMS[o.type].h}));
            if (hitEnemy) {
                AudioEngine.play('enemy_hit');
                currentObjs = currentObjs.filter(obj => obj.id !== hitEnemy.id);
                return false;
            }

            return true;
        });
        projectilesRef.current = activeProjectiles;
    }

    // ================== 3. ENEMY AI LOOP ==================
    currentObjs = currentObjs.map(obj => {
        if (!obj.type.startsWith('enemy')) return obj;

        let aiState = enemyStatesRef.current.get(obj.id);
        if (!aiState) {
            aiState = { vx: PHYSICS.enemySpeed, vy: 0, startY: obj.y, timer: Math.random() * 100 };
            enemyStatesRef.current.set(obj.id, aiState);
        }

        let newX = obj.x;
        let newY = obj.y;

        // --- TYPE SPECIFIC AI ---
        if (obj.type === 'enemy_flying') {
            // Patrol X + Sine Y
            newX += aiState.vx;
            aiState.timer += 0.1;
            newY = aiState.startY + Math.sin(aiState.timer) * 50; // Fly up and down
            
            // Wall bounce
            if (newX <= 0 || newX >= LEVEL_WIDTH - OBJECT_DIMS.enemy.w) aiState.vx *= -1;
        } 
        else if (obj.type === 'enemy_jumper') {
            // Jump periodically
            aiState.timer++;
            if (aiState.timer > 120 && Math.abs(obj.y - aiState.startY) < 5) { // Every 2s approx
                aiState.vy = -10;
                aiState.timer = 0;
            }
            aiState.vy += PHYSICS.gravity;
            newY += aiState.vy;
            
            // Ground floor (simple check against startY for simplicity in this toy engine)
            if (newY > aiState.startY) {
                newY = aiState.startY;
                aiState.vy = 0;
            }
        }
        else {
            // Standard Enemy (Red Walker)
            newX += aiState.vx;
            // Wall bounce
            if (newX <= 0 || newX >= LEVEL_WIDTH - OBJECT_DIMS.enemy.w) {
                 aiState.vx *= -1;
                 newX = obj.x + aiState.vx;
            }
            // Ledge Check
            const lookAheadX = newX + (OBJECT_DIMS.enemy.w / 2) + (aiState.vx > 0 ? 20 : -20);
            const lookAheadY = obj.y + OBJECT_DIMS.enemy.h + 5;
            const hasGround = currentObjs.some(o => 
                o.type === 'platform' && 
                lookAheadX >= o.x && lookAheadX <= o.x + OBJECT_DIMS.platform.w &&
                lookAheadY >= o.y && lookAheadY <= o.y + OBJECT_DIMS.platform.h
            );
            if (!hasGround) {
                aiState.vx *= -1;
                newX = obj.x;
            }
        }

        // Update Ref
        enemyStatesRef.current.set(obj.id, aiState);
        
        return { 
            ...obj, 
            x: newX, 
            y: newY,
            facingLeft: aiState.vx < 0 
        };
    });

    // ================== 4. PLAYER COLLISION ==================
    let onGround = false;
    const pRect = { x: player.x, y: player.y, w: OBJECT_DIMS.player.w, h: OBJECT_DIMS.player.h };
    const finalObjsForNextFrame: GameObject[] = [];

    for (const obj of currentObjs) {
        if (obj.type === 'player') continue; 
        const oRect = { x: obj.x, y: obj.y, w: OBJECT_DIMS[obj.type].w, h: OBJECT_DIMS[obj.type].h };

        if (checkCollision(pRect, oRect)) {
            // Platform
            if (obj.type === 'platform') {
                const previousY = player.y - player.vy;
                if (player.vy >= 0 && previousY + pRect.h <= oRect.y + 15) {
                    player.y = oRect.y - pRect.h;
                    player.vy = 0;
                    onGround = true;
                }
            } 
            // Enemies & Spikes
            else if (obj.type.startsWith('enemy') || obj.type === 'spike') {
                AudioEngine.play('die');
                setGameMessage("❌ 挑战失败！");
                resetPlayer();
                return;
            }
            // Props
            else if (obj.type === 'spring') {
                if (player.vy > 0) { // Only trigger if falling onto it
                    AudioEngine.play('spring');
                    player.vy = -22; // SUPER JUMP
                    onGround = false;
                }
            }
            else if (obj.type === 'portal') {
                if (now - lastTeleportTimeRef.current > 2000) { // 2s Cooldown
                    const otherPortal = currentObjs.find(o => o.type === 'portal' && o.id !== obj.id);
                    if (otherPortal) {
                        AudioEngine.play('teleport');
                        player.x = otherPortal.x;
                        player.y = otherPortal.y;
                        lastTeleportTimeRef.current = now;
                    }
                }
            }
            // Pickups
            else if (obj.type === 'pickup_sword') {
                AudioEngine.play('coin');
                player.weapon = 'sword';
                continue; // Consumed
            }
            else if (obj.type === 'pickup_gun') {
                AudioEngine.play('coin');
                player.weapon = 'gun';
                continue; // Consumed
            }
            // Win
            else if (obj.type === 'goal') {
                AudioEngine.play('win');
                setGameMessage("🏆 挑战成功！");
                return;
            }
            // Coin
            else if (obj.type === 'coin') {
                AudioEngine.play('coin');
                setScore(s => s + 10);
                continue; // Remove coin
            }
        }
        finalObjsForNextFrame.push(obj);
    }

    player.onGround = onGround;

    // Camera
    const viewportWidth = canvasRef.current?.clientWidth || 800;
    const centerLine = viewportWidth / 2;
    let newCameraX = player.x > centerLine ? player.x - centerLine : 0;
    newCameraX = Math.max(0, Math.min(newCameraX, LEVEL_WIDTH - viewportWidth));
    setCameraX(newCameraX);

    // Sync React State
    setProjectiles([...projectilesRef.current]); // Force render projectiles
    setObjects(prev => {
        const p = prev.find(o => o.type === 'player');
        const updatedPlayer = p ? { ...p, x: player.x, y: player.y, facingLeft: player.facingLeft } : null;
        if (updatedPlayer) return [...finalObjsForNextFrame, updatedPlayer];
        return finalObjsForNextFrame;
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [mode, gameMessage]);

  // --- Reset ---
  const resetPlayer = () => {
      const spawnP = levelSnapshot.find(o => o.type === 'player');
      if (spawnP) {
          playerRef.current = { 
              x: spawnP.x, y: spawnP.y, vx: 0, vy: 0, 
              onGround: false, facingLeft: false,
              weapon: 'none', lastAttackTime: 0, isAttacking: false 
          };
          projectilesRef.current = [];
          setProjectiles([]);
          setCameraX(0); 
      } else {
          setMode('edit'); 
      }
  };

  // --- Mode Switching ---
  useEffect(() => {
    if (mode === 'play') {
        const p = objects.find(o => o.type === 'player');
        if (!p) {
            alert("请先拖入一个火柴人 (Player)！");
            setMode('edit');
            return;
        }
        
        AudioEngine.init();
        setLevelSnapshot(objects);
        playerRef.current = { 
            x: p.x, y: p.y, vx: 0, vy: 0, 
            onGround: false, facingLeft: false,
            weapon: 'none', lastAttackTime: 0, isAttacking: false
        };
        enemyStatesRef.current.clear();
        projectilesRef.current = [];
        setGameMessage(null);
        requestRef.current = requestAnimationFrame(gameLoop);
    } else {
        if (levelSnapshot.length > 0) {
            setObjects(levelSnapshot);
        }
        setScore(0);
        setCameraX(0);
        setGameMessage(null);
        setProjectiles([]);
        cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [mode]); 

  // Fix stale closure
  useEffect(() => {
      if (mode === 'play') {
           cancelAnimationFrame(requestRef.current);
           requestRef.current = requestAnimationFrame(gameLoop);
      }
  }, [gameLoop, mode]);


  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white overflow-hidden font-sans">
      <ModalBase isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} title="">
          <GuideContent />
      </ModalBase>

      {/* SAVE MODAL */}
      <ModalBase isOpen={isSaveModalOpen} onClose={() => setIsSaveModalOpen(false)} title="💾 保存关卡">
          <div className="space-y-4">
              <p className="text-gray-300">给你的关卡起个名字：</p>
              <input 
                  type="text" 
                  value={saveName} 
                  onChange={e => setSaveName(e.target.value)}
                  placeholder="例如：超级难的第3关"
                  className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white focus:outline-none focus:border-cyan-400"
                  autoFocus
              />
              <div className="flex justify-end space-x-2">
                  <button onClick={() => setIsSaveModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white">取消</button>
                  <button onClick={saveGame} className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded text-white font-bold">确定保存</button>
              </div>
          </div>
      </ModalBase>

      {/* LOAD MODAL */}
      <ModalBase isOpen={isLoadModalOpen} onClose={() => setIsLoadModalOpen(false)} title="📂 读取关卡">
          {savedGames.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                  还没有保存的关卡哦。
              </div>
          ) : (
              <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {savedGames.map(save => (
                      <div key={save.id} className="bg-gray-700 p-3 rounded flex justify-between items-center group hover:bg-gray-600">
                          <div>
                              <div className="font-bold text-white">{save.name}</div>
                              <div className="text-xs text-gray-400">{new Date(save.timestamp).toLocaleString()} • {save.objects.length} Objects</div>
                          </div>
                          <div className="space-x-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                              <button onClick={() => loadGame(save)} className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 py-1 rounded">
                                  ▶️ 读取
                              </button>
                              <button onClick={() => deleteSave(save.id)} className="bg-red-600 hover:bg-red-500 text-white text-xs px-3 py-1 rounded">
                                  🗑️ 删除
                              </button>
                          </div>
                      </div>
                  ))}
              </div>
          )}
      </ModalBase>

      {/* TOP BAR */}
      <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6 shrink-0 z-20 shadow-lg relative">
         <div className="flex items-center space-x-4">
             <div className="flex flex-col">
                <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    Stickman Maker
                </span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest -mt-1">Pro Action Engine</span>
             </div>
         </div>

         <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
            <div className={`px-4 py-1 rounded-full text-sm font-bold border transition-colors ${
                mode === 'edit' ? 'bg-blue-900/30 border-blue-500 text-blue-300' : 'bg-green-900/30 border-green-500 text-green-300'
            }`}>
                {mode === 'edit' ? '🛠️ 设计模式 (按 Y 切换)' : '🎮 战斗模式 (按 Y 切换)'}
            </div>
            
            {mode === 'play' && (
                 <div className="flex items-center space-x-2 bg-black/50 px-4 py-1 rounded-full border border-yellow-500/50">
                     <span className="text-yellow-400">💰</span>
                     <span className="font-mono font-bold text-xl text-yellow-100">{score}</span>
                     {/* Weapon UI */}
                     {playerRef.current.weapon !== 'none' && (
                         <div className="ml-4 pl-4 border-l border-gray-600 text-cyan-400 flex items-center">
                             <span className="text-xs mr-2">WEAPON:</span>
                             <span className="text-xl">{playerRef.current.weapon === 'sword' ? '⚔️' : '🔫'}</span>
                         </div>
                     )}
                 </div>
             )}
         </div>

         <div className="flex items-center space-x-3">
             <button 
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setMode(m => m === 'edit' ? 'play' : 'edit')}
                className={`flex items-center px-5 py-2 rounded-lg font-bold transition-all shadow-lg transform active:scale-95 ${
                    mode === 'edit' ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'
                }`}
             >
                {mode === 'edit' ? '▶️ 开始 (Y)' : '⏹ 停止 (Y)'}
             </button>
             <div className="h-6 w-px bg-gray-600 mx-2"></div>
             
             {/* SAVE / LOAD */}
             <button 
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setIsSaveModalOpen(true)}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 border border-gray-600"
                title="保存关卡"
             >
                💾
             </button>
             <button 
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setIsLoadModalOpen(true)}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 border border-gray-600"
                title="读取存档"
             >
                📂
             </button>

             <button 
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                    if(confirm("确定要清空画板吗？")) {
                        setObjects([]);
                        setMode('edit');
                        setLevelSnapshot([]);
                        setScore(0);
                    }
                }}
                className="p-2 bg-gray-700 hover:bg-red-500/20 hover:text-red-400 rounded-md text-gray-300"
                title="清空画板"
             >
                🗑️
             </button>
             <button 
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setIsGuideOpen(true)} 
                className="px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-md text-sm font-semibold shadow-md"
             >
                📖 教程
             </button>
         </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="flex flex-grow overflow-hidden">
          
          {/* TOOLBOX */}
          <aside className={`w-[120px] bg-gray-800 border-r border-gray-700 flex flex-col shrink-0 transition-all duration-300 z-10 ${mode === 'play' ? 'opacity-30 pointer-events-none grayscale' : 'opacity-100'}`}>
              <div className="p-3 text-[10px] font-bold text-gray-500 uppercase text-center tracking-wider border-b border-gray-700">
                  元件库 (Assets)
              </div>
              <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                  <div className="grid grid-cols-2 gap-3">
                      {PALETTE_ITEMS.map(item => (
                          <div
                            key={item}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item)}
                            className="bg-gray-700 hover:bg-gray-600 border border-gray-600 hover:border-cyan-400 rounded-lg cursor-grab active:cursor-grabbing w-full aspect-square flex flex-col items-center justify-center relative group transition-colors"
                          >
                             <div className="w-8 h-8 relative">
                                 <GameObjectDisplay type={item} isPalette />
                             </div>
                             <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 border border-gray-600 text-white text-xs px-2 py-1.5 rounded shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity z-50">
                                 {item.replace('pickup_', '').replace('enemy_', '').toUpperCase()}
                             </div>
                          </div>
                      ))}
                  </div>
              </div>
              <div className="p-3 border-t border-gray-700 text-[10px] text-gray-500 text-center">
                  按住 Y 键快速测试
              </div>
          </aside>

          {/* CANVAS */}
          <main 
            ref={canvasRef}
            className={`flex-grow relative bg-gray-900 shadow-inner ${mode === 'edit' ? 'overflow-x-auto cursor-crosshair' : 'overflow-hidden cursor-default'}`}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
              <div 
                className="relative h-full transition-transform duration-75 ease-linear"
                style={{
                    width: `${LEVEL_WIDTH}px`,
                    transform: mode === 'play' ? `translateX(-${cameraX}px)` : 'none',
                    backgroundImage: `linear-gradient(to right, #374151 1px, transparent 1px), linear-gradient(to bottom, #374151 1px, transparent 1px)`,
                    backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
                    backgroundColor: '#111827'
                }}
              >
                {/* RENDER OBJECTS */}
                {objects.map(obj => (
                    <div 
                        key={obj.id} 
                        style={{ left: obj.x, top: obj.y }} 
                        className={`absolute group ${mode === 'edit' ? 'hover:brightness-110' : ''}`}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            if(mode === 'edit') handleDeleteObject(obj.id);
                        }}
                    >
                        <GameObjectDisplay 
                            type={obj.type} 
                            facingLeft={obj.facingLeft} 
                            // Only Player needs weapon prop here really
                            weapon={obj.type === 'player' ? playerRef.current.weapon : undefined}
                        />
                        
                        {/* Melee Attack Visual */}
                        {obj.type === 'player' && playerRef.current.isAttacking && playerRef.current.weapon === 'sword' && (
                            <div className={`absolute top-0 w-16 h-full bg-white/50 z-20 ${obj.facingLeft ? '-left-16 rounded-l-full' : 'right-[-64px] rounded-r-full'}`}></div>
                        )}

                        {mode === 'edit' && (
                            <div className="hidden group-hover:block absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] bg-red-500 text-white px-1 rounded opacity-80 whitespace-nowrap pointer-events-none z-50">
                                右键删除
                            </div>
                        )}
                    </div>
                ))}

                {/* RENDER PROJECTILES */}
                {projectiles.map(p => (
                    <div key={p.id} className="absolute w-2 h-2 bg-yellow-400 rounded-full shadow-lg z-30" style={{ left: p.x, top: p.y }}></div>
                ))}

                {/* Markers */}
                <div className="absolute top-0 bottom-0 w-1 bg-red-900/30 border-r border-red-500/50 border-dashed" style={{ left: `${LEVEL_WIDTH}px` }}></div>
                <div className="absolute top-0 bottom-0 w-1 bg-green-900/30 border-r border-green-500/50 border-dashed" style={{ left: `0px` }}></div>
                
                {objects.length === 0 && mode === 'edit' && (
                    <div className="absolute top-1/4 left-10 pointer-events-none text-gray-600 select-none">
                        <div className="text-5xl mb-4 opacity-30 animate-bounce">🏗️</div>
                        <h3 className="text-xl font-bold mb-2">准备开始设计</h3>
                        <p className="text-sm opacity-70">拖拽道具到网格中。<br/>按 [Y] 键切换测试。<br/>按 [教程] 查看武器用法。</p>
                    </div>
                )}
              </div>

              {/* OVERLAYS */}
              {gameMessage && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in" style={{ left: '120px' }}>
                      <div className="bg-gray-800 border-2 border-cyan-500 p-8 rounded-2xl shadow-2xl text-center transform scale-110">
                          <h2 className="text-4xl font-extrabold text-white mb-4 drop-shadow-lg">{gameMessage}</h2>
                          <div className="flex justify-center space-x-4">
                             <button 
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                    setMode('edit');
                                    setGameMessage(null);
                                }}
                                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-bold transition-colors"
                             >
                                 返回编辑
                             </button>
                          </div>
                      </div>
                  </div>
              )}
          </main>
      </div>
    </div>
  );
}
