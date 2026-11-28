import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';

function getIncomingCode() {
  try {
    const params = new URLSearchParams(window.location.search);
    const queryCode = params.get('ref');
    const telegramCode = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
    return String(queryCode || telegramCode || '').trim().toUpperCase().slice(0, 32);
  } catch { return ''; }
}

export default function ReferralPanel({ player }) {
  const [summary, setSummary] = useState(null);
  const [code, setCode] = useState(getIncomingCode);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!supabase || !player?.user?.id) return;
    setError('');
    const uid = player.user.id;
    const [{ data: profile, error: profileError }, { data: referrals, error: referralsError }] = await Promise.all([
      supabase.from('profiles').select('referral_code,referred_by').eq('id', uid).single(),
      supabase.from('referrals').select('reward,status').eq('referrer_id', uid)
    ]);
    if (profileError) throw profileError;
    if (referralsError) throw referralsError;
    const rows = referrals || [];
    setSummary({
      referralCode: profile?.referral_code || '',
      referredBy: profile?.referred_by || null,
      invited: rows.length,
      qualified: rows.filter(r => r.status === 'approved').length,
      rewarded: rows.filter(r => r.status === 'approved').reduce((sum, r) => sum + Number(r.reward || 0), 0)
    });
  }, [player?.user?.id]);

  useEffect(() => { load().catch(e => setError(e.message || 'Could not load referrals.')); }, [load]);

  const inviteLink = useMemo(() => {
    if (!summary?.referralCode) return '';
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('ref', summary.referralCode);
    return url.toString();
  }, [summary?.referralCode]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setMessage('Invite link copied.');
    } catch { setMessage('Copy is unavailable in this browser. Select and copy the link above.'); }
  };

  const accept = async () => {
    if (!supabase || !code.trim()) return;
    setBusy(true); setMessage(''); setError('');
    try {
      const { error: rpcError } = await supabase.rpc('accept_referral_code', { p_code: code.trim().toUpperCase() });
      if (rpcError) throw rpcError;
      setCode('');
      setMessage('Referral code applied successfully.');
      await load();
    } catch (e) { setError(e.message || 'Could not apply referral code.'); }
    finally { setBusy(false); }
  };

  if (!player?.user?.id) return <section className="feature-panel"><strong>Invite Friends</strong><p>Sign in to get your personal invite code and track referrals.</p></section>;
  return <section className="feature-panel">
    <h3>👥 Invite Friends</h3>
    {summary ? <>
      <div className="referral-stats">
        <div><small>INVITED</small><strong>{summary.invited}</strong></div>
        <div><small>QUALIFIED</small><strong>{summary.qualified}</strong></div>
        <div><small>REWARDS EARNED</small><strong>{summary.rewarded.toLocaleString()}</strong></div>
      </div>
      <p>Your referral code</p><div className="referral-code">{summary.referralCode || 'Not available'}</div>
      <p>Invite link</p><input aria-label="Referral invite link" readOnly value={inviteLink} style={{width:'100%',padding:10,borderRadius:8}} />
      <button className="secondary-btn" onClick={copy} disabled={!inviteLink}>Copy invite link</button>
      {summary.referredBy && <p>This account has already joined through a referral.</p>}
    </> : <p>Loading referral details…</p>}
    {!summary?.referredBy && <div style={{marginTop:16}}><label htmlFor="referral-code-input">Have a referral code?</label><input id="referral-code-input" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="Enter referral code" maxLength={32} style={{width:'100%',padding:10,borderRadius:8,marginTop:6}}/><button className="primary-btn" onClick={accept} disabled={busy || !code.trim()}>{busy ? 'Applying…' : 'Apply referral code'}</button></div>}
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
    <small>Referral rewards are only credited after server-side qualification and approval.</small>
  </section>;
}
