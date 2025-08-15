import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
const styles = StyleSheet.create({ page:{padding:32,fontSize:10}, h1:{fontSize:16, marginBottom:8}, row:{flexDirection:'row', justifyContent:'space-between', marginBottom:4} });
export function QuotePDF({ company, quote, lines, totals }: any) {
  return (<Document><Page size='A4' style={styles.page}>
    <Text style={styles.h1}>{company.name} — Cotización {quote.number}</Text>
    <View style={styles.row}><Text>{company.email}</Text><Text>Validez: {quote.valid_until||'—'}</Text></View>
    <Text>Subtotal: ${totals.subtotal}</Text><Text>IVA: ${totals.iva}</Text><Text>Total: ${totals.total}</Text>
  </Page></Document>);
}
