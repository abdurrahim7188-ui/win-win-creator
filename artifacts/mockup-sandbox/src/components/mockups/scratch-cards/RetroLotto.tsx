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

export default function RetroLotto() {
  const isWinning = (num: number) => DEMO.winningNumbers.includes(num);

  return (
    <div className="min-h-screen bg-neutral-100 flex items-center justify-center p-4 font-sans">
      <div className="relative w-full max-w-[380px] bg-gradient-to-br from-orange-100 to-amber-200 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden border-8 border-orange-700 isolate">
        
        {/* Inner decorative dashed border */}
        <div className="absolute inset-1.5 border-[3px] border-dashed border-orange-500 rounded-lg pointer-events-none z-10"></div>

        {/* Header */}
        <div className="bg-orange-700 text-[#fdfbf7] p-5 text-center relative shadow-md z-0 pb-6">
          {/* Decorative stars */}
          <div className="absolute top-4 left-4 text-orange-300 text-lg">★</div>
          <div className="absolute top-4 right-4 text-orange-300 text-lg">★</div>
          
          <div className="flex justify-between items-center mb-2 px-1">
            <span className="text-xs uppercase tracking-widest font-['Oswald'] text-orange-200">Serie {DEMO.batchNo}</span>
            <span className="bg-green-700 text-white text-sm font-bold px-3 py-0.5 rounded-full shadow-inner ring-2 ring-green-900 border border-green-500">$5</span>
          </div>

          <div className="bg-[#fdfbf7] py-2 px-4 rounded shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] transform -rotate-1 mx-2 my-3 border-2 border-orange-800">
            <h1 className="text-3xl font-['Playfair_Display'] italic font-black tracking-tight text-orange-950 leading-tight">
              $5,000<br/>RETRO LOTTO
            </h1>
          </div>
          
          <p className="text-[11px] uppercase tracking-[0.2em] font-['Oswald'] text-orange-200 mt-3 font-medium">
            Gratta e Vinci — Scratch &amp; Win
          </p>
        </div>

        {/* Game Area */}
        <div className="p-5 flex flex-col gap-5 relative z-0 pt-6">
          
          {/* Winning Numbers Section */}
          <div className="bg-orange-50 rounded-xl p-3 shadow-sm border-2 border-orange-300 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-100 px-3 border border-orange-300 rounded-full text-center">
              <span className="text-orange-900 text-xs font-bold uppercase tracking-wider font-['Oswald']">
                Numeri Vincenti
              </span>
            </div>
            <div className="pt-2 flex justify-center gap-2">
              {DEMO.winningNumbers.map((num, i) => (
                <div key={i} className="w-11 h-11 rounded bg-orange-600 text-[#fdfbf7] flex items-center justify-center font-bold text-2xl shadow-[inset_0_-3px_0_rgba(0,0,0,0.2)] border border-orange-800 font-['Bebas_Neue']">
                  {num.toString().padStart(2, '0')}
                </div>
              ))}
            </div>
          </div>

          {/* Your Numbers Section */}
          <div className="bg-orange-50 rounded-xl p-3 shadow-sm border-2 border-orange-300 relative mt-1">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-100 px-3 border border-orange-300 rounded-full text-center whitespace-nowrap">
              <span className="text-orange-900 text-xs font-bold uppercase tracking-wider font-['Oswald']">
                I Tuoi Numeri
              </span>
            </div>
            
            <div className="grid grid-cols-5 gap-1.5 pt-3">
              {DEMO.grid.map((cell, i) => {
                const win = isWinning(cell.num);
                return (
                  <div 
                    key={i} 
                    className={`
                      relative flex flex-col items-center justify-center p-1 rounded
                      border-2 ${win ? 'border-orange-600 bg-orange-400 shadow-inner' : 'border-orange-200 bg-white/70'}
                      h-[64px]
                    `}
                  >
                    <span className={`text-2xl font-bold font-['Bebas_Neue'] leading-none mt-1 ${win ? 'text-orange-950' : 'text-orange-900'}`}>
                      {cell.num.toString().padStart(2, '0')}
                    </span>
                    <span className={`text-[10px] font-bold ${win ? 'text-orange-900' : 'text-orange-700'} font-['Oswald'] tracking-tighter mt-0.5`}>
                      ${cell.prize}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verification Section */}
          <div className="flex justify-between items-center mt-2 border-t-2 border-dashed border-orange-400 pt-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] text-orange-800 uppercase font-bold font-['Oswald'] tracking-widest leading-none">Codice / Code</span>
              <div className="bg-orange-700 text-[#fdfbf7] font-mono text-xs px-2.5 py-1.5 rounded shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]">
                {DEMO.verifyCode}
              </div>
            </div>

            {/* Stamp/Footer */}
            <div className="w-14 h-14 rounded-full border-[3px] border-orange-700/50 flex flex-col items-center justify-center opacity-80 bg-orange-700/5 rotate-[-15deg]">
               <span className="text-[8px] block text-orange-800 uppercase font-black font-['Oswald'] leading-tight">Lotto</span>
               <span className="text-[7px] block text-orange-800 font-bold uppercase mb-0.5">★</span>
               <span className="text-[10px] block text-orange-800 font-['Playfair_Display'] italic leading-tight font-bold">Italia</span>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] text-orange-800 uppercase font-bold font-['Oswald'] tracking-widest leading-none">Seriale</span>
              <span className="text-xs text-orange-900 font-mono font-bold bg-white/50 px-2 py-1 rounded border border-orange-300">{DEMO.serial}</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
