import { CustomersWorkspace } from "@/components/dashboard/customers-workspace";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCustomers } from "@/hooks/api/use-customers";
import { useRequireShop } from "@/hooks/use-current-shop";

export default function CustomersPage() {
  const { shopId, isLoading: shopLoading } = useRequireShop();
  const { data: customerList, isLoading: customersLoading } = useCustomers(shopId ?? "", 1, 100, !!shopId);

  if (shopLoading || customersLoading || !customerList) {
    return <AppLoadingScreen />;
  }

  return (
    <div className="grid gap-6">
      <section className="panel-muted px-5 py-5">
        <p className="eyebrow-label">Клиентская база</p>
        <h2 className="mt-2 font-display text-3xl font-semibold leading-none sm:text-4xl">Клиенты</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Контакты и история заказов, чтобы проще запускать повторные продажи.
        </p>
      </section>

      {customerList.items.length > 0 ? (
        <CustomersWorkspace customers={customerList.items} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Список клиентов</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-[1.2rem] border border-dashed border-border bg-white/82 px-4 py-8 text-center">
              <p className="text-sm font-semibold">Пока нет клиентов</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Список начнёт заполняться после первых оформленных заказов.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
