import { redirect } from "next/navigation";

import PageHeader from "@/src/components/PageHeader";
import { getServerUser } from "@/src/features/auth/session.server";
import { getUserRole } from "@/src/features/auth/roles";
import CartPageContent from "@/src/features/cart/components/CartPageContent";

const CartPage = async () => {
  const user = await getServerUser();

  if (!user) redirect("/login");
  if (getUserRole(user) !== "student") redirect("/profile");

  return (
    <>
      <PageHeader
        title="سلة الطلبات الخاصة بك"
        breadcrumbs={[{ label: "الرئيسية", href: "/" }, { label: "السلة" }]}
      />
      <CartPageContent />
    </>
  );
};

export default CartPage;
