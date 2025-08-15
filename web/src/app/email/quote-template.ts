export function quoteToTotals(quote:any, lines:any[]) {
  const linesNet = lines.map(l => {
    const net = l.discount_is_percent ? (l.qty*l.unit_price)*(1 - (l.line_discount||0)/100) : (l.qty*l.unit_price) - (l.line_discount||0);
    return {...l, net_line: Math.max(Math.round(net*100)/100, 0)};
  });
  const subtotal = Math.round(linesNet.reduce((s,l)=>s+(l.net_line||0),0)*100)/100;
  const afterGlobal = quote.discount_is_percent ? subtotal*(1-(quote.global_discount||0)/100) : subtotal - (quote.global_discount||0);
  const net = Math.max(Math.round(afterGlobal*100)/100,0);
  const iva = Math.round(net*0.19*100)/100;
  const total = Math.round((net+iva)*100)/100;
  return { subtotal, net, iva, total, global_discount: quote.global_discount||0, discount_is_percent: quote.discount_is_percent };
}

export function renderQuoteEmail(company:any, quote:any, lines:any[], totals:any) {
  return `<div style='font-family:Arial,sans-serif'>
    <h2>${company.name} — Cotización ${quote.number||''}</h2>
    <p>Validez: ${quote.valid_until||'—'}</p>
    <table style='width:100%;border-collapse:collapse'><thead>
      <tr><th style='text-align:left'>Descripción</th><th>Cant.</th><th style='text-align:right'>Precio</th><th style='text-align:right'>Neto</th></tr>
    </thead><tbody>
      ${lines.map((l:any)=>`<tr>
        <td>${l.description||''}</td><td style='text-align:center'>${l.qty}</td>
        <td style='text-align:right'>$${Number(l.unit_price).toLocaleString()}</td>
        <td style='text-align:right'>$${Number(l.net_line).toLocaleString()}</td>
      </tr>`).join('')}
    </tbody></table>
    <p>Subtotal: <b>$${totals.subtotal.toLocaleString()}</b><br/>IVA (19%): <b>$${totals.iva.toLocaleString()}</b><br/>Total: <b>$${totals.total.toLocaleString()}</b></p>
  </div>`;
}
