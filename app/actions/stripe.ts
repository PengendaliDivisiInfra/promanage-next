'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-01-27.acacia',
});

export async function createCheckoutSession() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: 'Not authenticated' };

    const adminClient = createAdminClient();
    const { data: profile } = await (adminClient
      .from('profiles') as any)
      .select('org_id')
      .eq('id', user.id)
      .single();

    if (!profile?.org_id) return { ok: false, error: 'No organization found' };

    const { data: org } = await (adminClient
      .from('organizations') as any)
      .select('stripe_customer_id, name')
      .eq('id', profile.org_id)
      .single();

    let customerId = org?.stripe_customer_id;

    // Jika belum ada customer Stripe, buat baru
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: org?.name || 'ProManage User',
        metadata: { org_id: profile.org_id },
      });
      customerId = customer.id;

      await (adminClient
        .from('organizations') as any)
        .update({ stripe_customer_id: customerId })
        .eq('id', profile.org_id);
    }

    // Buat Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: 'price_1UM9VCEqkc2NNDaTp0G7VSoj', // GANTI DENGAN PRICE ID DARI STRIPE (IDR)
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing?canceled=true`,
      metadata: { org_id: profile.org_id },
    });

    return { ok: true, url: session.url };
  } catch (error: any) {
    console.error("Stripe error:", error);
    return { ok: false, error: error.message || 'Gagal membuat sesi pembayaran' };
  }
}