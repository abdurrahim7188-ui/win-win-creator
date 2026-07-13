## Goal
1. Dashboard-এ ভুল হিসাব ঠিক করা (DB-তে 1200 cards / 24 winners / $24,000 আছে, কিন্তু 1000 / 8 / $8,000 দেখাচ্ছে)।
2. QR scan → verify code পুরো ফ্লো দ্রুত করা: কার্ড DB থেকে শুধু তখনই আনা হবে যখন কোড দেওয়া হবে, এবং শুধু সেই একটা serial-ই fetch করবে (index হিট, DB বড় হলেও slow হবে না)।
3. Verify হয়ে গেলে card show করবে — win হলে prize সহ, না হলে "Better luck next time" — এটা এখন যেমন আছে সেভাবেই থাকবে, শুধু pre-fetch সরানো হবে।

## কেন Dashboard ভুল
`loadCards()` সব cards টেনে এনে JS-এ গুনছে। Supabase Data API-র default cap ~1000 row, তাই ৳limit(5000) থাকা সত্ত্বেও শুধু প্রথম batch-এর ১০০০টা আসছে — সেজন্যই ঠিক এক batch-এর সংখ্যা দেখাচ্ছে। সমাধান: সব cards লোড না করে server-side aggregate query চালানো।

## Changes

### 1. `src/lib/cards.ts` — নতুন dashboard stats + verify-with-card হেল্পার
- **নতুন `getDashboardStats()`**: তিনটা লাইট query, JS-এ সব রো টানবে না।
  - `batches` count (`select('*', {count:'exact', head:true})`)
  - `cards` count (একই কৌশল)
  - Winners: `cards` count with `.eq('is_winner', true)`
  - Total prize: `select('prize').eq('is_winner', true)` — শুধু ২৪-৩০টা রো, সরাসরি sum
  Returns `{ batches, totalCards, winners, totalPrize }`.
- **`loadRecentBatches(limit=6)`**: শুধু dashboard-এর "Recent Batches" জন্য top-N।
- **নতুন `verifyAndGetCard(serial, code)`**: এক কলে card fetch + verify — যদি code মিলে সম্পূর্ণ `LotteryCard` return করে, না মিললে `null` + reason। এতে claim page-এ আলাদা করে `getCardBySerial` + `verifyClaimCode` দুবার কল করতে হবে না।
- `loadCards()` অপরিবর্তিত (Inventory এখনো ব্যবহার করছে) — শুধু dashboard এটা বাদ দেবে।

### 2. `src/routes/_app.index.tsx` — count-based stats
- `loadCards` কল সরানো। শুধু `getDashboardStats()` + `loadRecentBatches()` কল করা।
- চারটা StatCard ঐ aggregate থেকে render হবে — সঠিক totals দেখাবে যত বড় DB-ই হোক।

### 3. `src/routes/claim.$serial.tsx` — lazy card fetch + auto-submit
- Mount-এ আর `getCardBySerial` / `getClaim` / `getClaimHistory` কল হবে না — শুধু serial URL param রাখা, spinner ছাড়া সরাসরি Verify Code gate render হবে (blur behind থাকবে খালি shell — পুরো screen ফাঁকা না হয়ে জায়গা রাখবে)।
- Verify Code input `maxLength=8`; পুরো ৮ char টাইপ/paste হলে **auto-submit** ট্রিগার হবে (Enter-ও কাজ করবে যেমন এখন)।
- Submit হলে `verifyAndGetCard(serial, code)` কল:
  - ঠিক হলে: card state সেট + `unlocked=true`; তারপরই `getClaim()` + `getClaimHistory()` background-এ fetch (winner হলেই দরকার — non-winner হলে skip)।
  - ভুল হলে: inline error + toast, blur থাকবে।
- একবার unlock হলে বাকি সব render (card, win/lose banner, claim form, history timeline) আগের মতোই। কোনো visual change না।
- একটা invalid-serial state: `verifyAndGetCard` "not found" ফেরালে বর্তমান "Invalid card" panel দেখানো হবে।

## Performance guarantee
- `serial` `cards` টেবিলের PK (unique btree index)। যত বড় DB হোক, `.eq('serial', ...).maybeSingle()` O(log n) — kart lakh card থাকলেও দ্রুত।
- Dashboard আর কখনো ১২০০+ row টানবে না — শুধু কয়েকটা count query।
- কোনো migration লাগবে না; index আগে থেকেই আছে।

## Out of scope
- Card design, print, inventory, claims review, generate — অপরিবর্তিত।
- Claim status logic, verify code algorithm, DB schema — অপরিবর্তিত।
