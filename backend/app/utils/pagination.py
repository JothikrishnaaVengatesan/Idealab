from typing import TypeVar, Generic, List, Optional
from pydantic import BaseModel

T = TypeVar("T")


class PageMeta(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class PagedResponse(BaseModel, Generic[T]):
    success: bool = True
    data: List[T]
    meta: PageMeta


def paginate(page: int, limit: int) -> tuple[int, int]:
    """Returns (offset, limit) for SQLAlchemy queries."""
    page = max(1, page)
    limit = min(100, max(1, limit))
    offset = (page - 1) * limit
    return offset, limit
