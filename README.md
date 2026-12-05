# SOMOS-BURGER

Website for **Somos Burger**, a burger joint in Libertad, Merlo (Buenos Aires).
Live domain: **https://somos-burger.nexlyr.solutions**

Static multi-page site, no build step. Deploy the repo root on Vercel as-is (`vercel.json` gives clean URLs: `/carta`, `/promos`, …).

## Pages
| URL | File | Content |
| --- | --- | --- |
| `/` | `index.html` | Hero, La Doble Queso + La Broke, Combo Soberanía (video), how to order, hours |
| `/carta` | `carta.html` | Full menu, "Agregar" order builder |
| `/promos` | `promos.html` | Combo Soberanía, Super Promo Imperdible, Superpromo Clásica |
| `/nosotros` | `nosotros.html` | "El Barrio" — brand page |
| `/contacto` | `contacto.html` | WhatsApp, Instagram, hours, map, FAQ |
| — | `404.html` | Not found |

## Features
- **Tu pedido**: customers add items/promos and send the whole order to WhatsApp (+54 9 11 7307-6233) as one message. Stored in the browser only.
- **Somos Bot**: small chat panel (bottom-right) answering hours, menu, promos, delivery, location and how to order, from `assets/js/data.js`.
- Compact dropdown menu on mobile (not full screen).
- Live "Abierto / Cerrado" status in Buenos Aires time (Thu–Sun 19:00–00:30).
- SEO: per-page titles/descriptions, canonical URLs, Open Graph + Twitter images (`assets/og/`), JSON-LD (Restaurant, Menu, FAQ), `sitemap.xml`, `robots.txt`, web manifest + favicons.

## Editing content
- Menu items, promos and prices live in `assets/js/data.js` (chatbot + order) **and** in the page HTML. Update both when something changes.
- Individual menu prices aren't published (customers get them on WhatsApp). Promo prices come from the client's Instagram posts.
- Hours: `open` in `assets/js/data.js` plus the hour tables in `index.html` / `contacto.html`.

## Assets
- Product photos are background-removed cut-outs of the client's own posts (`assets/img/*.webp`).
- Fonts are self-hosted (`assets/fonts/`): Anybody (display), Hanken Grotesk (body), JetBrains Mono (labels).
- Design tokens: `assets/css/tokens.css`.

Built by Nexlyr Solutions.
