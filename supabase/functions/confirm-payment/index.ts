// Supabase Edge Function Skeleton: confirm-payment
// Allows a platform_admin to confirm an overdue/monthly 2,000 AMD payment,
// record payment history, and immediately restore store visibility to `active`.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

interface ConfirmPaymentPayload {
  storeId: string;
  billingMonth: string; // YYYY-MM
  amountAmd?: number;
  note?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const authHeader = req.headers.get('Authorization');

  if (!supabaseUrl || !serviceRoleKey || !authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized or misconfigured' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const payload = (await req.json()) as ConfirmPaymentPayload;
  if (!payload.storeId || !/^\d{4}-\d{2}$/.test(payload.billingMonth)) {
    return new Response(JSON.stringify({ error: 'Invalid storeId or billingMonth' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return new Response(JSON.stringify({ error: 'Invalid user session' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: profile } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .single();

  if (profile?.role !== 'platform_admin') {
    return new Response(JSON.stringify({ error: 'Forbidden: platform_admin required' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const amountAmd = payload.amountAmd ?? 2000;

  const { error: paymentError } = await adminClient
    .from('subscription_payments')
    .insert({
      store_id: payload.storeId,
      billing_month: payload.billingMonth,
      amount_amd: amountAmd,
      currency: 'AMD',
      status: 'confirmed',
      confirmed_by: userData.user.id,
      note: payload.note ?? null,
    });

  if (paymentError) {
    return new Response(JSON.stringify({ error: paymentError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { error: restoreError } = await adminClient
    .from('stores')
    .update({
      paid_through_month: payload.billingMonth,
      visibility_status: 'active',
      updated_at: new Date().toISOString(),
    })
    .eq('id', payload.storeId);

  if (restoreError) {
    return new Response(JSON.stringify({ error: restoreError.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(
    JSON.stringify({
      ok: true,
      restoredStoreId: payload.storeId,
      paidThroughMonth: payload.billingMonth,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
});
