// Supabase Edge Function Skeleton: subscription-lifecycle
// Synchronizes cached `stores.visibility_status` using Asia/Yerevan calendar rules.
// Note: PostgreSQL RLS enforces `compute_store_visibility(...)` in real time even before sync runs.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Missing Supabase environment variables' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const { data: stores, error } = await supabase
    .from('stores')
    .select('id, joined_at, paid_through_month');

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(
    JSON.stringify({
      ok: true,
      timezone: 'Asia/Yerevan',
      checkedStores: stores?.length ?? 0,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
});
