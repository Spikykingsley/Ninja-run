export type LeaderboardKind="balance"|"score"|"referrals";
export type LeaderboardRow={user_id:string;display_name:string;rank:number;balance?:number;total_score?:number;referrals?:number};
