import Motors from './Motors';
import './motors.css';
export const metadata = {
  title: 'NALA Motors — NIMAX, PICEX, VAKRIYO & R07',
  description:
    'Rakit konsep skuter dan motor sport melalui scroll, jelajahi jalur pegunungan dan pilih spesifikasi favoritmu.',
  alternates: { canonical: '/demo/nala-motors' },
};
export default function Page() {
  return <Motors />;
}
