import './globals.css';
export const metadata = {
  title: 'Vividera — Lugares que habitar',
  description: 'Estudio de interiorismo, reformas y diseño de espacios. Laboratorio de visualización 3D.'
};
export default function RootLayout({ children }) {
  return <html lang="es"><body>{children}</body></html>;
}
