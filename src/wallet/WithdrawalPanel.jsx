import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { getCurrentPlayer } from '../lib/auth.js';

export default function WithdrawalPanel({ player, balance = 0, onBalanceUpdated }) {
  const [requests, setRequests] = useState([]);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('ton');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!supabase || !player?.user?.id) return;
    const { data, error: queryError } = await supabase
      .from('ppg_withdrawal_requests')
      .select('id,amount,currency,payout_method,status,created_at,admin_note')
      .eq('user_id', player.user.id)
      .order('created_at', { ascending: false })
      .limit(20);
    if (queryError) throw queryError;
    setRequests(data || []);
  }, [player?.user?.id]);

  useEffect(() => { refresh().catch(e => setError(e.message || 'Could not load withdrawals.')); }, [refresh]);

  const submit = async (event) => {
    event.preventDefault();
    if (!supabase || !player?.user?.id) return;
    setBusy(true); setMessage(''); setError('');
    try {
      const value = Number(amount);
      if (!Number.isSafeInteger(value) || value < 1) throw new Error('Enter a whole-number amount greater than zero.');
      if (value > Number(balance || 0)) throw new Error('The amount is higher than your available balance.');
      const key = method === 'ton' ? 'wallet' : method === 'bank' ? 'account_details' : 'details';
      const { error: rpcError } = await supabase.rpc('ppg_request_withdrawal', {
        p_amount: value,
        p_method: method,
        p_details: { [key]: details.trim() }
      });
      if (rpcError) throw rpcError;
      setAmount(''); setDetails('');
      setMessage('Request submitted. The amount has been reserved from your balance while it is reviewed.');
      const latest = await getCurrentPlayer();
      if (latest && onBalanceUpdated) onBalanceUpdated(latest);
      await refresh();
    } catch (e) { setError(e.message || 'Withdrawal request failed.'); }
    finally { setBusy(false); }
  };

  if (!player?.user?.id) return <div className="feature-panel"><p>Sign in to request a withdrawal.</p></div>;
  return <div className="feature-panel">
    <h3>Request a withdrawal</h3>
    <p>Available balance: <strong>{Number(balance || 0).toFixed(2)} coins</strong></p>
    <form onSubmit={submit} className="withdraw-form">
      <label>Amount (whole coins)<input type="number" min="1" step="1" max={Math.floor(Number(balance || 0))} value={amount} onChange={e=>setAmount(e.target.value)} required /></label>
      <label>Payout method<select value={method} onChange={e=>setMethod(e.target.value)}><option value="ton">TON wallet</option><option value="bank">Bank transfer</option><option value="other">Other</option></select></label>
      <label>{method === 'ton' ? 'TON wallet address' : method === 'bank' ? 'Bank and account details' : 'Payout details'}<textarea rows="2" value={details} onChange={e=>setDetails(e.target.value)} minLength={10} maxLength={500} required placeholder={method === 'ton' ? 'Enter your TON wallet address' : 'Enter your payout details'} /></label>
      <button className="primary-btn" type="submit" disabled={busy || !amount || !details.trim()}>{busy ? 'Submitting…' : 'Submit withdrawal request'}</button>
    </form>
    {message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}
    <h3>Withdrawal history</h3>
    {requests.length ? requests.map(r=><div className="withdraw-row" key={r.id}><div><strong>{Number(r.amount).toLocaleString()} {r.currency}</strong><small>{r.payout_method.toUpperCase()} · {new Date(r.created_at).toLocaleString()}</small>{r.admin_note && <small>{r.admin_note}</small>}</div><span className={`withdraw-status ${r.status}`}>{r.status}</span></div>) : <p>No withdrawal requests yet.</p>}
    <small>Funds are reserved when a request is submitted. Rejected requests are refunded automatically. Payment is not marked complete until an administrator records a verified payment reference.</small>
  </div>;
}
