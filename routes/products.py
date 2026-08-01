"""Shop listing + product detail routes."""
from flask import Blueprint, abort, render_template, request

from data.store import CATEGORIES, filter_products, get_product, related

products_bp = Blueprint("products", __name__)

SORTS = [
    {"value": "newest", "label": "Newest"},
    {"value": "price-asc", "label": "Price: Low to High"},
    {"value": "price-desc", "label": "Price: High to Low"},
]


@products_bp.route("/shop")
def shop():
    category = request.args.get("category", "").strip()
    tag = request.args.get("tag", "").strip()
    sale = request.args.get("sale", "").strip()
    q = request.args.get("q", "").strip()
    sort = request.args.get("sort", "newest")

    if category not in {c["slug"] for c in CATEGORIES}:
        category = ""
    if tag not in {"new", "bestseller"}:
        tag = ""
    if sale not in {"1"}:
        sale = ""
    if sort not in {s["value"] for s in SORTS}:
        sort = "newest"

    products = filter_products(category=category, tag=tag, sale=sale, q=q, sort=sort)

    return render_template(
        "shop.html",
        products=products,
        active_category=category,
        active_tag=tag,
        active_sale=sale,
        query=q,
        active_sort=sort,
        sorts=SORTS,
    )


@products_bp.route("/product/<slug>")
def detail(slug):
    product = get_product(slug)
    if product is None:
        abort(404)
    return render_template("product.html", product=product, related=related(product))
