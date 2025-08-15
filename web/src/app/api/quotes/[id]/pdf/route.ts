import { NextResponse } from 'next/server';import { supabaseAdmin } from '../../../../lib/supabase';import { quoteToTotals } from '../../../../email/quote-template';import { QuotePDF } from '../../../../pdf/QuotePDF';import { pdf } from '@react-pdf/renderer';
export async function GET(_: Request, { params }: { params: { id: string }}) {
  const id = params.id;
  const { data: quote } = await supabaseAdmin.from('quotes').select('*').eq('id', id).single();
  const { data: lines } = await supabaseAdmin.from('quote_lines').select('*').eq('quote_id', id);
  if (!quote) return NextResponse.json({ error:'not found' }, { status:404 });
  const company = { name: process.env.NEXT_PUBLIC_COMPANY_NAME||'INGAP', email: process.env.NEXT_PUBLIC_COMPANY_EMAIL||'-' };
  const totals = quoteToTotals(quote, lines||[]);
  const out = await pdf(<QuotePDF company={company} quote={quote} lines={lines||[]} totals={totals} />).toBuffer();
  return new Response(out, { headers: { 'Content-Type':'application/pdf','Content-Disposition':`inline; filename="COT-${quote.number||id}.pdf"` }});
}