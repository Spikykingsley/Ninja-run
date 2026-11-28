/** Framework-neutral RPC adapter. Pass a server-created Supabase client with the user's session.
 * Never pass the service-role client to browser code. Each function here assumes session auth is established.
 */
export type SupabaseRpcClient = { rpc(name:string,args?:Record<string,unknown>):Promise<{data:any,error:{message:string}|null}> };
async function rpc<T>(client:SupabaseRpcClient,name:string,args?:Record<string,unknown>):Promise<T>{const {data,error}=await client.rpc(name,args);if(error)throw new Error(error.message);return data as T;}
export const startGame=(client:SupabaseRpcClient,gameKey:string)=>rpc<string>(client,'ppg_start_game',{p_game_key:gameKey});
export const submitScore=(client:SupabaseRpcClient,sessionId:string,score:number)=>rpc(client,'ppg_submit_game_score',{p_session:sessionId,p_score:score});
export const claimDaily=(client:SupabaseRpcClient)=>rpc(client,'ppg_claim_daily_reward');
export const claimAchievement=(client:SupabaseRpcClient,id:string)=>rpc(client,'ppg_claim_achievement',{p_achievement:id});
export const claimMission=(client:SupabaseRpcClient,id:string)=>rpc(client,'ppg_claim_mission',{p_mission:id});
export const syncUnlocks=(client:SupabaseRpcClient)=>rpc<number>(client,'ppg_sync_unlocks');
export const adminAdjust=(client:SupabaseRpcClient,target:string,coins:number,xp:number,reason:string)=>rpc(client,'ppg_admin_adjust',{p_target:target,p_coins:coins,p_xp:xp,p_reason:reason});
export const adminSetSetting=(client:SupabaseRpcClient,key:string,value:unknown)=>rpc(client,'ppg_admin_set_setting',{p_key:key,p_value:value});
export const adminCreateMission=(client:SupabaseRpcClient,mission:{id:string;title:string;description:string;metric:string;target:number;rewardCoins:number;rewardXp:number;startsAt?:string|null;endsAt?:string|null})=>rpc(client,'ppg_admin_create_mission',{p_id:mission.id,p_title:mission.title,p_description:mission.description,p_metric:mission.metric,p_target:mission.target,p_coins:mission.rewardCoins,p_xp:mission.rewardXp,p_start:mission.startsAt??null,p_end:mission.endsAt??null});
