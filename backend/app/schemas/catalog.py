from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, model_validator


class CategoryCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=40)
    description: str | None = Field(default=None, max_length=240)
    sort_order: int = Field(default=0, ge=0, le=999)
    is_active: bool = True


class CategoryUpdateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=40)
    description: str | None = Field(default=None, max_length=240)
    sort_order: int = Field(default=0, ge=0, le=999)
    is_active: bool = True


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    shop_id: str
    title: str
    slug: str
    description: str | None
    sort_order: int
    is_active: bool
    created_at: datetime


class ProductBase(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=10, max_length=4000)
    short_description: str = Field(min_length=4, max_length=180)
    size_label: str | None = Field(default=None, max_length=40)
    is_food: bool = False
    weight_grams: int | None = Field(default=None, ge=10, le=20000)
    price: float = Field(ge=1, le=100000)
    old_price: float | None = Field(default=None, ge=1, le=100000)
    image_url: HttpUrl | None = None
    gallery: list[HttpUrl] = Field(default_factory=list)
    stock_status: str = Field(pattern=r"^(in_stock|low_stock|out_of_stock)$")
    featured: bool = False
    category_id: str | None = None
    is_active: bool = True

    @model_validator(mode="after")
    def validate_food_weight(self) -> "ProductBase":
        if self.is_food and self.weight_grams is None:
            raise ValueError("Для еды укажите граммовку.")
        return self


class ProductCreateRequest(ProductBase):
    pass


class ProductUpdateRequest(ProductBase):
    pass


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    shop_id: str
    category_id: str | None
    title: str
    slug: str
    description: str
    short_description: str
    size_label: str | None
    is_food: bool
    weight_grams: int | None
    price: float
    old_price: float | None
    image_url: str | None
    gallery: list[str]
    stock_status: str
    featured: bool
    is_active: bool
    created_at: datetime
