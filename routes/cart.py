"""Cart routes: page, add (JSON or form), update, remove."""
from flask import Blueprint, jsonify, redirect, render_template, request, url_for

from data.cart import (
    add_item,
    cart_count,
    get_cart,
    remove_item,
    shipping,
    subtotal,
    total,
    update_item,
)

cart_bp = Blueprint("cart", __name__)


def _to_int(raw, default=1):
    """Coerce a client-supplied quantity to an int; fall back on garbage input."""
    try:
        value = int(raw)
    except (TypeError, ValueError):
        return default
    return value if value > 0 else default


@cart_bp.route("/cart")
def view():
    lines = get_cart()
    return render_template(
        "cart.html",
        lines=lines,
        subtotal=subtotal(),
        shipping=shipping(),
        total=total(),
    )


@cart_bp.post("/cart/add")
def add():
    if request.is_json:
        data = request.get_json(silent=True) or {}
        slug = data.get("slug", "")
        size = data.get("size", "One Size")
        qty = _to_int(data.get("qty"), 1)
    else:
        slug = request.form.get("slug", "")
        size = request.form.get("size", "One Size")
        qty = _to_int(request.form.get("qty"), 1)

    entry = add_item(slug, size, qty)

    if request.is_json:
        if entry is None:
            return jsonify({"ok": False, "error": "Product not found"}), 404
        return jsonify({"ok": True, "count": cart_count()})

    next_url = request.form.get("next") or url_for("cart.view")
    return redirect(next_url)


@cart_bp.post("/cart/update/<key>")
def update(key):
    qty = _to_int(request.form.get("qty"), 1)
    update_item(key, qty)
    return redirect(url_for("cart.view"))


@cart_bp.post("/cart/remove/<key>")
def remove(key):
    remove_item(key)
    return redirect(url_for("cart.view"))
