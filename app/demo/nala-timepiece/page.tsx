import Timepiece from './Timepiece';
import './timepiece.css';
export const metadata = {
  title: 'Aureum 01 — NALA Timepiece',
  description:
    'Jelajahi jam mekanis Aureum 01 dari dial hingga roda gigi melalui tur interaktif 3D.',
  alternates: { canonical: '/demo/nala-timepiece' },
};
export default function Page() {
  return <Timepiece />;
}
