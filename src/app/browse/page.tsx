import type { Metadata } from 'next';
import { Browse } from '@/features/browse/Browse';

export const metadata: Metadata = { title: 'Browse', description: 'Every film on ReelRoom, by kind, decade and length.' };
export default function Page() { return <Browse />; }
