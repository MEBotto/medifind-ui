import { useParams } from 'react-router-dom';
import { skipToken } from '@reduxjs/toolkit/query';
import { useGetCatalogProductQuery } from '@/features/catalog/catalogApi';

import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export default function ProductDetailPage() {
  const { productId } = useParams();
  const { isLoading } = useGetCatalogProductQuery(productId ?? skipToken);
  if (isLoading) return <SectionSkeleton />;
  return null;
}
