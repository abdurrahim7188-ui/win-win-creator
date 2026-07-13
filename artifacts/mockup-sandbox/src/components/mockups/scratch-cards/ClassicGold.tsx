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

export default function ClassicGold() {
  const isWinningNumber = (num: number) => DEMO.winningNumbers.includes(num);

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4 font-sans">
      {/* Card Wrapper */}
      <div 
        className="relative w-[380px] h-[640px] bg-gradient-to-br from-amber-400 via-yellow-500 to-yellow-600 rounded-xl shadow-2xl overflow-hidden flex flex-col border-[6px] border-amber-900 ring-4 ring-yellow-400"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(255, 215, 0, 0.5)'
        }}
      >
        {/* Shine Overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent pointer-events-none mix-blend-overlay"></div>

        {/* Top Header */}
        <div className="bg-amber-950 text-yellow-400 px-4 py-2 flex justify-between items-center text-xs font-bold uppercase tracking-widest z-10 border-b-4 border-amber-800 shadow-md">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-full shadow-inner font-black text-sm">$10</span>
            <span>Series {DEMO.batchNo}</span>
          </div>
          <span className="opacity-80">Win Up To $1,000,000</span>
        </div>

        {/* Hero Area */}
        <div className="pt-6 pb-4 px-4 text-center z-10 relative">
          <h1 
            className="font-['Bebas_Neue'] text-6xl leading-none text-yellow-300 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] stroke-black"
            style={{ WebkitTextStroke: '1px #451a03' }}
          >
            $1,000,000<br/>GOLD RUSH
          </h1>
          <p className="mt-2 text-amber-950 font-bold uppercase tracking-wider text-sm font-['Oswald'] bg-yellow-400/80 inline-block px-3 py-1 rounded-sm">
            Match your numbers to winning numbers
          </p>
        </div>

        {/* Winning Numbers Area */}
        <div className="mx-4 bg-amber-900 rounded-lg p-3 border-2 border-amber-700 shadow-inner z-10 relative">
          <div className="text-yellow-500 text-xs text-center font-bold uppercase tracking-widest mb-2 font-['Oswald']">
            Winning Numbers
          </div>
          <div className="flex justify-between gap-1">
            {DEMO.winningNumbers.map((num, i) => (
              <div key={i} className="bg-gradient-to-b from-yellow-300 to-yellow-500 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl text-amber-950 shadow-md border-2 border-yellow-200 font-['Oswald']">
                {num.toString().padStart(2, '0')}
              </div>
            ))}
          </div>
        </div>

        {/* Scratch Grid Area */}
        <div className="flex-1 mt-4 mx-4 bg-amber-50 rounded-t-xl border-t-4 border-l-4 border-r-4 border-amber-800 p-2 z-10 relative shadow-[inset_0_0_15px_rgba(0,0,0,0.1)]">
          <div className="text-amber-800 text-center font-bold text-sm mb-2 font-['Oswald'] tracking-wide">
            YOUR NUMBERS
          </div>
          <div className="grid grid-cols-5 gap-2">
            {DEMO.grid.map((cell, i) => {
              const isWin = isWinningNumber(cell.num);
              return (
                <div 
                  key={i} 
                  className={`flex flex-col items-center justify-center py-2 rounded-md border shadow-sm ${
                    isWin 
                      ? 'bg-amber-400 border-amber-500 ring-2 ring-amber-600' 
                      : 'bg-white border-amber-200'
                  }`}
                >
                  <span className={`font-['Oswald'] font-bold text-lg leading-none ${isWin ? 'text-amber-950' : 'text-slate-800'}`}>
                    {cell.num.toString().padStart(2, '0')}
                  </span>
                  <span className={`text-[10px] font-bold mt-1 ${isWin ? 'text-amber-900' : 'text-slate-500'}`}>
                    {cell.prize > 0 ? `$${cell.prize}` : 'TRY'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer info */}
        <div className="bg-amber-950 px-4 py-3 flex justify-between items-center text-amber-500 text-xs font-mono border-t-2 border-yellow-600 z-10 mt-auto">
          <div>SN: {DEMO.serial}</div>
          <div className="flex items-center gap-2">
            <span className="uppercase text-[10px] tracking-widest text-amber-700">Verify</span>
            <span className="bg-amber-900 px-2 py-1 rounded text-yellow-400 font-bold border border-amber-800">
              {DEMO.verifyCode}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
