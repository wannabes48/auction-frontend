import BidButton from "../components/BidButton";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans">
      {/* Navbar */}
      <header className="w-full p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center max-w-5xl mx-auto">
        <h1 className="text-xl font-bold tracking-tight">Soroban Auctions</h1>
        <div className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 rounded-full text-xs font-bold uppercase tracking-wider">
          Stellar Testnet
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col items-center justify-center py-20 px-6 sm:px-16 w-full max-w-5xl mx-auto">
        <div className="w-full max-w-xl bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm p-8">
          
          {/* Auction Header */}
          <div className="mb-8">
            <div className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider text-green-700 uppercase bg-green-100 rounded-full dark:bg-green-900/30 dark:text-green-400">
              Live Auction
            </div>
            <h2 className="text-3xl font-bold mb-2">No-Loss Protocol</h2>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Place your bid below. If you are outbid by another user, your XLM is automatically and instantly refunded to your wallet via the Soroban smart contract.
            </p>
          </div>

          {/* Auction Stats (Mock data for now) */}
          <div className="grid grid-cols-2 gap-4 mb-8 p-6 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800">
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Starting Price</p>
              <p className="text-2xl font-bold">10 XLM</p>
            </div>
            <div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Time Remaining</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">23h 59m</p>
            </div>
          </div>

          {/* The Bid Component */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <BidButton />
          </div>

        </div>
      </main>
    </div>
  );
}