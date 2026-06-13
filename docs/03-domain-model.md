# 03. Сущности и модель данных

## Общее

База данных построена вокруг мультитенантности: практически все бизнес-сущности привязаны к `shop_id`.

Источник схемы:

- `supabase/migrations/20260502180000_initial_schema.sql`
- `supabase/migrations/20260504121000_products_size_and_food_fields.sql`

## Основные enum-ы

- `app_role`: `owner | manager | staff`
- `subscription_plan`: `starter | pro | business`
- `subscription_status`: `trialing | active | past_due | canceled | inactive`
- `order_status`: `pending | confirmed | in_delivery | completed | cancelled`
- `order_source`: `telegram_webapp | manual`
- `stock_status`: `in_stock | low_stock | out_of_stock`

## Сущности

### `profiles`

Профиль пользователя (зеркало `auth.users`):

- `id`, `full_name`, `avatar_url`, `is_super_admin`, timestamps

### `shops`

Главная сущность магазина:

- `name`, `slug`, `city`, `phone`, `delivery_zones`
- `subscription_plan`, `is_active`, `created_by`

### `shop_users`

Связь user <-> shop с ролью:

- `shop_id`, `user_id`, `role`
- unique `(shop_id, user_id)`

### `categories`

Категории товаров:

- `shop_id`, `title`, `slug`, `description`
- `sort_order`, `is_active`

### `products`

Карточки товаров:

- `shop_id`, `category_id`, `title`, `slug`
- `description`, `short_description`
- `price`, `old_price`, `image_url`, `gallery`
- `stock_status`, `featured`, `is_active`
- новые поля: `size_label`, `is_food`, `weight_grams`

### `customers`

Клиенты магазина:

- `shop_id`, `name`, `phone`, `email`
- `last_order_at`, `total_orders`
- unique `(shop_id, phone)`

### `orders`

Заказы:

- `shop_id`, `customer_id`, `order_number`
- `status`, `source`
- `subtotal`, `delivery_fee`, `total`, `currency`
- `delivery_name`, `delivery_phone`, `delivery_address`, `delivery_note`, `delivery_at`

### `order_items`

Позиции заказа:

- `order_id`, `product_id`
- `title`, `quantity`, `unit_price`, `total_price`, `image_url`

### `subscriptions`

Подписка магазина:

- `shop_id`, `plan`, `status`
- Stripe поля: `stripe_customer_id`, `stripe_subscription_id`, `stripe_checkout_session_id`
- период: `current_period_start`, `current_period_end`, `cancel_at_period_end`

### `shop_settings`

Операционные настройки:

- `telegram_chat_id`, `support_phone`, `support_url`, `telegram_handle`
- `delivery_fee`, `currency`, `checkout_enabled`
- hero-тексты storefront: `hero_title`, `hero_subtitle`

## Связи

- `shops` 1-* `categories`
- `shops` 1-* `products`
- `shops` 1-* `customers`
- `shops` 1-* `orders`
- `orders` 1-* `order_items`
- `shops` 1-1 `shop_settings`
- `shops` 1-1 `subscriptions`
- `shops` *-* `auth.users` через `shop_users`

## RLS и доступ

Используются функции:

- `is_super_admin()`
- `is_shop_member(shop_id)`
- `is_shop_owner(shop_id)`

Политики:

- член магазина может управлять сущностями своего магазина
- публичное чтение активных `shops/categories/products`
- операции со storage-объектами ограничены папкой `shops/{shopId}` и membership

## Storage

- Bucket: `shop-assets`
- Путь загрузки товарных медиа: `shops/{shopId}/products/...`
- Public read разрешен, запись/обновление/удаление — только членам конкретного магазина.
