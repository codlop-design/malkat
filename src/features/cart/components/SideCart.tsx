"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ShoppingBag, X } from "lucide-react";

import BookLoader from "@/src/components/BookLoader";
import { Button } from "@/src/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/src/components/ui/drawer";
import CartSections, {
  PlaceOrderButton,
} from "@/src/features/cart/components/CartSections";
import SideCartSkeleton from "@/src/features/cart/components/SideCartSkeleton";
import { useCart } from "@/src/features/cart/context/CartProvider";
import type { SideCartProps } from "@/src/features/cart/types/cart-types";

const SideCart = ({ isLoading = false }: SideCartProps) => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const { itemCount, isHydrated } = useCart();
  const shouldReduceMotion = useReducedMotion();
  const showSkeleton = isLoading || !isHydrated;

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (pathname === "/cart" && open) {
      setOpen(false);
    }
  }

  return (
    <Drawer direction="left" open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button
          className="relative size-9 shrink-0 gap-0 rounded-full border-primary/30 bg-[#E8F6F4]/60 p-0 text-primary shadow-xs transition-all hover:border-primary/60 hover:bg-[#E8F6F4] hover:text-primary sm:h-[46px] sm:w-auto sm:gap-2 sm:px-4"
          variant="outline"
          aria-busy={showSkeleton}
          aria-label={itemCount > 0 ? `السلة (${itemCount})` : "السلة"}
        >
          {showSkeleton ? (
            <BookLoader size="xs" label="جارٍ تحميل السلة" showLabel={false} />
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="size-4 sm:size-[18px]"
              aria-hidden
            >
              <path
                d="M3.06164 14.4413L3.42688 12.2985C3.85856 9.76583 4.0744 8.49951 4.92914 7.74975C5.78389 7 7.01171 7 9.46734 7H14.5327C16.9883 7 18.2161 7 19.0709 7.74975C19.9256 8.49951 20.1414 9.76583 20.5731 12.2985L20.9384 14.4413C21.5357 17.946 21.8344 19.6983 20.9147 20.8491C19.995 22 18.2959 22 14.8979 22H9.1021C5.70406 22 4.00504 22 3.08533 20.8491C2.16562 19.6983 2.4643 17.946 3.06164 14.4413Z"
                stroke="var(--primary)"
                strokeWidth="1.5"
              />
              <path
                d="M7.5 9L7.71501 5.98983C7.87559 3.74176 9.7462 2 12 2C14.2538 2 16.1244 3.74176 16.285 5.98983L16.5 9"
                stroke="var(--primary)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
          <span className="hidden text-sm font-semibold sm:inline">السلة</span>
          <AnimatePresence mode="popLayout" initial={false}>
            {itemCount > 0 ? (
              <motion.span
                key={itemCount}
                initial={shouldReduceMotion ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={shouldReduceMotion ? undefined : { scale: 0.6, opacity: 0 }}
                transition={{ type: "spring", stiffness: 450, damping: 24 }}
                className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white sm:static sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[11px]"
              >
                {itemCount > 99 ? "99+" : itemCount}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </Button>
      </DrawerTrigger>
      <DrawerContent className="flex h-full w-full! max-w-md! flex-col border-none! bg-white shadow-[0_24px_64px_rgba(14,63,58,0.18)] sm:rounded-e-[28px]">
        <DrawerHeader className="flex-row items-center justify-between border-b border-[#E8ECEB] bg-linear-to-b from-[#F4FAF9] to-white px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F6F4] text-primary ring-1 ring-primary/15">
              <ShoppingBag className="size-5" strokeWidth={1.85} aria-hidden />
            </span>
            <div className="flex items-center gap-2">
              <DrawerTitle className="text-start text-base font-bold text-[#171717] sm:text-lg">
                حقيبة التسوق
              </DrawerTitle>
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-white">
                {itemCount}
              </span>
            </div>
          </div>

          <DrawerClose asChild>
            <button
              type="button"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#E5ECEA] bg-white text-[#525252] transition-colors hover:border-primary/30 hover:bg-[#E8F6F4] hover:text-primary"
              aria-label="إغلاق"
            >
              <X className="size-4.5" strokeWidth={2} />
            </button>
          </DrawerClose>
        </DrawerHeader>

        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {showSkeleton ? (
            <SideCartSkeleton />
          ) : itemCount === 0 ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-4 text-center">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-[#E8F6F4] text-primary ring-8 ring-[#F4FAF9]">
                <ShoppingBag className="size-7" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="space-y-1">
                <p className="text-base font-bold text-[#171717]">
                  حقيبة التسوق فارغة
                </p>
                <p className="text-sm text-[#666666]">
                  أضف منتجاتك أو دوراتك المفضلة لتظهر هنا.
                </p>
              </div>
              <DrawerClose asChild>
                <Link
                  href="/bundle-products"
                  className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-[#F4FAF9] px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:border-primary hover:bg-[#E8F6F4]"
                >
                  <span>تصفح المنتجات</span>
                  <ArrowLeft className="size-4" strokeWidth={2} aria-hidden />
                </Link>
              </DrawerClose>
            </div>
          ) : (
            <CartSections />
          )}
        </div>

        {itemCount > 0 ? (
          <DrawerFooter className="gap-2.5 border-t border-[#E8ECEB] bg-[#FAFDFC] px-6 py-5">
            <PlaceOrderButton
              className="h-12 w-full gap-2 rounded-full bg-primary bg-linear-to-l from-[#008075] to-[#006B62] py-3 text-base font-bold text-white shadow-[0_8px_22px_rgba(0,128,117,0.24)] transition-all hover:shadow-[0_12px_28px_rgba(0,128,117,0.34)]"
              onSuccess={() => setOpen(false)}
            />
            <DrawerClose asChild>
              <Link
                href="/cart"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-primary/30 bg-white px-4 text-sm font-bold text-primary transition-colors hover:border-primary hover:bg-[#E8F6F4]"
              >
                <span>عرض السلة</span>
                <ArrowLeft className="size-4" strokeWidth={2} aria-hidden />
              </Link>
            </DrawerClose>
          </DrawerFooter>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
};

export default SideCart;
