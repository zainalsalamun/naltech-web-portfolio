import Burger from './Burger';
import './burger.css';
export const metadata = {
  title: 'NALA Burger — The Big Stack',
  description:
    'Jelajahi setiap lapisan The Big Stack dan racik burger pilihanmu sendiri.',
  alternates: { canonical: '/demo/nala-burger' },
};
export default function Page() {
  return <Burger />;
}
