# Orchid Cleaning Services — Static Website

A responsive, single-page website built with plain HTML, CSS and JavaScript. It has no login, backend, database, framework dependency or build step.

## Run locally

Open `index.html` in a browser. For a more representative local test, serve this folder with any static file server, for example:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Booking requests

The booking form does not store or transmit data to a server. It prepares a message for the customer's chosen contact method:

- WhatsApp opens with the booking details pre-filled; the customer must press **Send**.
- Email opens a pre-filled email draft; the customer must press **Send**.
- The customer can also copy the request details and paste them into a message manually.

## Update business contact details

Edit the `ORCHID_CONTACT` object near the top of `assets/js/site.js`:

```js
const ORCHID_CONTACT = {
  phoneDisplay: "0745 541 059",
  phoneLink: "+254745541059",
  whatsappNumber: "254745541059",
  email: "emmanuelopondo03@gmail.com"
};
```

**Important:** The WhatsApp number is currently set to the supplied phone number as a provisional assumption. Confirm that it is also the business WhatsApp line before publishing. Use the full Kenya country code without `+` or spaces in `whatsappNumber`.

## Add gallery photographs

The gallery is intentionally prepared for real project photographs. Place optimised images in `assets/images/gallery/`, then replace the placeholder gallery cards in `index.html` with image elements, for example:

```html
<article class="gallery-photo">
  <img src="assets/images/gallery/project-name.jpg" alt="Short description of the cleaning work">
  <p>Residential cleaning</p>
</article>
```

Use real Orchid project photographs and descriptive `alt` text. Avoid uploading very large originals; resize/compress them for faster loading.

## Add social links and location

When the client provides approved Facebook, Instagram or other profile URLs, add them to the contact section and footer in `index.html`. A confirmed physical address or operating hours can also be added there.

## Hosting

This folder can be published on any static hosting service, including GitHub Pages or Cloudflare Pages. Upload the contents of this folder as the site root. No Node.js server or database is required.

## Included assets

- `assets/images/orchid-logo.jpg` — existing Orchid logo.
- `assets/images/orchid-brand-board.jpg` — existing brand/services artwork, retained for reference.
- `assets/images/hero-cleaning.jpeg` — existing cleaning photograph used in the hero only.
