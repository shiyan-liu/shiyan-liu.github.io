import {createClient,type SupabaseClient} from '@supabase/supabase-js';
declare global {interface Window {GIFT_CONFIG?:{supabaseUrl:string;publishableKey:string}}}
export const cfg=window.GIFT_CONFIG;
export const supabase:SupabaseClient|null=cfg?.supabaseUrl&&cfg.publishableKey?createClient(cfg.supabaseUrl,cfg.publishableKey):null;

export async function signInToSpace(code: string) {
  if (!cfg || !supabase) throw new Error('Space unavailable');
  const response = await fetch(`${cfg.supabaseUrl}/functions/v1/gift-api`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json', apikey: cfg.publishableKey},
    body: JSON.stringify({action: 'enter', code}),
  });
  if (!response.ok) throw new Error('Space sign-in failed');
  const {error} = await supabase.auth.setSession(await response.json());
  if (error) throw error;
}
