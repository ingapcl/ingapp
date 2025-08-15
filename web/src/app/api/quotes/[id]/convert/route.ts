import { NextResponse } from 'next/server';import { supabaseAdmin } from '../../../../lib/supabase';
export async function POST(_: Request, { params }: { params: { id: string }}) {
  const id = params.id;
  const { data: quote } = await supabaseAdmin.from('quotes').select('*').eq('id', id).single();
  if (!quote) return NextResponse.json({ error:'not found' }, { status:404 });
  if (quote.status !== 'accepted') return NextResponse.json({ error:'must accept first' }, { status:400 });
  const { data: lines } = await supabaseAdmin.from('quote_lines').select('*').eq('quote_id', id);
  const { data: project } = await supabaseAdmin.from('projects').select('*').eq('id', quote.project_id).single();
  if (!project) return NextResponse.json({ error:'project not found' }, { status:404 });
  await supabaseAdmin.from('projects').update({ status:'active' }).eq('id', project.id);
  await supabaseAdmin.from('cost_baselines').update({ is_active:false }).eq('project_id', project.id);
  const { data: baseline, error: bErr } = await supabaseAdmin.from('cost_baselines').insert({ project_id: project.id, version: 1, is_active: true }).select('*').single();
  if (bErr || !baseline) return NextResponse.json({ error:'baseline error' }, { status:500 });
  const rows = (lines||[]).map((l:any)=>({ baseline_id: baseline.id, wbs_id: l.wbs_id, category:'cotizacion', qty: l.qty||1, unit_cost: l.unit_cost }));
  if (rows.length) await supabaseAdmin.from('cost_baseline_lines').insert(rows);
  return NextResponse.json({ ok:true, baseline_id: baseline.id });
}