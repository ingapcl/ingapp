import { NextResponse } from 'next/server';import { supabaseAdmin } from '../../../lib/supabase';
function pad(n:number, size:number){ return n.toString().padStart(size,'0'); }
export async function POST() {
  const year = new Date().getFullYear();
  // Busca máximo correlativo del año
  const prefix = `COT-${year}-`;
  const { data, error } = await supabaseAdmin.from('quotes').select('number').ilike('number', `${prefix}%`);
  if (error) return NextResponse.json({ error: error.message }, { status:500 });
  let max = 0;
  (data||[]).forEach((r:any)=>{ const m = String(r.number||'').match(/^COT-(\d{4})-(\d{4})$/); if(m && Number(m[1])===year){ max = Math.max(max, Number(m[2])); } });
  const next = max + 1;
  const number = `${prefix}${pad(next,4)}`;
  return NextResponse.json({ number });
}