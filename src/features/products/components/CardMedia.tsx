"use client";

import Image from "next/image";
import Link from "next/link";
import CircularLoader from "@/src/components/CircularLoader";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/src/components/ui/avatar";

import AddToCartButton from "@/src/features/cart/components/AddToCartButton";
import { useAuth } from "@/src/features/auth/context/AuthProvider";
import { getUserRole } from "@/src/features/auth/roles";
import type { AddToCartPayload } from "@/src/features/cart/types/cart-types";
import FavouriteButton from "@/src/features/products/components/FavouriteButton";
import { useFavourites } from "@/src/features/products/context/FavouritesProvider";
import { useProductIsBought } from "@/src/features/products/hooks/useProductIsBought";
import type { CatalogSectionKey } from "@/src/features/products/types";

type CardMediaProps = {
  imageSrc: string;
  href?: string;
  cartLabel?: string;
  category?: CatalogSectionKey;
  slug?: string;
  onFavouriteChange?: (isFavourite: boolean) => void;
  favouriteSyncMode?: "none" | "product";
  cartPayload?: AddToCartPayload;
  isBought?: boolean;
};

export default function CardMedia({
  imageSrc,
  href = "#",
  cartLabel = "طلب المنتج",
  category,
  slug,
  onFavouriteChange,
  favouriteSyncMode = "none",
  cartPayload,
  isBought = false,
}: CardMediaProps) {
  const { isAuthenticated, isAuthReady, user } = useAuth();
  const { isReady, hasPurchase } = useFavourites();
  const role = getUserRole(user);
  const isTeacherCourse =
    isAuthReady &&
    isAuthenticated &&
    (role === "instructor" || role === "organization") &&
    category === "courses";
  const purchased = useProductIsBought(category, slug, isBought);
  const isDirectJoin = cartPayload?.isFree === true;
  const hasProductIdentity = Boolean(category && slug);
  const isResolvingPurchase =
    favouriteSyncMode === "product" &&
    hasProductIdentity &&
    ((isDirectJoin && !isAuthReady) ||
      (isAuthenticated &&
        isAuthReady &&
        (!isReady || !hasPurchase(category as CatalogSectionKey, slug as string))));

  return (
    <div className="relative aspect-4/3 w-full shrink-0">
      <Link href={href} className="absolute inset-0 z-1 block" tabIndex={-1}>
        <Image
          src={imageSrc}
          alt=""
          fill
          className="object-cover"
          sizes="260px"
        />
      </Link>
      {category && slug ? (
        <FavouriteButton
          category={category}
          slug={slug}
          syncMode={favouriteSyncMode}
          onFavouriteChange={onFavouriteChange}
          className="absolute top-3 inset-s-3 z-10 size-9"
        />
      ) : null}
      {!isTeacherCourse && cartPayload && isResolvingPurchase && isDirectJoin ? (
        <AddToCartButton
          payload={cartPayload}
          label={cartLabel}
          className="absolute bottom-3 inset-e-3 z-10 size-10"
          forceLoading
        />
      ) : !isTeacherCourse && cartPayload && isResolvingPurchase ? (
        <button
          type="button"
          disabled
          className="absolute bottom-3 inset-e-3 z-10 flex size-10 items-center justify-center rounded-full bg-primary text-white shadow-md"
          aria-label="جاري التحقق من حالة المنتج"
          aria-busy="true"
        >
          <CircularLoader size="sm" />
        </button>
      ) : !isTeacherCourse && cartPayload && !purchased ? (
        <AddToCartButton
          payload={cartPayload}
          label={cartLabel}
          className="absolute bottom-3 inset-e-3 z-10 size-10"
        />
      ) : null}
    </div>
  );
}

function StarIcon() {
  return (
    <svg
      className="size-4 fill-[#F5B800] text-[#F5B800]"
      viewBox="0 0 20 20"
      aria-hidden
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

export function RatingBadge({
  rating,
  count,
}: {
  rating?: number;
  count?: number;
}) {
  if (!rating || rating <= 0) {
    return null;
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#E8F4FC] px-2 py-1 text-sm font-medium text-[#1F1F1F]">
      <StarIcon />
      {rating}
      {count != null && count > 0 ? (
        <span className="text-xs text-[#717171]">({count})</span>
      ) : null}
    </span>
  );
}

export function CatalogCardMetaRow({
  rating,
  ratingCount,
  children,
}: {
  rating?: number;
  ratingCount?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      <RatingBadge rating={rating} count={ratingCount} />
    </div>
  );
}

export function CatalogCardContributorRow({
  name,
  image,
}: {
  name?: string;
  image?: string;
}) {
  if (!name?.trim()) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Avatar className="size-8 shrink-0">
        {image ? <AvatarImage src={image} alt="" /> : null}
        <AvatarFallback>{name.charAt(0)}</AvatarFallback>
      </Avatar>
      <span className="text-sm text-[#454545]">{name}</span>
    </div>
  );
}
