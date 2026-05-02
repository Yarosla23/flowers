import Link from "next/link";

import { deleteProductAction } from "@/actions/products";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireShopMembership } from "@/lib/auth";
import { getShopProducts } from "@/lib/queries";
import { cn, formatMoney } from "@/lib/utils";

export default async function DashboardProductsPage() {
  const membership = await requireShopMembership();
  const products = await getShopProducts(membership.shop_id);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Товары</CardTitle>
          <p className="text-sm text-muted-foreground">Управляйте карточками букетов для вашей витрины.</p>
        </div>
        <Link href="/dashboard/products/new" className={cn(buttonVariants())}>
          Новый букет
        </Link>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Название</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Цена</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{product.title}</p>
                    <p className="text-sm text-muted-foreground">{product.short_description}</p>
                  </div>
                </TableCell>
                <TableCell>{product.category?.title ?? "Без категории"}</TableCell>
                <TableCell>{formatMoney(Number(product.price))}</TableCell>
                <TableCell>
                  {product.stock_status === "in_stock"
                    ? "В наличии"
                    : product.stock_status === "low_stock"
                      ? "Мало"
                      : "Нет в наличии"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/dashboard/products/${product.id}/edit`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      Изменить
                    </Link>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <Button variant="ghost" size="sm">Удалить</Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
