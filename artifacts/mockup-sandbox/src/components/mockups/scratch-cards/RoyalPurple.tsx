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

export default function RoyalPurpleCard() {
  const isWinner = (num: number) => DEMO.winningNumbers.includes(num);

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4 font-sans">
      <div 
        className="relative w-[380px] h-[640px] shrink-0 bg-gradient-to-br from-purple-900 via-violet-800 to-purple-950 rounded-2xl overflow-hidden shadow-2xl flex flex-col border-2 border-yellow-500/60"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {/* Shine effect overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/40 pointer-events-none" />

        {/* Header Bar */}
        <div className="bg-black/60 w-full py-3 px-4 flex items-center justify-between border-b border-yellow-500/30 shadow-lg relative z-10">
          <div className="bg-purple-900 text-yellow-400 font-extrabold text-sm px-3 py-1 rounded-sm border border-yellow-500/50 shadow-[0_0_5px_rgba(234,179,8,0.3)] font-sans">
            $100
          </div>
          <div className="text-yellow-400 text-lg flex items-center gap-2">
            <span>♛</span>
            <span className="tracking-widest text-sm font-semibold opacity-90 text-yellow-300">MILLION LOTTO</span>
            <span>♛</span>
          </div>
          <div className="text-yellow-400 text-xs text-right opacity-80 font-mono">
            {DEMO.batchNo}
          </div>
        </div>

        {/* Title Area */}
        <div className="flex-1 flex flex-col items-center pt-6 pb-2 px-4 relative z-10 text-center">
          <h1 className="text-yellow-300 text-[2.5rem] leading-[1.1] font-black drop-shadow-[0_0_10px_rgba(253,224,71,0.6)] mb-2 uppercase tracking-wide">
            $100,000<br/>Royal Jackpot
          </h1>
          <p className="text-yellow-200/90 tracking-[0.2em] text-[10px] font-bold uppercase mb-4 flex items-center gap-2">
            <span className="text-yellow-500/60">♦</span> 
            Only the worthy win 
            <span className="text-yellow-500/60">♦</span>
          </p>

          {/* Winning Numbers */}
          <div className="w-full bg-black/40 border border-yellow-500/30 rounded-xl p-3 mb-4 shadow-inner">
            <h2 className="text-yellow-400/80 text-[10px] font-bold tracking-widest mb-2 uppercase">Winning Numbers</h2>
            <div className="flex justify-center gap-2">
              {DEMO.winningNumbers.map((num, i) => (
                <div key={i} className="w-10 h-10 rounded-full bg-yellow-500 text-purple-950 flex items-center justify-center font-bold text-lg shadow-[0_2px_4px_rgba(0,0,0,0.5)] border border-yellow-200">
                  {num.toString().padStart(2, '0')}
                </div>
              ))}
            </div>
          </div>

          {/* Your Numbers Grid */}
          <div className="w-full bg-purple-900/60 border border-purple-500/30 rounded-xl p-3 shadow-inner flex-1 flex flex-col">
            <h2 className="text-yellow-400/80 text-[10px] font-bold tracking-widest mb-2 uppercase">Your Numbers</h2>
            <div className="grid grid-cols-5 gap-1 flex-1">
              {DEMO.grid.map((cell, i) => {
                const win = isWinner(cell.num) && cell.prize > 0;
                // Wait, winning cells usually mean the number matches a winning number, regardless of prize (though if a number matches it has a prize)
                // Let's highlight any cell that matches a winning number.
                const matches = isWinner(cell.num);
                return (
                  <div 
                    key={i} 
                    className={`relative flex flex-col items-center justify-center rounded border overflow-hidden ${
                      matches 
                        ? 'bg-yellow-500/30 border-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.4)]' 
                        : 'bg-purple-800/50 border-purple-700/50'
                    }`}
                  >
                    {/* Fake scratch texture overlay */}
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSJub25lIiAvPgo8Y2lyY2xlIGN4PSIxIiBjeT0iMSIgcj0iMSIgZmlsbD0icmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA1KSIgLz4KPC9zdmc+')] pointer-events-none mix-blend-overlay"></div>
                    
                    <span className={`text-lg font-bold leading-none mb-1 ${matches ? 'text-yellow-300 drop-shadow-md' : 'text-purple-200'}`}>
                      {cell.num.toString().padStart(2, '0')}
                    </span>
                    <span className={`text-[9px] font-sans tracking-tighter ${matches ? 'text-yellow-200 font-bold' : 'text-purple-300/70'}`}>
                      {cell.prize > 0 ? `$${cell.prize}` : 'TRY AGAIN'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Area */}
        <div className="bg-black/50 w-full py-3 px-4 flex items-end justify-between border-t border-purple-700/50 relative z-10 text-[10px] text-purple-300/70 font-sans">
          <div className="flex flex-col gap-1">
            <span className="font-mono">SN: {DEMO.serial}</span>
            <div className="bg-purple-950 border border-purple-800 rounded px-2 py-1 text-yellow-500 font-mono tracking-widest text-xs inline-block w-max mt-1 shadow-inner">
              {DEMO.verifyCode}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="w-10 h-10 bg-white p-1 rounded-sm shadow-sm flex items-center justify-center">
              {/* Fake QR Code */}
              <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+CjxyZWN0IHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgZmlsbD0id2hpdGUiIC8+CjxwYXRoIGQ9Ik0wLDBIMnYySDBWMHogTTQsMEg2djJIMFYweiBNOCwwaDJ2MmgtMlYweiBNMCw0aDJ2MkgwVjR6IE00LDRINnYySDRWNHogTTgsNGgydjJoLTJWNHogTTAsOGgydjJIMFY4eiBNNCw4SDZ2Mkg0Vjh6IE04LDhoMnYyaC0yVjh6IiBmaWxsPSJibGFjayIvPgo8L3N2Zz4=')] bg-repeat" style={{ backgroundSize: '4px 4px' }}></div>
            </div>
            <span className="opacity-60 mt-1 tracking-wider text-[8px]">SCAN TO VERIFY</span>
          </div>
        </div>
      </div>
    </div>
  );
}
