import Airline from './Airline';
import './flight.css';
export const metadata = {
  title: 'NALA Airlines — Dari hanggar ke udara',
  description:
    'Jelajahi pesawat dalam 3D, pilih perjalanan, dan buat boarding pass simulasi.',
  alternates: { canonical: '/demo/nala-airlines' },
};
export default function Page() {
  return <Airline />;
}
