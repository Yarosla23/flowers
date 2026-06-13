import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useMyShops } from "@/hooks/api/use-shop";

export function useCurrentShop() {
  const query = useMyShops();
  const shop = query.data?.[0]?.shop;

  return { shop, shopId: shop?.id, isLoading: query.isLoading };
}

export function useRequireShop() {
  const navigate = useNavigate();
  const { shop, shopId, isLoading } = useCurrentShop();

  useEffect(() => {
    if (!isLoading && !shopId) {
      navigate("/dashboard/onboarding", { replace: true });
    }
  }, [isLoading, shopId, navigate]);

  return { shop, shopId, isLoading };
}
