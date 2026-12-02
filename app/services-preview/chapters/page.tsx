import type { Metadata } from 'next';
import ServiceStudies from '../ServiceStudies';

export const metadata: Metadata = { title: 'Services scroll chapters preview', robots: { index: false, follow: false } };

export default function Page() {
  return <main className="wrap block" id="main"><ServiceStudies initialChapters /></main>;
}
