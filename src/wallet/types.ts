export type WalletTransaction={id:string;delta:number;transaction_type:string;description:string;created_at:string};
export type WithdrawalRequest={id:string;amount:number;currency:string;payout_method:"ton"|"bank"|"other";payout_details:Record<string,string>;status:"pending"|"approved"|"paid"|"rejected";created_at:string;admin_note?:string};
export type WithdrawalCreate={amount:number;payout_method:WithdrawalRequest["payout_method"];payout_details:Record<string,string>};
