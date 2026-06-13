import { OrdersWorkspace } from "@/components/dashboard/orders-workspace";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOrders } from "@/hooks/api/use-orders";
import { useRequireShop } from "@/hooks/use-current-shop";

export default function OrdersPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: orders, isLoading: ordersLoading } = useOrders(shopId ?? "", !!shopId);

  if (shopLoading || ordersLoading || !orders || !shopId) {
    return <AppLoadingScreen />;
  }

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Операционный поток</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Заказы</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Управляйте статусами и контролируйте все активные доставки в одном месте.
        </p>
      </section>

      <Card className="border-primary/15 bg-primary/5">
        <CardHeader>
          <CardTitle>Как работать с заказами</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-foreground/85">
          <p>1. Новый заказ приходит в статусе `Ожидает`.</p>
          <p>2. После звонка или подтверждения в Telegram переведите его в `Подтверждён`.</p>
          <p>3. Когда букет передан курьеру, поставьте `В доставке`.</p>
          <p>4. После вручения заказа клиенту отметьте `Завершён`.</p>
          <p>5. Если заказ не состоялся, выберите `Отменён`.</p>
        </CardContent>
      </Card>

      {orders.length > 0 ? (
        <OrdersWorkspace shopId={shopId} orders={orders} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Заказы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-[1.2rem] border border-dashed border-border bg-white/82 px-4 py-8 text-center">
              <p className="text-sm font-semibold">Заказов пока нет</p>
              <p className="mt-1 text-sm text-muted-foreground">
                После первых покупок здесь появится лента заказов и управление статусами.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
