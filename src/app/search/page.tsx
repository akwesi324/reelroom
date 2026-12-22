import type { Metadata } from 'next';
import { Search } from '@/features/search/Search';

export const metadata: Metadata = { title: 'Search' };
export default function Page() { return <Search />; }
