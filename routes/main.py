"""Home page routes."""
from flask import Blueprint, render_template

from data.store import get_featured

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def home():
    featured = get_featured(8)
    looks = [
        {"title": "Look 01", "name": "Oversized Hoodie", "slug": "oversized-hoodie",
         "image": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80"},
        {"title": "Look 02", "name": "Raw Denim Jacket", "slug": "raw-denim-jacket",
         "image": "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80"},
        {"title": "Look 03", "name": "Court Low Sneaker", "slug": "court-low-sneaker",
         "image": "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80"},
        {"title": "Look 04", "name": "Chaos Hoodie", "slug": "chaos-hoodie",
         "image": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80"},
        {"title": "Look 05", "name": "Track Jacket", "slug": "track-jacket",
         "image": "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80"},
        {"title": "Look 06", "name": "Utility Cargo Pant", "slug": "utility-cargo-pant",
         "image": "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80"},
    ]
    return render_template("home.html", featured=featured, looks=looks)
