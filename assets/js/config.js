/* ==========================================================================
   Amplify Tyee — SITE CONFIGURATION
   --------------------------------------------------------------------------
   This is the ONLY file you need to edit for normal upkeep:
   prices, colors, sizes, the PayPal account, and where orders get recorded.

   The file has three parts:
     1. ACCOUNT    — PayPal, the Sheet recorder, contact email. Shared by every
                     store.
     2. DEFAULTS   — settings a store inherits unless it says otherwise.
     3. STORES     — one block per ordering page. The page picks its block with
                     <body data-store="..."> (see "ADDING A STORE" below).

   Nothing in this file is a secret. A PayPal Client ID is designed to be
   public and visible in the browser; it cannot be used to move money.
   NEVER put a PayPal *Secret* or any password in this file.

   ADDING A STORE (a second ordering page)
     1. Copy sweatshirts.html to your-page.html.
     2. In the copy, set <body data-store="your-key"> and edit the hero text.
     3. Add a "your-key" block to STORES below with its own LABEL, PRODUCTS,
        SIZES and ordering window.
     4. Put the product images in assets/img/.
   Nothing else needs changing: order.js reads whichever block the page names.
   ========================================================================== */

window.AMPLIFY_CONFIG = {

  /* ======================================================================
     1) ACCOUNT — shared by every ordering page
     ====================================================================== */

  /* ----------------------------------------------------------------------
     PAYPAL CLIENT ID          (leave "" until you have it — see README.md)

     PayPal Developer Dashboard -> Apps & Credentials -> LIVE -> Create App
     Paste the Client ID between the quotes below.

     While this is "", the order form still displays but checkout is
     replaced with a friendly "ordering opens soon" message.

     LIVE MODE: the ID below is the Live one, so checkout takes real money.
     To test instead, paste the Sandbox ID below and set PAYPAL_SANDBOX to
     true - the store then shows a "Test mode" notice, and nothing is pushed
     in that state. Both IDs are safe to keep here: a Client ID is public by
     design and cannot move money on its own.

       Live:    BAAHltazF3vq2h4QEZGwDIkLDOb-A5K-Lp_85FNCEJZemOhZD3VIREz5calvFV8lkoaANHZ0w9kPlIENPw
       Sandbox: BAAjr9szStrjnm7Q989se5CZjvfqvMFZ-wdVTqXZu7FD2xVYhXlPJehgegC-acJmi2vcv-BD2_MLvwv5AQ
     ---------------------------------------------------------------------- */
  PAYPAL_CLIENT_ID: "BAAHltazF3vq2h4QEZGwDIkLDOb-A5K-Lp_85FNCEJZemOhZD3VIREz5calvFV8lkoaANHZ0w9kPlIENPw",

  /* true  = the Client ID above is a SANDBOX (fake money) ID. The store shows
             a "Test mode" notice so real parents know not to use it.
     false = LIVE ID, real payments. Set this when you switch to Live. */
  PAYPAL_SANDBOX: false,

  /* ----------------------------------------------------------------------
     ORDER RECORDING           (leave "" to skip — see README.md)

     The Google Apps Script web-app URL that writes each paid order into
     your Google Sheet and emails the board. Ends in /exec
     ---------------------------------------------------------------------- */
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzldTCTa4120yKexV66tZ74W3y-3J7GOPy_aZjGyosHml-x2ADbletvVgJ58zOzvsnG/exec",

  /* ----------------------------------------------------------------------
     DONATION RECORDING        (DonationDetails.html only)

     The donation form is handled by a SECOND Apps Script project, living in
     its own spreadsheet: apps-script/CodeDonation.gs. Paste that project's
     web-app /exec URL here. Leave it "" and the form will tell the family to
     email us instead - it never posts a donation to the order recorder,
     which would file it as an empty order.
     ---------------------------------------------------------------------- */
  DONATIONS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbz4anopYOG_7dfLiYj4dFxtecLuQlajWBxUlgjwg5i5UgVlU2ClZXyiDr99Ph2gFV9n/exec",

  /* Where order notifications are sent / who parents should contact. */
  CONTACT_EMAIL: "amplifytyee@gmail.com",

  CURRENCY: "USD",

  /* ======================================================================
     2) DEFAULTS — every store starts from these and overrides what it needs
     ====================================================================== */
  DEFAULTS: {

    /* Largest quantity a family can order of any one item. */
    MAX_QTY: 8,

    /* ----------------------------------------------------------------------
       Where to send parents after a paid order, and how long the receipt
       stays on screen first. Set AFTER_ORDER_URL to "" to keep them on the
       receipt instead. If the order could not be logged to the Sheet, the
       receipt stays put (so the parent sees the "forward your receipt" note)
       and the thank-you page becomes a link they can choose.
       ---------------------------------------------------------------------- */
    AFTER_ORDER_URL: "thank-you.html",
    AFTER_ORDER_DELAY: 7,

    /* true adds a "Place another order" link to the receipt, pointing back at
       the same ordering page with an empty form. Off here, on for the winter
       concert, where the receipt is the last thing a buyer sees. */
    ORDER_AGAIN_LINK: false
  },

  /* ======================================================================
     3) STORES — one block per ordering page

     ORDERING_OPEN
       false = ordering is off whatever the date says. Use it to close early,
       or flip it back on to take a late order.

     ORDER_CLOSE_DATE
       the last day orders are taken, as YYYY-MM-DD. Ordering stops at the end
       of that day, by the shopper's own clock. "" = no deadline, so the flag
       above is the only thing that closes it.

     Once ordering is closed the whole form disappears - student fields,
     products and payment - and a single notice sits under the hero pointing at
     CONTACT_EMAIL. The deadline prints itself into the page wherever an
     element carries data-order-deadline (the hero's "Pre-order by ..." line).

     LABEL rides along with the order, so the Sheet and the board email can
     tell one store's orders from another's.
     ====================================================================== */
  STORES: {

    /* ------------------------------------------------- sweatshirts.html */
    sweatshirts: {
      LABEL: "Tyee Music Hoodies",

      ORDERING_OPEN: true,
      ORDER_CLOSE_DATE: "2026-10-27",

      /* --------------------------------------------------------------------
         SIZES — shared by every color in this store.
           "name"   is what parents pick in the size dropdown. It is also what
                    goes on the PayPal receipt and into the Sheet's Size column.
           "waist" and "height" are shown only in the "Size chart" popup.
           Waist measurements come from the SanMar size chart (SizeChart-PA-V3).

           For inches and feet use curly quotes ” and ’ (as below). A straight
           double quote " ends the text early and breaks the whole store.
         -------------------------------------------------------------------- */
      SIZES: [
        { name: "Youth L",   waist: "25–26”", height: "Under 58” (4’10”)" },
        { name: "Youth XL",  waist: "27–28”", height: "~58–60” (4’10”–5’0”)" },
        { name: "Adult S",   waist: "29–31”", height: "5’0”–5’5”" },
        { name: "Adult M",   waist: "32–34”", height: "5’5”–5’8”" },
        { name: "Adult L",   waist: "35–37”", height: "5’8”–6’0”" },
        { name: "Adult XL",  waist: "38–40”", height: "" },
        { name: "Adult XXL", waist: "41–43”", height: "" }
      ],

      /* --------------------------------------------------------------------
         PRODUCTS — "code" is the short label stored in the spreadsheet (Red,
         White, ...) while "name" is what shoppers and emails read.
         To change a price, edit "price". To take a color off sale
         without losing its settings, add  available: false  to its block (see
         the winter concert store below); to retire it for good, delete the
         block. To add one, copy a block and put the image in assets/img/.
         -------------------------------------------------------------------- */
      PRODUCTS: [
        { id: "red",   code: "Red",   name: "Red Sweatshirt",   price: 35.00, image: "assets/img/red.png"   },
        { id: "white", code: "White", name: "White Sweatshirt", price: 35.00, image: "assets/img/white.png" },
        { id: "black", code: "Black", name: "Black Sweatshirt", price: 35.00, image: "assets/img/black.png" },
        { id: "grey",  code: "Grey",  name: "Grey Sweatshirt",  price: 35.00, image: "assets/img/grey.png"  }
      ],

      /* Shown on the receipt, and in the parent's confirmation email, as the
         line that says how the goods reach the student. Keep it to that: the
         email already opens with "Thank you for your order and for supporting
         Tyee Music!", so a thank-you here reads twice. */
      THANK_YOU: "Once the sweatshirts arrive, we will deliver them to your student in class.",

      /* Shown in the notice once ordering has closed. Leave out for none. */
      CLOSED_NOTE: "Hoodies are delivered to students in class about a month after the order window closes."
    }
    ,

    /* ---------------------------------------------- WinterConcert.html
       Treats and gift cards sold around the winter concert. No sizes, so the
       product cards show quantity only and the size chart never appears. */
    "winter-concert": {
      LABEL: "Winter Concert Fundraiser",
      ITEM_NOUN: "item",

      /* Closed 2026-12-15 by the maintainer: pre-orders are done. false here
         shuts the store whatever the date says - the whole form goes, so
         there are no items, no totals and no PayPal. Flip back to true to
         reopen. */
      ORDERING_OPEN: false,
      ORDER_CLOSE_DATE: "",          /* no deadline yet - set one when you have it */

      SIZES: [],                     /* none: these are not garments */

      ORDER_AGAIN_LINK: true,        /* "Place another order" on the receipt */

      /* Stay on the receipt after paying instead of going to thank-you.html
         (which DEFAULTS sends the hoodie store to): the receipt already lists
         what was ordered and says it is picked up at the concert. Put a page
         name here to send buyers onward. */
      AFTER_ORDER_URL: "",

      /* available: true  = on sale.
         available: false = off sale. The item vanishes from the page, so
                            nobody can add it or pay for it. Flip it back to
                            true to put it out again - its price and picture
                            wait here in the meantime. Switch every item off
                            and the page says ordering is not open. */
      /* "name" is what shoppers read; "code" is the short label written to the
         spreadsheet and used in the order summary, so the columns stay narrow
         and a vendor count is easy to read. Leave "code" out and the full name
         is stored instead (that is what the hoodie store does). */
      PRODUCTS: [
        { id: "combo",       code: "Combo",        name: "Concert Combo (Flower, Cookie & Card)", price: 11.00, available: true, image: "assets/img/WinterConcert/concert-combo.jpg" },
        /* Both gift cards sold out - Happy Lemon 2026-12-15, Kizuki 2026-12-14.
           Flip either back to true when there are more. */
        { id: "happy-lemon", code: "HappyLemonGC", name: "Happy Lemon $25 Gift Card",             price: 25.00, available: false, image: "assets/img/WinterConcert/happy-lemon.jpg"   },
        { id: "kizuki",      code: "KizukiGC",     name: "Kizuki Ramen $25 Gift Card",            price: 25.00, available: false, image: "assets/img/WinterConcert/kizuki-ramen.jpg"  },
        { id: "reindeer",    code: "Reindeer",     name: "Reindeer Headband",                     price:  7.00, available: true, image: "assets/img/WinterConcert/reindeer-headband.jpg" },
        { id: "hot-cocoa",   code: "HotCocoa",     name: "Hot Chocolate",                         price:  5.00, available: true, image: "assets/img/WinterConcert/hot-chocolate.jpg" },
        /* `note` is optional small print under the price - here, how a family
           loads more than $10. */
        { id: "ewallet",     code: "eWallet",      name: "Concert eWallet",                       price: 10.00, available: true, image: "assets/img/WinterConcert/ewallet.jpg",
          note: "Pre-loaded funds for concessions. Increase quantity for larger dollar amount" }
      ],

      /* Groups whose concert has already happened. The page still sells for the
         later concert, so the store cannot simply close: instead each rule here
         names the answers it covers, and a student matching ALL of them is held
         back. "message" is the headline (it is also the red line under the
         question, so end it with a full stop and keep it short); "detail" is the
         smaller line under it. "mode" says how hard the rule bites:

           "warn" - a pop-up and the red line, but the family CAN still order.
           "stop" - a hard stop: the items and payment panels come off the page
                    and checkout is refused. A rule with no mode stops, which is
                    the safe way round if someone adds one in a hurry.

         Every other key is the name of a radio group on the page ("elective",
         "level"), and its value lists the answers the rule covers. Delete a rule
         - or the whole array - to let those families order unwarned. Entry/
         Intermediate Band and Orchestra and Entry Choir played on Dec 9;
         everyone else plays Dec 15. */
      CLOSED_GROUPS: [
        {
          elective: ["Band", "Orchestra"],
          level: ["Entry(6)", "Intermediate(7)"],
          message: "Pre-order for Dec 9 concert is closed.",
          detail: "Please email amplifytyee@gmail.com with any questions.",
          mode: "warn"
        },
        {
          elective: ["Choir"],
          level: ["Entry(6)"],
          message: "Pre-order for Dec 9 concert is closed.",
          detail: "Please email amplifytyee@gmail.com with any questions.",
          mode: "warn"
        }
      ],

      THANK_YOU: "Your order will be ready for pickup at the winter concert.",

      /* Shown in the notice once ordering has closed. Leave out for none. */
      CLOSED_NOTE: "Orders are picked up at the winter concert."
    }

    /* ------------------------------------------------- the next store
       Copy the block above, give it a new key, and point your new page at it
       with <body data-store="that-key">. Settings left out are taken from
       DEFAULTS.

    spring-tees: {
      LABEL: "Spring Concert T-Shirts",
      ORDERING_OPEN: true,
      ORDER_CLOSE_DATE: "2027-03-15",
      SIZES: [ { name: "Youth M", chest: "" }, { name: "Adult M", chest: "" } ],
      PRODUCTS: [
        { id: "navy", name: "Navy T-Shirt", price: 18.00, image: "assets/img/navy-tee.png" }
      ],
      THANK_YOU: "Thank you! Shirts are handed out in class once they arrive."
    }
    ------------------------------------------------------------------- */
  }
};
