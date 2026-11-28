/** GET daily reward status using session-authenticated client. Date comparison is UTC, matching claim RPC. */
export async function readDailyRewardStatus(client:any,userId:string){
 const today=new Date().toISOString().slice(0,10);
 const [state,claim,config]=await Promise.all([
  client.from('ppg_daily_reward_state').select('streak,last_claim_date').eq('player_id',userId).maybeSingle(),
  client.from('ppg_daily_reward_claims').select('id').eq('player_id',userId).eq('claim_date',today).maybeSingle(),
  client.from('ppg_daily_reward_config').select('day_number,coins,xp').eq('enabled',true).order('day_number')
 ]);
 for(const r of [state,claim,config])if(r.error)throw new Error(r.error.message);
 const current=state.data?.streak||0,claimed=Boolean(claim.data),nextDay=claimed?Math.min(7,current):(!state.data?.last_claim_date||state.data.last_claim_date!==new Date(Date.now()-86400000).toISOString().slice(0,10)?1:current>=7?1:current+1);
 const reward=(config.data||[]).find((x:any)=>x.day_number===nextDay)||{coins:0,xp:0};
 return {streak:current,lastClaimDate:state.data?.last_claim_date||null,claimedToday:claimed,nextDay,reward:{coins:reward.coins,xp:reward.xp}};
}
