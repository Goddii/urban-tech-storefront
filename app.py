"""Urban Fit - streetwear e-commerce storefront (Flask + Jinja2 + Tailwind).

Run:  python app.py   (then open http://127.0.0.1:5000)
"""
import os

from flask import Flask, render_template

from data.cart import cart_count
from data.store import CATEGORIES
from routes.cart import cart_bp
from routes.main import main_bp
from routes.products import products_bp


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "urban-fit-dev-secret")
    app.json.ensure_ascii = False

    app.register_blueprint(main_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(cart_bp)

    @app.template_filter("money")
    def money(value):
        return f"${value:,.2f}"

    @app.context_processor
    def inject_globals():
        return {
            "categories": CATEGORIES,
            "cart_count": cart_count(),
            "site_name": "URBAN FIT",
            "free_shipping_threshold": 75,
        }

    @app.errorhandler(404)
    def not_found(_error):
        return render_template("404.html"), 404

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
