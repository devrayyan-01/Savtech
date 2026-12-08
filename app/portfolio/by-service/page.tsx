import { services } from '../../../lib/catalog';
import PortfolioListing from '../PortfolioListing';
export { metadata } from '../page';

export default async function FilteredPortfolio({ searchParams }: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const requested = (await searchParams).service;
  return <PortfolioListing service={services.find(item => item.name === requested)?.name} />;
}
