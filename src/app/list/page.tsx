import type { Metadata } from 'next';
import { MyList } from '@/components/ui';

export const metadata: Metadata = { title: 'My list' };
export default function Page() { return <MyList />; }
