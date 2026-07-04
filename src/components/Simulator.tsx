import React, { useState, useEffect, useRef } from 'react';
import { 
  Tv, Users, Key, Play, ShieldAlert, MonitorPlay, Power, Share2, Copy, Check, 
  ArrowRight, ShieldCheck, Cpu, Pointer, RotateCw, Sparkles, Send, FileCode, CheckSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SimulatorProps {
  configuredPassword?: string;
  configuredPort?: number;
}

export default function Simulator({ configuredPassword = 'neko_password_123', configuredPort = 8080 }: SimulatorProps) {
  // Shared Simulated State
  const [isSharingActive, setIsSharingActive] = useState(false);
  const [sharingCode, setSharingCode] = useState('883192');
  const [currentUrl, setCurrentUrl] = useState('https://mock-shop.com/checkout');
  const [controlOwner, setControlOwner] = useState<'host' | 'guest' | 'ai'>('host');
  const [viewerCount, setViewerCount] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  
  // Host state
  const [hostLogs, setHostLogs] = useState<string[]>([
    'System: Virtual Browser environment initialized on port ' + configuredPort,
    'System: Ready to share.'
  ]);

  // Guest State
  const [enteredCode, setEnteredCode] = useState('');
  const [isGuestConnected, setIsGuestConnected] = useState(false);
  const [guestConnectionError, setGuestConnectionError] = useState('');
  const [guestClickFeedback, setGuestClickFeedback] = useState<{ x: number, y: number } | null>(null);

  // Simulated Web State inside the Virtual Browser
  const [cartItems, setCartItems] = useState(1);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'captcha' | 'success'>('cart');
  const [captchaSolved, setCaptchaSolved] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(10);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const targetSliderPosition = 70; // Target value for solving puzzle
  const [aiSolvingStatus, setAiSolvingStatus] = useState<string>('');
  const [isAiWorking, setIsAiWorking] = useState(false);

  // Auto-generate sharing code on activation
  useEffect(() => {
    if (isSharingActive) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setSharingCode(code);
      setViewerCount(1);
      addLog(`Session started. Sharing code generated: ${code}`);
      addLog(`Guest waiting for link connection...`);
    } else {
      setViewerCount(0);
      setEnteredCode('');
      setIsGuestConnected(false);
      setControlOwner('host');
      addLog('Session closed. All remote viewers disconnected.');
    }
  }, [isSharingActive]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setHostLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 30)]);
  };

  const handleStartSharing = () => {
    setIsSharingActive(!isSharingActive);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(sharingCode);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    addLog('Host copied the session credentials to clipboard.');
  };

  const handleConnectGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSharingActive) {
      setGuestConnectionError('共享会话尚未启动，请先在【控制端】开启共享');
      return;
    }
    if (enteredCode === sharingCode) {
      setIsGuestConnected(true);
      setGuestConnectionError('');
      setViewerCount(2);
      addLog('Guest successfully connected using code: ' + enteredCode);
      addLog('Control Mode: Collaborative Relay active.');
    } else {
      setGuestConnectionError('验证码错误，请检查控制端当前生成的验证码');
    }
  };

  const requestControl = (role: 'host' | 'guest') => {
    if (role === 'guest' && !isGuestConnected) return;
    setControlOwner(role);
    addLog(`Control hand-off: ${role.toUpperCase()} is now holding the browser control.`);
  };

  // Simulate remote mouse click
  const handleVirtualScreenClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (controlOwner !== 'guest') {
      // Guest cannot interact unless holding control
      if (isGuestConnected) {
        addLog(`Guest clicked the screen but was BLOCKED (Host currently retains control).`);
      }
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    
    setGuestClickFeedback({ x, y });
    setTimeout(() => setGuestClickFeedback(null), 600);
    
    addLog(`Guest input: Clicked remote coordinates [x: ${x}, y: ${y}]`);
  };

  // Slider puzzle logic
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (controlOwner === 'host' || (controlOwner === 'guest' && isGuestConnected)) {
      const val = parseInt(e.target.value);
      setSliderPosition(val);
      if (Math.abs(val - targetSliderPosition) < 5) {
        setCaptchaSolved(true);
        setCheckoutStep('success');
        addLog(`Action: Sliding puzzle captcha successfully solved by ${controlOwner.toUpperCase()}!`);
      }
    }
  };

  // Simulated AI Solve Capcha (The BrowserAct flow!)
  const triggerAiSolve = () => {
    if (isAiWorking) return;
    setIsAiWorking(true);
    setControlOwner('ai');
    addLog('System: Triggering AI automatic captcha-solver agent...');
    
    const steps = [
      { text: 'AI: Capturing browser screenshot & analyzing canvas elements...', delay: 800 },
      { text: 'AI: Detected sliding puzzle container (ID: slider_captcha_wrapper)...', delay: 1600 },
      { text: 'AI: Identified target offset mismatch delta = 180px (Target: ~70%).', delay: 2400 },
      { text: 'AI: Generating smooth Bézier mouse trajectory with organic drag speed simulation...', delay: 3200 },
      { text: 'AI: Simulating click-and-drag slider execution...', delay: 4000 }
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setAiSolvingStatus(step.text);
        addLog(step.text);
        
        // Progressively move slider
        if (index === 3) {
          setSliderPosition(35);
        }
        if (index === 4) {
          setSliderPosition(targetSliderPosition);
          setCaptchaSolved(true);
          setCheckoutStep('success');
          setIsAiWorking(false);
          setAiSolvingStatus('AI Solved Successfully! Handing control back.');
          setControlOwner('host');
          addLog('System: AI has solved the captcha! Control returned to HOST.');
        }
      }, step.delay);
    });
  };

  const resetDemo = () => {
    setCheckoutStep('cart');
    setCaptchaSolved(false);
    setSliderPosition(10);
    setControlOwner('host');
    setAiSolvingStatus('');
    setIsAiWorking(false);
    addLog('System: Simulated web page reset back to initial Checkout cart page.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="browser_sharing_simulator_root">
      {/* Simulation Info Header */}
      <div className="col-span-12 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500 text-white rounded-lg animate-pulse">
            <MonitorPlay size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-emerald-950 flex items-center gap-2">
              交互式浏览器共享沙盒
              <span className="text-xs font-normal bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                双角色即时交互
              </span>
            </h3>
            <p className="text-xs text-emerald-700 mt-0.5">
              本模拟器还原了 Neko / BrowserAct 的高阶共享特性：在两端无需复杂部署，即可验证【验证码接力拦截】与【控制权平滑过渡】。
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={resetDemo}
            className="px-3 py-1.5 bg-white hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-medium transition-colors"
          >
            重置模拟器网页
          </button>
        </div>
      </div>

      {/* COLUMN 1: HOST PANEL (控制端/分享者) */}
      <div className="lg:col-span-6 flex flex-col bg-white border border-slate-100 shadow-sm rounded-2xl overflow-hidden">
        {/* Panel Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
            <span className="font-semibold text-sm">主机控制端 (你的电脑/分享者)</span>
          </div>
          <span className="text-xs font-mono text-slate-400">HOST CONTROLLER</span>
        </div>

        {/* Share Settings & Status */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">共享状态:</span>
                {isSharingActive ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full animate-pulse">
                    ● 正在共享中
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full">
                    ○ 未开启共享
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                点击右侧按钮启动虚拟浏览器画面广播，开启多人交互控制。
              </p>
            </div>
            
            <button
              onClick={handleStartSharing}
              className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm ${
                isSharingActive 
                  ? 'bg-rose-500 hover:bg-rose-600 text-white' 
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              <Power size={14} />
              {isSharingActive ? '停止分享' : '启动一键分享'}
            </button>
          </div>

          {/* Credentials and Links */}
          {isSharingActive && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-white border border-slate-200 rounded-xl space-y-3"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">当前验证码 (或访问密钥)</label>
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg mt-1">
                    <span className="font-mono text-sm font-bold text-slate-800 tracking-widest">{sharingCode}</span>
                    <button 
                      onClick={handleCopyCode}
                      className="p-1 hover:bg-slate-200 rounded text-slate-500 transition-colors"
                      title="复制验证码"
                    >
                      {copiedLink ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">虚拟内网端口 (Docker)</label>
                  <div className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg mt-1 text-sm font-mono font-medium text-slate-700">
                    localhost:{configuredPort}
                  </div>
                </div>
              </div>

              {/* Control delegation status */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600">控制权接力棒:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => requestControl('host')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                      controlOwner === 'host' 
                        ? 'bg-slate-900 text-white font-semibold' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    Host (你)
                  </button>
                  <button
                    onClick={() => requestControl('guest')}
                    disabled={!isGuestConnected}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                      controlOwner === 'guest' 
                        ? 'bg-indigo-600 text-white font-semibold' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40'
                    }`}
                  >
                    Guest (访客)
                  </button>
                  <button
                    onClick={triggerAiSolve}
                    disabled={checkoutStep !== 'captcha'}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all flex items-center gap-1 ${
                      controlOwner === 'ai' 
                        ? 'bg-amber-500 text-white font-semibold animate-pulse' 
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-700 disabled:opacity-40'
                    }`}
                    title="在验证码阶段可以触发AI代解"
                  >
                    <Cpu size={12} />
                    AI Agent
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Host Live Log Terminal */}
        <div className="flex-1 p-5 flex flex-col bg-slate-950 font-mono text-xs text-slate-300 min-h-[160px] max-h-[220px] overflow-y-auto border-t border-slate-900">
          <div className="flex items-center justify-between text-slate-500 border-b border-slate-900 pb-2 mb-2">
            <span>💻 部署运行日志 (Terminal Output)</span>
            <span className="text-[10px]">PORTS & CONNECTIONS</span>
          </div>
          <div className="space-y-1 overflow-y-auto flex-1">
            {hostLogs.map((log, index) => (
              <div key={index} className={`whitespace-pre-wrap leading-relaxed ${
                log.includes('Successfully') || log.includes('solved') ? 'text-emerald-400' :
                log.includes('Guest') ? 'text-cyan-400' :
                log.includes('AI:') || log.includes('Triggering') ? 'text-amber-400' :
                log.includes('System:') ? 'text-slate-400' : 'text-slate-300'
              }`}>
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COLUMN 2: GUEST PANEL (访客端/接入者) */}
      <div className="lg:col-span-6 flex flex-col bg-white border border-slate-100 shadow-sm rounded-2xl overflow-hidden">
        {/* Panel Header */}
        <div className="bg-indigo-900 text-white px-5 py-4 flex items-center justify-between border-b border-indigo-800">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-pulse"></div>
            <span className="font-semibold text-sm">远程访客端 (你的朋友/AI/手机端)</span>
          </div>
          <span className="text-xs font-mono text-indigo-300">REMOTE CLIENT</span>
        </div>

        {/* Connection Phase */}
        {!isGuestConnected ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
              <Share2 size={28} className="animate-bounce" />
            </div>
            <div className="max-w-xs">
              <h4 className="font-semibold text-slate-800 text-sm">通过验证码接入共享浏览器</h4>
              <p className="text-xs text-slate-500 mt-1">
                不需要任何客户端或复杂配置，访客只需输入控制端提供的6位验证码/口令即可接入画面。
              </p>
            </div>

            <form onSubmit={handleConnectGuest} className="w-full max-w-xs space-y-2 pt-2">
              <div className="relative">
                <input 
                  type="text" 
                  value={enteredCode}
                  onChange={(e) => setEnteredCode(e.target.value)}
                  placeholder="请输入6位共享验证码" 
                  maxLength={6}
                  className="w-full text-center tracking-widest font-mono font-bold text-lg px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
              
              {guestConnectionError && (
                <p className="text-xs text-rose-500 font-medium">{guestConnectionError}</p>
              )}

              <button 
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center justify-center gap-1"
              >
                验证口令并连接
                <ArrowRight size={14} />
              </button>
            </form>
          </div>
        ) : (
          /* Connected State: Virtual Browser Screen Sandbox */
          <div className="flex-1 flex flex-col bg-slate-100 p-4">
            {/* Guest Action Header */}
            <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl mb-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span className="text-slate-700 font-medium">画面已接入</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-[11px]">
                  状态: 
                  {controlOwner === 'guest' ? (
                    <strong className="text-indigo-600 ml-1">🔴 你正在主控</strong>
                  ) : (
                    <strong className="text-slate-600 ml-1">👁️ 仅观看 (主机控制中)</strong>
                  )}
                </span>
                {controlOwner !== 'guest' && (
                  <button 
                    onClick={() => requestControl('guest')}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium px-2 py-1 rounded text-[10px] transition-colors"
                  >
                    申请控制权
                  </button>
                )}
                {controlOwner === 'guest' && (
                  <button 
                    onClick={() => requestControl('host')}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-2 py-1 rounded text-[10px] transition-colors"
                  >
                    释放控制
                  </button>
                )}
              </div>
            </div>

            {/* Simulated Remote Browser Shell */}
            <div className="flex-1 bg-white border border-slate-300 rounded-xl shadow-inner overflow-hidden flex flex-col relative min-h-[280px]">
              {/* Remote Browser Chrome Address Bar */}
              <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 bg-rose-400 rounded-full"></span>
                  <span className="w-2.5 h-2.5 bg-amber-400 rounded-full"></span>
                  <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full"></span>
                </div>
                <div className="flex-1 mx-2 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-500 flex items-center gap-1.5 select-none shadow-sm">
                  <Key size={12} className="text-slate-400" />
                  {currentUrl}
                </div>
              </div>

              {/* Screen Frame Container */}
              <div 
                className="flex-1 relative overflow-hidden bg-slate-50 select-none cursor-crosshair"
                onClick={handleVirtualScreenClick}
              >
                {/* Guest click visual effect */}
                {guestClickFeedback && (
                  <motion.div 
                    initial={{ scale: 0.5, opacity: 1 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ left: guestClickFeedback.x - 12, top: guestClickFeedback.y - 12 }}
                    className="absolute w-6 h-6 border-2 border-indigo-500 rounded-full pointer-events-none z-50 bg-indigo-500/20"
                  />
                )}

                {/* If guest is NOT holding control, overlay warning indicators on hover */}
                {controlOwner !== 'guest' && (
                  <div className="absolute inset-0 bg-slate-900/5 group hover:bg-slate-900/10 transition-all flex items-start justify-end p-2 pointer-events-none z-10">
                    <span className="bg-slate-900/80 text-white font-medium text-[9px] px-2 py-1 rounded-md backdrop-blur-xs shadow-sm">
                      🔒 仅查看模式 (需要申请控制权以操作)
                    </span>
                  </div>
                )}

                {/* MOCK WEBSITE PAGES */}
                <div className="absolute inset-0 p-6 flex flex-col">
                  {checkoutStep === 'cart' && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4 max-w-sm mx-auto"
                    >
                      <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                          <span className="font-bold text-sm text-slate-800">🛒 云端购物结算清单</span>
                          <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">待支付</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-600">
                          <span>云虚拟机开发镜像 X 1</span>
                          <strong>$19.90 / 月</strong>
                        </div>
                        <div className="flex justify-between text-xs text-slate-600">
                          <span>内网穿透专线带宽 X 1</span>
                          <strong>$5.00 / 月</strong>
                        </div>
                        <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                          <span className="text-xs text-slate-500">数量: 1</span>
                          <span className="text-sm font-bold text-slate-900">应付: $24.90</span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setCheckoutStep('captcha');
                          addLog('Simulated Navigation: Transitioning to Captcha challenge page.');
                        }}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                      >
                        确认下单并进行安全检验
                        <ArrowRight size={14} />
                      </button>
                    </motion.div>
                  )}

                  {checkoutStep === 'captcha' && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4 max-w-sm mx-auto w-full"
                    >
                      <div className="border-2 border-amber-100 bg-amber-50/50 rounded-xl p-4 shadow-sm space-y-4">
                        <div className="flex items-start gap-2.5">
                          <ShieldAlert className="text-amber-500 mt-0.5 flex-shrink-0" size={16} />
                          <div>
                            <h4 className="font-bold text-slate-800 text-xs">触发人机安全验证</h4>
                            <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                              系统检测到您当前处于【远程遥控代理】中，请在下方拖动拼图过关，或者由 AI 托管代解。
                            </p>
                          </div>
                        </div>

                        {/* Slide Captcha Challenge Widget */}
                        <div className="bg-white border border-slate-200 rounded-lg p-3 relative select-none">
                          <div className="h-20 bg-slate-100 rounded-md relative overflow-hidden flex items-center justify-center border border-slate-200">
                            <span className="text-xs text-slate-400 font-medium">📷 安全验证背景大图</span>
                            
                            {/* Captcha Slot Target */}
                            <div 
                              style={{ left: `${targetSliderPosition}%` }}
                              className="absolute top-1/2 -translate-y-1/2 w-10 h-10 border-2 border-dashed border-indigo-500 bg-indigo-500/10 rounded-md flex items-center justify-center"
                            >
                              <span className="text-[9px] font-bold text-indigo-700">拼图槽</span>
                            </div>

                            {/* Captcha Dragging Block */}
                            <div 
                              style={{ left: `${sliderPosition}%` }}
                              className="absolute top-1/2 -translate-y-1/2 w-10 h-10 border border-slate-300 bg-white rounded-md shadow-md flex items-center justify-center z-20 cursor-grab"
                            >
                              <Sparkles size={16} className="text-indigo-600 animate-pulse" />
                            </div>
                          </div>

                          {/* Range Slider Track */}
                          <div className="mt-3 space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>⬅️ 向右滑动拼图</span>
                              <span>
                                偏移值: {Math.abs(sliderPosition - targetSliderPosition)}
                              </span>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="100" 
                              value={sliderPosition}
                              onChange={handleSliderChange}
                              disabled={controlOwner !== 'host' && controlOwner !== 'guest'}
                              className="w-full accent-indigo-600 cursor-pointer h-2 bg-slate-200 rounded-lg appearance-none"
                            />
                          </div>
                        </div>

                        {/* Solver Options */}
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerAiSolve();
                            }}
                            className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2 rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Cpu size={14} />
                            AI 托管代解 (BrowserAct)
                          </button>
                        </div>
                      </div>

                      {/* AI Solver Live Canvas Overlay */}
                      {controlOwner === 'ai' && (
                        <div className="p-3 bg-slate-900 text-amber-400 rounded-xl border border-amber-500/30 font-mono text-[10px] space-y-1.5 shadow-md">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-1 mb-1">
                            <span className="font-bold flex items-center gap-1 text-amber-500">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                              AI AGENT RUNNING
                            </span>
                            <span>ACTIVE SESSION</span>
                          </div>
                          <p>{aiSolvingStatus || 'AI Engine: Initializing...'}</p>
                          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                            <div className="bg-amber-400 h-full animate-pulse w-2/3"></div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {checkoutStep === 'success' && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center p-6 space-y-4 max-w-sm mx-auto"
                    >
                      <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                        <CheckSquare size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm">🎉 安全校验过关，支付成功！</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          验证码被完美通过。共享浏览器成功打通了【人机接力】。
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          resetDemo();
                        }}
                        className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        返回第一步重新测试
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
