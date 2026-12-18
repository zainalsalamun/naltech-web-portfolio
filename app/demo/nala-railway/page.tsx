import Railway from './Railway';
import './rail.css';
export const metadata = {
  title: 'NALA Railway — Perjalanan interaktif 3D',
  description:
    'Rakit kereta, lihat perjalanan dari kabin masinis, dan coba simulasi pesan tiket NALA Railway.',
  alternates: { canonical: '/demo/nala-railway' },
};
export default function Page() {
  return <Railway />;
}
