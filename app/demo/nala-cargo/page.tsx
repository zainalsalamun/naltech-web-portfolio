import Cargo from './Cargo';
import './cargo.css';
export const metadata = {
  title: 'NALA Cargo — Logistik antarpulau',
  description:
    'Ikuti perjalanan kontainer dari Tanjung Priok ke Tanjung Perak dalam simulasi logistik 3D.',
  alternates: { canonical: '/demo/nala-cargo' },
};
export default function Page() {
  return <Cargo />;
}
