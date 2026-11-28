import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type PublicAdSettings = {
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

type Props = {
  onRewardPending?: (provider: string) => void;
  className?: string;
};

export function WatchAdsButton({ onRewardPending, className }: Props) {
  const [settings, setSettings] = useState<PublicAdSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase.from("ad_settings_public").select("*").eq("id", "global").maybeSingle();
      if (active) {
        setSettings(error ? null : data);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  if (loading || !settings?.ads_enabled) return null;

  const provider = settings.adsgram_enabled && settings.adsgram_block_id
    ? "Adsgram"
    : settings.monetag_enabled && settings.monetag_placement_id
      ? "Monetag"
      : settings.other_enabled && settings.other_placement_id
        ? settings.other_provider_name || "Other"
        : null;

  if (!provider) return null;

  return (
    <button
      className={className}
      type="button"
      onClick={() => {
        // This button only indicates an eligible provider. Integrate provider SDK
        // and server-side reward verification before calling reward endpoints.
        onRewardPending?.(provider);
      }}
      aria-label={`Watch an ad with ${provider}`}
    >
      Watch Ads
    </button>
  );
}
