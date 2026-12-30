# Liudacalie Limited website

A static site with no build step. Open `index.html`, or upload the whole folder to any web host.

| File | What it holds |
|---|---|
| `index.html` | All pages (Home, Products, How it works, About, Quote), the footer and page script |
| `style.css` | Design tokens, layout, light and dark mode |
| `studio.js` | The 3D product studio (uses `three.min.js`, loaded only when needed) |
| `img/`, `fonts/` | Photos, logos, icon and fonts |
| `_headers` | Browser caching rules. After editing `style.css` or `studio.js`, raise its `?v=` number in `index.html` |

## Common changes

- **WhatsApp number or email:** edit `WHATSAPP` and `EMAIL` near the top of the script in `index.html`, then search the file for `254782850189` to update the direct links.
- **Hero photo:** replace the `hero*` files in `img/`. The `hero-tall*` files are for phones.
- **Products:** edit the `PR` list in `index.html`.
