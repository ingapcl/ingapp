import { NextResponse } from 'next/server';import { supabaseAdmin } from '../../../../lib/supabase';
export async function POST(req: Request, { params }: { params: { id: string }}) {
  const id = params.id; const body = await req.json().catch(()=>({})); const { name, rut, email } = body||{};
  const ip = (req.headers.get('x-forwarded-for')||'').split(',')[0]||'unknown';
  const { data: quote } = await supabaseAdmin.from('quotes').select('id').eq('id', id).single(); if (!quote) return NextResponse.json({ error:'not found' }, { status:404 });
  await supabaseAdmin.from('quotes').update({ status:'accepted', accepted_at: new Date().toISOString() }).eq('id', id);
  await supabaseAdmin.from('quote_acceptances').insert({ quote_id:id, accepted_by_name:name, accepted_by_rut:rut, accepted_by_email:email, ip_address:ip });
  return NextResponse.json({ ok:true });
}