import React from 'react';

const DEMO = {
  serial: "ML-2025-004821",
  batchNo: 12,
  verifyCode: "X7K-9QR",
  winningNumbers: [17, 34, 52, 63, 8],
  grid: [
    { num: 17, prize: 500 }, { num: 34, prize: 0 },   { num: 22, prize: 0 },   { num: 8, prize: 100 }, { num: 45, prize: 0 },
    { num: 63, prize: 0 },   { num: 11, prize: 0 },   { num: 52, prize: 250 }, { num: 39, prize: 0 },   { num: 7, prize: 0 },
    { num: 28, prize: 0 },   { num: 14, prize: 0 },   { num: 63, prize: 0 },   { num: 55, prize: 50 },  { num: 31, prize: 0 },
    { num: 48, prize: 0 },   { num: 17, prize: 500 }, { num: 26, prize: 0 },   { num: 71, prize: 0 },   { num: 44, prize: 0 },
    { num: 88, prize: 0 },   { num: 34, prize: 250 }, { num: 61, prize: 0 },   { num: 19, prize: 0 },   { num: 52, prize: 100 },
  ]
};

export default function NeonBlue() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 overflow-hidden font-sans">
      <div 
        className="relative w-[380px] h-[640px] bg-gradient-to-br from-slate-900 to-blue-950 rounded-2xl border-2 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.4)] flex flex-col overflow-hidden"
        style={{ fontFamily: "'Oswald', sans-serif" }}
      >
        {/* Header Bar */}
        <div className="bg-black py-3 px-4 flex justify-between items-center border-b border-cyan-500/30">
          <div className="text-cyan-400 font-bold tracking-widest text-sm drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">
            MILLION LOTTO
          </div>
          <div className="bg-cyan-950/50 text-cyan-400 px-3 py-1 rounded-full text-xs font-mono font-bold border border-cyan-400/30">
            {DEMO.serial}
          </div>
        </div>

        <div className="flex-1 p-5 flex flex-col gap-5">
          {/* Main Title Section */}
          <div className="text-center relative">
            <div className="absolute top-0 right-2 w-10 h-10 bg-cyan-500/10 rounded-full flex items-center justify-center border border-cyan-400/50 transform rotate-12">
              <span className="text-cyan-400 font-black text-xl leading-none drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">$50</span>
            </div>
            
            <h1 
              className="text-4xl text-cyan-400 font-black tracking-tighter leading-tight drop-shadow-[0_0_12px_rgb(34,211,238)] mt-2 uppercase"
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            >
              $50,000<br/>Neon Jackpot
            </h1>
            <p className="text-cyan-400/80 text-xs tracking-widest mt-1">PLAY THE NEON NUMBERS</p>
          </div>

          {/* Winning Numbers Section */}
          <div className="bg-black/40 rounded-xl p-3 border border-cyan-500/20 backdrop-blur-sm">
            <h2 className="text-cyan-300 text-xs uppercase tracking-[0.2em] text-center mb-2">Winning Numbers</h2>
            <div className="flex justify-between items-center px-2">
              {DEMO.winningNumbers.map((num, i) => (
                <div 
                  key={i} 
                  className="w-10 h-10 rounded-full bg-cyan-500 text-black flex items-center justify-center font-black text-lg shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                >
                  {num.toString().padStart(2, '0')}
                </div>
              ))}
            </div>
          </div>

          {/* Grid Section */}
          <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700 backdrop-blur-md">
            <h2 className="text-cyan-400/70 text-[10px] uppercase tracking-widest text-center mb-2">Your Numbers</h2>
            <div className="grid grid-cols-5 gap-2">
              {DEMO.grid.map((cell, i) => {
                const isWinner = DEMO.winningNumbers.includes(cell.num);
                return (
                  <div 
                    key={i} 
                    className={`
                      relative flex flex-col items-center justify-center aspect-square rounded-lg
                      ${isWinner 
                        ? 'bg-cyan-500/20 border border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)]' 
                        : 'bg-slate-700/60 border border-slate-600/50'
                      }
                    `}
                  >
                    <span className={`text-xl font-bold leading-none ${isWinner ? 'text-cyan-300 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]' : 'text-slate-300'}`}>
                      {cell.num.toString().padStart(2, '0')}
                    </span>
                    <span className={`text-[8px] mt-1 ${isWinner ? 'text-cyan-400 font-bold' : 'text-slate-500'}`}>
                      ${cell.prize}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer details */}
          <div className="mt-auto flex justify-between items-end">
            <div className="bg-black/50 px-3 py-2 rounded-lg border border-cyan-500/20">
              <div className="text-slate-500 text-[8px] uppercase tracking-wider mb-0.5">Verify Code</div>
              <div className="font-mono text-cyan-400 text-sm tracking-wider drop-shadow-[0_0_3px_rgba(34,211,238,0.5)]">
                {DEMO.verifyCode}
              </div>
            </div>
            
            {/* Fake QR */}
            <div className="w-12 h-12 bg-cyan-950 p-1 rounded border border-cyan-500/30 flex items-center justify-center">
              <div className="w-full h-full border-2 border-dashed border-cyan-500/50 rounded-sm opacity-50"></div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
