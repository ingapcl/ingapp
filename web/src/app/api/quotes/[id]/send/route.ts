import { NextResponse } from 'next/server';import nodemailer from 'nodemailer';
import { supabaseAdmin } from '../../../../../lib/supabase';import { renderQuoteEmail, quoteToTotals } from '../../../../../email/quote-template';
import { QuotePDF } from '../../../../../pdf/QuotePDF';import { pdf } from '@react-pdf/renderer';

export async function POST(req: Request, { params }: { params: { id: string }}) {
  const id = params.id; const body = await req.json().catch(()=>({})); const { to } = body||{};
  if (!to) return NextResponse.json({ error: 'Missing recipient' }, { status: 400 });

  const { data: quote } = await supabaseAdmin.from('quotes').select('*').eq('id', id).single();
  const { data: lines } = await supabaseAdmin.from('quote_lines').select('*').eq('quote_id', id);
  if (!quote) return NextResponse.json({ error:'not found' }, { status:404 });

  const company = {
    name: process.env.NEXT_PUBLIC_COMPANY_NAME || 'INGAP Soluciones',
    rut: process.env.NEXT_PUBLIC_COMPANY_RUT || '—',
    email: process.env.NEXT_PUBLIC_COMPANY_EMAIL || '—',
    phone: process.env.NEXT_PUBLIC_COMPANY_PHONE || '—',
    address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || '—',
  };
  const totals = quoteToTotals(quote, lines||[]);
  const html = renderQuoteEmail(company, quote, lines||[], totals);

  // PDF buffer
  const pdfBuffer = await pdf(<QuotePDF company={company} quote={quote} lines={lines||[]} totals={totals} />).toBuffer();

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: `Cotización ${quote.number || ''}`,
    html,
    attachments: [{ filename: `COT-${quote.number||id}.pdf`, content: pdfBuffer }]
  });

  return NextResponse.json({ ok: true, messageId: info.messageId });
}