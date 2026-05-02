import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireShopMembership } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardCustomersPage() {
  const membership = await requireShopMembership();
  const supabase = await getSupabaseServerClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("shop_id", membership.shop_id)
    .order("last_order_at", { ascending: false, nullsFirst: false });
  const typedCustomers = (customers ?? []) as Array<{
    id: string;
    name: string;
    phone: string;
    total_orders: number;
    last_order_at: string | null;
  }>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Клиенты</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Имя</TableHead>
              <TableHead>Телефон</TableHead>
              <TableHead>Всего заказов</TableHead>
              <TableHead>Последний заказ</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {typedCustomers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>{customer.name}</TableCell>
                <TableCell>{customer.phone}</TableCell>
                <TableCell>{customer.total_orders}</TableCell>
                <TableCell>{customer.last_order_at ? new Date(customer.last_order_at).toLocaleString("ru-RU") : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
