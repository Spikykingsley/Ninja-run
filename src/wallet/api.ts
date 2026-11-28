import type {WithdrawalCreate,WithdrawalRequest,WalletTransaction} from "./types";
import { apiFetch } from "../lib/apiFetch.js";
async function api<T>(url:string,init?:RequestInit):Promise<T>{const r=await apiFetch(url,init);const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Wallet request failed");return d as T}
export const getWalletTransactions=()=>api<{transactions:WalletTransaction[]}>("/api/wallet/transactions");
export const getWithdrawals=()=>api<{requests:WithdrawalRequest[]}>("/api/wallet/withdrawals");
export const requestWithdrawal=(input:WithdrawalCreate)=>api<{request:WithdrawalRequest}>("/api/wallet/withdrawals",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
