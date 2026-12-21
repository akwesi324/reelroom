import { Home } from '@/components/ui';
import { films } from '@/lib/films';

export default function Page() {
  return <Home feature={films[0]} />;
}
