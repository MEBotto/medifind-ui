import { Navigate, useParams } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";

import { SectionSkeleton } from "@/components/common/SectionSkeleton";

import { useGetListingDetailQuery } from "@/features/catalog/catalogApi";

import { demoProductListings } from "@/features/catalog/demoProducts";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

import { ProductDetailNotFound } from "@/features/catalog/components/ProductDetailNotFound";

export default function ListingDetailPage() {
  const { listingId } = useParams<{
    listingId: string;
  }>();

  const demoListing = demoProductListings.find(
    ({ availability }) => availability.listingId === listingId,
  );

  const { data, isLoading, isFetching, isError } = useGetListingDetailQuery(
    listingId && !demoListing ? listingId : skipToken,
  );

  if (demoListing) {
    return (
      <Navigate
        replace
        to={catalogRoutes.pharmacyProduct(
          demoListing.product.id,
          demoListing.availability.pharmacy.id,
        )}
      />
    );
  }

  if (isLoading || isFetching) {
    return <SectionSkeleton />;
  }

  if (isError) {
    return (
      <ProductDetailNotFound
        title="No pudimos cargar el producto"
        description="La publicación no está disponible o no pudimos obtener su información."
      />
    );
  }

  if (data) {
    return (
      <Navigate
        replace
        to={catalogRoutes.pharmacyProduct(data.product.id, data.pharmacy.id)}
      />
    );
  }

  return <ProductDetailNotFound />;
}
