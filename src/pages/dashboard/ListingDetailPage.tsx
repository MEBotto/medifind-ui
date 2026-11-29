import { useParams } from 'react-router-dom';
import { skipToken } from '@reduxjs/toolkit/query';
import { useGetListingDetailQuery } from '@/features/catalog/catalogApi';

import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export default function ListingDetailPage() {
  const { listingId } = useParams();
  const { isLoading } = useGetListingDetailQuery(listingId ?? skipToken);
  if (isLoading) return <SectionSkeleton />;
  return null;
}
