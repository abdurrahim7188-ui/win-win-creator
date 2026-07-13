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

const fallbackPrizes = [25, 50, 100, 250, 500, 25, 50, 100, 50, 25, 1000, 25000, 100, 50, 25];

export default function RoseFortune() {
  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4 font-sans">
      <div className="w-[380px] h-[640px] bg-gradient-to-br from-rose-300 via-pink-400 to-rose-600 rounded-3xl shadow-2xl overflow-hidden flex flex-col border-8 border-rose-300 relative box-border shrink-0">
        
        {/* Header Section */}
        <div className="bg-rose-900 text-rose-50 flex flex-col items-center justify-center py-5 px-3 relative border-b-4 border-yellow-400/80">
          <div className="absolute top-3 left-4 bg-gradient-to-r from-yellow-300 to-yellow-500 text-yellow-900 font-bold px-3 py-1 rounded-full text-sm shadow-md border border-yellow-200">
            $25
          </div>
          
          <div className="flex items-center gap-2 mt-4 mb-1">
            <span className="text-yellow-400 text-xs">❤</span>
            <span className="text-yellow-400 text-xs">♦</span>
            <span className="tracking-widest text-xs font-semibold text-rose-100 uppercase">Win up to $25,000</span>
            <span className="text-yellow-400 text-xs">♦</span>
            <span className="text-yellow-400 text-xs">❤</span>
          </div>

          <h1 
            className="text-4xl font-bold tracking-tight text-center mt-1 uppercase"
            style={{ 
              fontFamily: "'Playfair Display', serif",
              color: "#fbcfe8", // soft pink
              textShadow: "1px 2px 0px #831843, 0px 0px 10px rgba(253, 224, 71, 0.6)"
            }}
          >
            $25,000<br/>Rose Fortune
          </h1>
          
          <p className="text-rose-300 text-xs mt-2 font-serif italic tracking-wide uppercase">
            "Love Your Lucky Numbers"
          </p>
        </div>

        {/* Winning Numbers Section */}
        <div className="px-5 mt-4">
          <div className="bg-rose-950/20 rounded-2xl p-3 border border-rose-200/40 shadow-inner backdrop-blur-sm">
            <h2 className="text-rose-900 font-bold text-center text-xs mb-2 uppercase tracking-widest drop-shadow-sm">
              Winning Numbers
            </h2>
            <div className="flex justify-between gap-1">
              {DEMO.winningNumbers.map((num, i) => (
                <div key={i} className="w-11 h-11 bg-rose-800 rounded-full flex items-center justify-center text-rose-50 font-bold text-xl shadow-md border-2 border-rose-300">
                  {num.toString().padStart(2, '0')}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Grid Section */}
        <div className="flex-1 px-5 mt-4 mb-3">
          <div className="bg-rose-50 rounded-2xl p-3 border-2 border-rose-300 shadow-xl h-full flex flex-col justify-center">
            <h2 className="text-rose-800 font-bold text-center text-xs mb-2 uppercase tracking-widest">
              Your Numbers
            </h2>
            <div className="grid grid-cols-5 gap-[6px] h-full pb-1">
              {DEMO.grid.map((cell, i) => {
                const isWinner = DEMO.winningNumbers.includes(cell.num);
                const displayPrize = cell.prize > 0 ? cell.prize : fallbackPrizes[i % fallbackPrizes.length];
                
                return (
                  <div 
                    key={i} 
                    className={`
                      relative flex flex-col items-center justify-center rounded-lg shadow-sm border 
                      ${isWinner 
                        ? 'bg-rose-400 border-rose-600 shadow-rose-900/30' 
                        : 'bg-white/90 border-rose-200 hover:bg-white'
                      }
                    `}
                  >
                    <span className={`font-bold text-xl leading-none ${isWinner ? 'text-white' : 'text-rose-900'}`}>
                      {cell.num.toString().padStart(2, '0')}
                    </span>
                    <span className={`text-[9px] font-bold tracking-tighter mt-[2px] ${isWinner ? 'text-rose-100' : 'text-rose-500'}`}>
                      ${displayPrize.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="px-5 pb-5 mt-auto">
          <div className="bg-rose-900/80 text-rose-100 rounded-xl py-2 px-3 flex justify-between items-center shadow-lg border border-rose-800 backdrop-blur-md">
            <div>
              <p className="font-mono text-[9px] tracking-wider opacity-80">SN: {DEMO.serial}</p>
              <p className="font-mono text-[9px] tracking-wider opacity-80 mt-1">BATCH: {DEMO.batchNo}</p>
            </div>
            
            <div className="flex flex-col items-end">
              <div className="w-8 h-8 bg-rose-50 rounded shadow-inner flex items-center justify-center mb-1">
                {/* Fake QR using small css grid */}
                <div className="w-6 h-6 bg-rose-950 grid grid-cols-3 grid-rows-3 gap-[1px] p-[1px] opacity-90">
                  <div className="bg-rose-50 rounded-sm"></div><div className="bg-rose-50 rounded-sm"></div><div className="bg-rose-950"></div>
                  <div className="bg-rose-50 rounded-sm"></div><div className="bg-rose-950"></div><div className="bg-rose-50 rounded-sm"></div>
                  <div className="bg-rose-950"></div><div className="bg-rose-50 rounded-sm"></div><div className="bg-rose-50 rounded-sm"></div>
                </div>
              </div>
              <p className="font-mono text-[9px] font-bold text-yellow-300 tracking-wider">
                CODE: {DEMO.verifyCode}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
