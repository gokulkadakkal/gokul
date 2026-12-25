/**
 * DealNest India — Single Configuration File
 * -------------------------------------------------
 * Change only these values on your phone to customize your store.
 * Note: This file is PUBLIC when hosted on GitHub Pages.
 * NEVER put your Telegram Bot Token, Google Sheet Secret, or
 * private Meesho supplier URLs here. Keep those inside:
 *   1) Google Apps Script Properties (for Telegram Bot & Sheet), and
 *   2) admin.html -> Products tab (stored privately on your device / Sheet).
 */

window.STORE_CONFIG = {
  // Store Identity
  STORE_NAME: "DealNest India",
  TAGLINE: "Smart Home, Kitchen & Gift Finds",
  ANNOUNCEMENT: "FREE Shipping All Over India  •  Cash on Delivery Only  •  7-Day Easy Return",

  // Replace with your WhatsApp Business number (country code + 10 digits, NO + or spaces)
  // Example for +91 9876543210 -> "919876543210"
  WHATSAPP_NUMBER: "919999999999",

  // Optional: Paste your deployed Google Apps Script Web App URL here (ends in /exec)
  // Leave empty ("") to test locally with localStorage + WhatsApp Verification.
  GOOGLE_SCRIPT_URL: "",

  // Optional: Paste your Meta Pixel ID here when you start running Meta Ads
  META_PIXEL_ID: "",

  // Simple UI lock for admin.html (change to your own 4-6 digit PIN)
  // Note: Real backend protection uses ADMIN_SECRET inside Google Apps Script.
  DEFAULT_ADMIN_PIN: "2027",

  // Currency & Policy Copy
  DELIVERY_ESTIMATE: "5–7 working days",
  MAX_QTY_PER_ORDER: 5,

  // Public Catalog (NO Meesho links or wholesale costs here!)
  // Update these items directly or override them via your Google Sheet `Products` tab.
  PUBLIC_PRODUCTS: [
    {
      id: "DN-101",
      title: "360° Rotating Spice Rack Organizer (16 Jars)",
      shortTag: "Best Seller",
      category: "kitchen",
      price: 899,
      mrp: 1799,
      rating: 4.6,
      reviews: 1284,
      image: "images/spice-rack.jpg",
      badge: "50% OFF",
      highlights: [
        "Smooth 360° revolving stainless steel carousel base",
        "16 airtight glass jars keep masala fresh & dry",
        "Saves counter space in compact Indian kitchens"
      ]
    },
    {
      id: "DN-102",
      title: "12-Piece Airtight Kitchen Storage Container Set",
      shortTag: "Low Return",
      category: "kitchen",
      price: 999,
      mrp: 1999,
      rating: 4.7,
      reviews: 942,
      image: "images/containers.jpg",
      badge: "COMBO",
      highlights: [
        "BPA-free crystal-clear stackable pantry jars",
        "Leak-proof silicone seal locks out moisture & ants",
        "Ideal for rice, dal, pasta, dry fruits & snacks"
      ]
    },
    {
      id: "DN-103",
      title: "Foldable Wardrobe Storage Bags (Pack of 3)",
      shortTag: "Space Saver",
      category: "kitchen",
      price: 799,
      mrp: 1599,
      rating: 4.5,
      reviews: 618,
      image: "images/wardrobe-bags.jpg",
      badge: "PACK OF 3",
      highlights: [
        "Clear front viewing window & smooth double zipper",
        "Holds blankets, sarees, winter wear & bedsheets",
        "Reinforced handles; folds flat when empty"
      ]
    },
    {
      id: "DN-104",
      title: "No-Drill 2-Tier Bathroom Corner Rack (Black)",
      shortTag: "Zero Drilling",
      category: "kitchen",
      price: 749,
      mrp: 1499,
      rating: 4.4,
      reviews: 834,
      image: "images/corner-rack.jpg",
      badge: "HOT DEAL",
      highlights: [
        "Rust-proof coated steel for wet bathroom corners",
        "Strong adhesive wall mounts — no holes needed",
        "Includes bottom hooks for loofah & towels"
      ]
    },
    {
      id: "DN-105",
      title: "Motion-Sensor Rechargeable LED Cabinet Light (Pack of 2)",
      shortTag: "Viral Find",
      category: "decor",
      price: 849,
      mrp: 1699,
      rating: 4.6,
      reviews: 1510,
      image: "images/led-lights.jpg",
      badge: "TRENDING",
      highlights: [
        "Auto turns ON when you walk near cabinets or stairs",
        "USB rechargeable — magnetic stick-on mounting",
        "Soft warm white glow protects eyes at night"
      ]
    },
    {
      id: "DN-106",
      title: "Vegetable Chopper + Glass Oil Spray Bottle Combo",
      shortTag: "2-in-1 Combo",
      category: "kitchen",
      price: 899,
      mrp: 1899,
      rating: 4.6,
      reviews: 1126,
      image: "images/chopper-combo.jpg",
      badge: "COMBO",
      highlights: [
        "Multi-blade slicer cuts onions & veggies in seconds",
        "Sleek glass oil spray controls oil while cooking",
        "Easy to wash & completely electricity-free"
      ]
    },
    {
      id: "DN-107",
      title: "Foldable Wooden Laptop & Bed Study Table",
      shortTag: "Work From Bed",
      category: "kitchen",
      price: 999,
      mrp: 1999,
      rating: 4.5,
      reviews: 763,
      image: "images/laptop-table.jpg",
      badge: "50% OFF",
      highlights: [
        "Built-in tablet/phone slot & spill-free cup holder",
        "Anti-slip foldable metal legs store under bed",
        "Perfect for students, WFH & morning tea"
      ]
    },
    {
      id: "DN-108",
      title: "360° Magic Microfiber Spin Mop with Bucket",
      shortTag: "Easy Clean",
      category: "kitchen",
      price: 949,
      mrp: 1899,
      rating: 4.4,
      reviews: 590,
      image: "images/spin-mop.jpg",
      badge: "BEST VALUE",
      highlights: [
        "Hands-free wringer keeps hands dry & clean",
        "360° swivel head reaches under sofas & corners",
        "Durable steel spinner & washable microfiber pad"
      ]
    },
    {
      id: "DN-201",
      title: "Diamond Crystal Touch LED Table Lamp (Warm Glow)",
      shortTag: "Gift Favorite",
      category: "decor",
      price: 799,
      mrp: 1599,
      rating: 4.8,
      reviews: 2140,
      image: "images/crystal-lamp.jpg",
      badge: "GIFT PICK",
      highlights: [
        "Touch-controlled warm ambient rose-diamond projection",
        "USB rechargeable cordless bedside aesthetic lamp",
        "Top gift for birthdays, housewarming & couples"
      ]
    },
    {
      id: "DN-202",
      title: "Forever Rose LED Glass Dome Gift Lamp",
      shortTag: "Valentine Hit",
      category: "gifts",
      price: 899,
      mrp: 1799,
      rating: 4.8,
      reviews: 1690,
      image: "images/rose-gift.jpg",
      badge: "LIMITED",
      highlights: [
        "Elegant red rose enclosed in crystal-clear dome",
        "Wrapped in glowing warm fairy LED string lights",
        "Ready-to-gift keepsake on solid walnut-style base"
      ]
    },
    {
      id: "DN-203",
      title: "Antique Pearl Choker & Jhumka Bridal Jewellery Set",
      shortTag: "Wedding Season",
      category: "jewellery",
      price: 899,
      mrp: 1999,
      rating: 4.7,
      reviews: 985,
      image: "images/jewellery-set.jpg",
      badge: "55% OFF",
      highlights: [
        "Antique gold-tone floral choker with pearl drops",
        "Includes matching jhumka earrings & velvet box",
        "Pairs beautifully with sarees & festive kurtis"
      ]
    },
    {
      id: "DN-204",
      title: "Men's Luxury Wallet, Belt & Watch Gift Box Combo",
      shortTag: "3-in-1 Gift",
      category: "gifts",
      price: 949,
      mrp: 2199,
      rating: 4.6,
      reviews: 814,
      image: "images/mens-gift.jpg",
      badge: "COMBO GIFT",
      highlights: [
        "Coordinated brown wallet, belt & minimalist watch",
        "Packed in a premium matte black rigid gift box",
        "No-size-worry gift for anniversaries & birthdays"
      ]
    }
  ]
};
