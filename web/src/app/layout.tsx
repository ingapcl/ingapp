export const metadata = { title: 'INGAP App' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es"><body>{children}</body></html>
  );
}
