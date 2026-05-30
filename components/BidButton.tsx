'use client';
import { useState } from 'react';
import { 
  requestAccess, 
  signTransaction, 
  setAllowed 
} from '@stellar/freighter-api';
import { 
  rpc, 
  TransactionBuilder, 
  Networks, 
  Contract, 
  nativeToScVal,
  scValToNative
} from '@stellar/stellar-sdk';

const AUCTION_CONTRACT_ID = process.env.NEXT_PUBLIC_AUCTION_CONTRACT_ID!;
const TOKEN_CONTRACT_ID = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ID!;
const RPC_URL = process.env.NEXT_PUBLIC_SOROBAN_RPC_URL!;
const NETWORK_PASSPHRASE = Networks.TESTNET;

export default function BidButton() {
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [bidAmount, setBidAmount] = useState(200000000); // 20 XLM (with 7 decimals)

  const handleBid = async () => {
    try {
      setLoading(true);
      setStatusMessage("Connecting to Freighter...");
      
      // 1. Connect Wallet & Get User Address
      await setAllowed();
      const accessResponse = await requestAccess();
      if (accessResponse.error || !accessResponse.address) {
        throw new Error("Wallet connection failed or was rejected.");
      }
      const userAddress = accessResponse.address;

      const server = new rpc.Server(RPC_URL);
      let sourceAccount = await server.getAccount(userAddress);
      const tokenContract = new Contract(TOKEN_CONTRACT_ID);

      // ---------------------------------------------------------
      // STEP 1: CHECK ALLOWANCE
      // ---------------------------------------------------------
      setStatusMessage("Checking current allowance...");
      
      const allowanceArgs = [
        nativeToScVal(userAddress, { type: "address" }),
        nativeToScVal(AUCTION_CONTRACT_ID, { type: "address" })
      ];

      // Build a temporary simulation transaction to read contract state without gas fees
      let checkAllowanceTx = new TransactionBuilder(sourceAccount, {
        fee: "100",
        networkPassphrase: NETWORK_PASSPHRASE,
      })
      .addOperation(tokenContract.call("allowance", ...allowanceArgs))
      .setTimeout(30)
      .build();

      const simResponse = await server.simulateTransaction(checkAllowanceTx);
      
      let currentAllowance = BigInt(0);
      if (rpc.Api.isSimulationSuccess(simResponse) && simResponse.result?.retval) {
        currentAllowance = scValToNative(simResponse.result.retval);
      }

      console.log(`Current allowance: ${currentAllowance.toString()}, Required: ${bidAmount}`);

      // ---------------------------------------------------------
      // STEP 2: APPROVE TRANSACTION (Conditional)
      // ---------------------------------------------------------
      if (currentAllowance < BigInt(bidAmount)) {
        setStatusMessage("Allowance too low. Please sign the Approve transaction...");

        const approveArgs = [
          nativeToScVal(userAddress, { type: "address" }),
          nativeToScVal(AUCTION_CONTRACT_ID, { type: "address" }),
          nativeToScVal(bidAmount, { type: "i128" }),
          nativeToScVal(200, { type: "u32" }) // Valid for 200 ledgers (~15-20 minutes)
        ];

        let tx1 = new TransactionBuilder(sourceAccount, {
          fee: "100",
          networkPassphrase: NETWORK_PASSPHRASE,
        })
        .addOperation(tokenContract.call("approve", ...approveArgs))
        .setTimeout(30)
        .build();

        tx1 = await server.prepareTransaction(tx1);
        
        const signResult1 = await signTransaction(tx1.toXDR(), { networkPassphrase: NETWORK_PASSPHRASE });
        if (signResult1.error || !signResult1.signedTxXdr) throw new Error("Approval signing rejected.");
        
        const signedTx1 = TransactionBuilder.fromXDR(signResult1.signedTxXdr, NETWORK_PASSPHRASE);
        const tx1Result = await server.sendTransaction(signedTx1 as any);
        
        console.log("Approval submitted. Tx Hash:", tx1Result.hash);
        setStatusMessage("Waiting for approval transaction to clear...");
        
        // Brief delay to allow the ledger to record the approval
        await new Promise((resolve) => setTimeout(resolve, 4000));
      } else {
        console.log("Existing allowance is sufficient. Skipping approval transaction!");
      }

      // ---------------------------------------------------------
      // STEP 3: BID TRANSACTION
      // ---------------------------------------------------------
      setStatusMessage("Please sign the Bid transaction...");
      
      // Re-fetch account to sync the latest sequence number
      const sourceAccount2 = await server.getAccount(userAddress);
      const auctionContract = new Contract(AUCTION_CONTRACT_ID);

      const bidArgs = [
        nativeToScVal(userAddress, { type: "address" }),
        nativeToScVal(bidAmount, { type: "i128" })
      ];

      let tx2 = new TransactionBuilder(sourceAccount2, {
        fee: "100",
        networkPassphrase: NETWORK_PASSPHRASE,
      })
      .addOperation(auctionContract.call("bid", ...bidArgs))
      .setTimeout(30)
      .build();

      tx2 = await server.prepareTransaction(tx2);
      
      const signResult2 = await signTransaction(tx2.toXDR(), { networkPassphrase: NETWORK_PASSPHRASE });
      if (signResult2.error || !signResult2.signedTxXdr) throw new Error("Bid signing rejected.");

      const signedTx2 = TransactionBuilder.fromXDR(signResult2.signedTxXdr, NETWORK_PASSPHRASE);
      const tx2Result = await server.sendTransaction(signedTx2 as any);

      console.log("Bid successful. Tx Hash:", tx2Result.hash);
      setStatusMessage("");
      alert("Bid placed successfully! 🎉");

    } catch (error: any) {
      console.error("Bidding process failed:", error);
      alert("Error: " + (error.message || "Check development console."));
      setStatusMessage("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      <button 
        onClick={handleBid} 
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-4 py-3 rounded-lg transition-colors"
      >
        {loading ? "Processing Flow..." : "Place Bid"}
      </button>
      
      {loading && statusMessage && (
        <p className="text-sm text-center text-zinc-500 animate-pulse font-medium">
          {statusMessage}
        </p>
      )}
    </div>
  );
}