import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type AdSettings = {
  id: string;
  ads_enabled: boolean;
  adsgram_enabled: boolean;
  adsgram_block_id: string;
  monetag_enabled: boolean;
  monetag_placement_id: string;
  other_enabled: boolean;
  other_provider_name: string;
  other_placement_id: string;
  reward_amount: number;
  daily_limit: number;
};

const defaults: AdSettings = {
  id: "global",
  ads_enabled: false,
  adsgram_enabled: false,
  adsgram_block_id: "",
  monetag_enabled: false,
  monetag_placement_id: "",
  other_enabled: false,
  other_provider_name: "",
  other_placement_id: "",
  reward_amount: 0,
  daily_limit: 0,
};

export function AdSettingsPanel() {
  const [settings, setSettings] = useState<AdSettings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.from("ad_settings").select("*").eq("id", "global").maybeSingle();
      if (active) {
        if (data) setSettings({ ...defaults, ...data });
        if (error) setMessage(error.message);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const update = <K extends keyof AdSettings>(key: K, value: AdSettings[K]) =>
    setSettings(prev => ({ ...prev, [key]: value }));

  async function save() {
    setSaving(true);
    setMessage("");
    const { error } = await supabase.from("ad_settings").upsert(settings, { onConflict: "id" });
    setSaving(false);
    setMessage(error ? `Save failed: ${error.message}` : "Settings saved.");
  }

  if (loading) return <div>Loading advertising settings…</div>;

  return (
    <section className="ppg-ad-settings">
      <h2>Advertising & Rewards</h2>
      <label className="ppg-toggle">
        <input type="checkbox" checked={settings.ads_enabled} onChange={e => update("ads_enabled", e.target.checked)} />
        Enable Watch Ads feature
      </label>

      <fieldset disabled={!settings.ads_enabled}>
        <h3>Adsgram</h3>
        <label><input type="checkbox" checked={settings.adsgram_enabled} onChange={e => update("adsgram_enabled", e.target.checked)} /> Enable Adsgram</label>
        <label>Adsgram Block ID<input value={settings.adsgram_block_id} onChange={e => update("adsgram_block_id", e.target.value)} placeholder="Block ID" /></label>

        <h3>Monetag</h3>
        <label><input type="checkbox" checked={settings.monetag_enabled} onChange={e => update("monetag_enabled", e.target.checked)} /> Enable Monetag</label>
        <label>Monetag placement ID<input value={settings.monetag_placement_id} onChange={e => update("monetag_placement_id", e.target.value)} placeholder="Placement / zone ID" /></label>

        <h3>Other network</h3>
        <label><input type="checkbox" checked={settings.other_enabled} onChange={e => update("other_enabled", e.target.checked)} /> Enable additional network</label>
        <label>Provider name<input value={settings.other_provider_name} onChange={e => update("other_provider_name", e.target.value)} /></label>
        <label>Placement ID<input value={settings.other_placement_id} onChange={e => update("other_placement_id", e.target.value)} /></label>

        <h3>Reward rules</h3>
        <label>Reward per verified ad<input type="number" min="0" value={settings.reward_amount} onChange={e => update("reward_amount", Number(e.target.value))} /></label>
        <label>Daily ad limit per user<input type="number" min="0" value={settings.daily_limit} onChange={e => update("daily_limit", Number(e.target.value))} /></label>
      </fieldset>
      <button type="button" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save ad settings"}</button>
      {message && <p role="status">{message}</p>}
      <small>Provider credentials and reward verification must be configured server-side before real rewards are issued.</small>
    </section>
  );
}
