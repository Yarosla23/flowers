import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { OrderStatusBadge } from "@/components/dashboard/order-status-badge";
import { OrderStatusControl } from "@/components/dashboard/order-status-control";
import { requireShopMembership } from "@/lib/auth";
import { getShopOrders } from "@/lib/queries";
import { formatMoney } from "@/lib/utils";

export default async function DashboardOrdersPage() {
  const membership = await requireShopMembership();
  const orders = await getShopOrders(membership.shop_id);

  return (
    <div className="grid gap-6">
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

      <Card>
        <CardHeader>
          <CardTitle>Заказы</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Заказ</TableHead>
                <TableHead>Клиент</TableHead>
                <TableHead>Доставка</TableHead>
                <TableHead>Состав</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Изменить</TableHead>
                <TableHead>Сумма</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div className="grid gap-1">
                      <p className="font-medium">#{order.order_number}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.created_at).toLocaleString("ru-RU")}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.delivery_name}</p>
                      <p className="text-sm text-muted-foreground">{order.delivery_phone}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="grid gap-1 text-sm">
                      <p>{order.delivery_address}</p>
                      {order.delivery_at ? (
                        <p className="text-muted-foreground">
                          Доставка: {new Date(order.delivery_at).toLocaleString("ru-RU")}
                        </p>
                      ) : null}
                      {order.delivery_note ? (
                        <p className="text-muted-foreground">Комментарий: {order.delivery_note}</p>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="grid gap-1">
                      {order.order_items.map((item) => (
                        <p key={item.id} className="text-sm">
                          {item.title} x{item.quantity}
                        </p>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <OrderStatusControl orderId={order.id} status={order.status} />
                  </TableCell>
                  <TableCell>{formatMoney(Number(order.total), order.currency)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
