# SignumLoop — coming soon

A responsive, static landing page for SignumLoop Inc. Plain HTML, CSS and JavaScript; no framework, build step, CDN, third-party fonts, analytics or backend.

## Preview

Open `index.html` directly in your browser. To test over HTTP with `http-server` installed, run the following in the site folder.

```powershell
http-server . -a 127.0.0.1 -p 8080 -c-1 -d false --no-dotfiles
```

Visit http://127.0.0.1:8080. The copy-email button is shown only when the browser supports the Clipboard API in a secure context. Email links work without JavaScript. No subscriptions are collected.

## Page structure

- The opening hardware viewer (`#hardware`) shows Kraken IP and both views of Prism. Use the arrows, keyboard or a horizontal swipe. Keep each image paired with its caption in the same order.
- The diagram under **How it works** (`#platform`) shows the sensor path and optional actuator feedback. The switch changes the illustration only.
- **See it in action** jumps to the four motion scenarios.
- The contact section (`#contact`) links to the public email and includes a copy button.

## Motion scenarios

Open `index.html#use-cases` to see the four examples. The individual links are `#braking`, `#watch`, `#flight` and `#swarm`.

The desktop player stays in view while you scroll. Small screens and reduced-motion layouts keep the video alongside its own explanation. Only the active video plays. Reduced Motion and Save-Data turn off automatic playback, and the posters link to the videos when JavaScript is disabled.

Hover over a video or use Tab to reveal playback and fullscreen buttons. On a touchscreen, tap the playing video to pause it and reveal the buttons.

Keep the videos and matching WebP posters in `assets/scenarios/`. Use silent 16:9 H.264 MP4s with fast start. Test a jump between chapters and a manual pause when replacing a clip.

## Publish to GitHub Pages

1. Copy these files into the root of your `H1Jam/SignumLoopWeb` checkout. Preserve its existing `.git` folder and `.gitattributes` file.
2. Review, commit and push the website files to your `main` branch.
3. In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
4. Set **Custom domain** to `www.signumloop.ca`. The included `CNAME` file records this primary domain; it does not configure DNS or enable the domain by itself.
5. Configure DNS at your domain provider using GitHub's current custom-domain instructions, then enable **Enforce HTTPS** when GitHub makes it available.

GitHub documentation:

- [Publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Custom domain and DNS](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Verify your domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)

`www.signumloop.ca` is the primary domain. To use `.com` as primary instead, update `CNAME`, the canonical and Open Graph URLs in `index.html`, `robots.txt` and `sitemap.xml`. To use both, configure the other domain to redirect to the primary using an HTTPS-capable redirect service from your domain/DNS provider. Pointing both domains at GitHub is not a substitute for configuring a redirect.

## Edit

| File | Purpose |
| --- | --- |
| `index.html` | Page content, email links, SEO and social metadata |
| `assets/styles.css` | Layout, colors, typography and responsive styles |
| `assets/main.js` | Hardware viewer, feedback switch, signal animation, email copy and copyright year |
| `assets/use-cases.css` | Responsive scenarios and video controls |
| `assets/scenarios.js` | Chapter selection, visibility and video playback |
| `assets/signal-field.svg` | Static waveform behind the hardware |
| `assets/favicon.svg` | Original vector brand mark |
| `assets/social-card.png` | Social sharing image |
| `CNAME` | Primary GitHub Pages custom domain |

Public contact: **admin@signumloop.com**. Update the link text and mailto address in `index.html` if it changes.

The static diagram shows the hardware-in-the-loop signal path and AI test supervision. It works with JavaScript disabled.
