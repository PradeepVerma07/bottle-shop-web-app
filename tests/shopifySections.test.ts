import {
  getDefaultStorefrontSnapshot,
  parseShopifyHomepageHtml,
  resolveShopifyHref,
} from '../src/services/shopify/shopifySections';

describe('Shopify Live Storefront Sections Parser', () => {
  it('parses reordered, edited, and newly added Shopify sections in exact DOM order', () => {
    const sampleHtml = `
      <!doctype html>
      <html>
        <body>
          <header>
            <div class="bs-mobile-menu__drawer">
              <a class="bs-mobile-menu__logo" href="/"><img src="//eazf8k-q9.myshopify.com/cdn/shop/files/logo.png" /></a>
              <ul class="bs-navigation">
                <li><a href="/collections/wine">Fine Wine</a></li>
                <li><a href="/#bottle-story">About</a></li>
              </ul>
            </div>
          </header>
          <main>
            <section id="shopify-section-template--1__story" class="shopify-section">
              <div class="bs bs-story" data-bs-anchor="bottle-story" style="--bs-bg: #f0e6d2; --bs-text: #1b1510; --bs-photo-angle: -4deg;">
                <img class="bs-background" src="//eazf8k-q9.myshopify.com/cdn/shop/t/2/assets/parchment.png" />
                <div class="bs-story__copy">
                  <p class="bs-eyebrow">OUR HERITAGE</p>
                  <h2 class="bs-heading">Updated Store Story Headline</h2>
                  <div class="bs-copy"><p>Fresh copy edited in Shopify Customizer &amp; synced live.</p></div>
                  <div class="bs-actions"><a class="bs-button bs-button--outline" href="/collections/spirits">Visit Reserve Room</a></div>
                </div>
                <figure class="bs-story__figure">
                  <img src="//eazf8k-q9.myshopify.com/cdn/shop/files/storefront-new.jpg" />
                  <figcaption class="bs-story__caption">Longmeadow, 2026</figcaption>
                </figure>
              </div>
            </section>
            <section id="shopify-section-template--1__custom_banner" class="shopify-section">
              <div class="bs bs-promo" style="--bs-bg: #221a13; --bs-text: #f4ebd9; --bs-accent: #e0b571;">
                <p class="bs-eyebrow">Weekend Tasting</p>
                <h2>Join Us Friday Evening</h2>
                <p>Complimentary pours from 5PM to 7PM.</p>
                <a class="bs-button bs-button--solid" href="/collections/deals">View Deals</a>
              </div>
            </section>
            <section id="shopify-section-template--1__newsletter" class="shopify-section">
              <div class="bs bs-newsletter" data-bs-anchor="bottle-newsletter">
                <img class="bs-background" src="//eazf8k-q9.myshopify.com/cdn/shop/files/nl.png" />
                <h2 class="bs-heading">VIP Wine Club</h2>
                <div class="bs-copy"><p>Get first access to allocations.</p></div>
                <form><input type="email" placeholder="Enter your email" /><button type="submit">Join Now</button></form>
              </div>
            </section>
          </main>
          <footer class="bs bs-footer">
            <div class="bs-footer__column">
              <h2>Explore</h2>
              <div class="bs-copy"><p><a href="/collections/wine">Fine Wine</a></p></div>
            </div>
            <div class="bs-footer__legal"><span>© 2026 The Bottle Shop.</span><span>21+ only.</span></div>
          </footer>
        </body>
      </html>
    `;

    const snapshot = parseShopifyHomepageHtml(sampleHtml);
    expect(snapshot.source).toBe('live');
    expect(snapshot.logoUrl).toBe('https://eazf8k-q9.myshopify.com/cdn/shop/files/logo.png');
    expect(snapshot.navItems.map((n) => n.label)).toEqual(['Fine Wine', 'About']);

    // Order must match exact Shopify DOM order (Story -> Custom Generic -> Newsletter)
    expect(snapshot.sections.map((s) => s.type)).toEqual(['story', 'generic', 'newsletter']);

    const story = snapshot.sections[0];
    if (story.type !== 'story') throw new Error('Expected story');
    expect(story.eyebrow).toBe('OUR HERITAGE');
    expect(story.headline).toBe('UPDATED STORE STORY HEADLINE');
    expect(story.body).toBe('Fresh copy edited in Shopify Customizer & synced live.');
    expect(story.caption).toBe('Longmeadow, 2026');
    expect(story.photoAngleDeg).toBe(-4);
    expect(story.ctaText).toBe('VISIT RESERVE ROOM');
    expect(story.ctaUrl).toBe('/collections/spirits');

    const generic = snapshot.sections[1];
    if (generic.type !== 'generic') throw new Error('Expected generic');
    expect(generic.eyebrow).toBe('WEEKEND TASTING');
    expect(generic.heading).toBe('JOIN US FRIDAY EVENING');
    expect(generic.ctaText).toBe('VIEW DEALS');

    const newsletter = snapshot.sections[2];
    if (newsletter.type !== 'newsletter') throw new Error('Expected newsletter');
    expect(newsletter.heading).toBe('VIP WINE CLUB');
    expect(newsletter.placeholder).toBe('Enter your email');
    expect(newsletter.buttonText).toBe('Join Now');

    expect(snapshot.footer.columns[0].heading).toBe('EXPLORE');
    expect(snapshot.footer.legalText).toBe('© 2026 The Bottle Shop.   |   21+ only.');
  });

  it('falls back to default sections when HTML has no shopify sections', () => {
    const fallback = getDefaultStorefrontSnapshot();
    const empty = parseShopifyHomepageHtml('<html><body>No sections</body></html>');
    expect(empty.sections.length).toBe(fallback.sections.length);
    expect(empty.sections[0].type).toBe('hero');
  });

  it('resolves Shopify collection, anchor, product, and external URLs accurately', () => {
    expect(resolveShopifyHref('/collections/spirits')).toEqual({
      kind: 'collection',
      handle: 'spirits',
      title: 'Spirits',
    });
    expect(resolveShopifyHref('https://eazf8k-q9.myshopify.com/#bottle-story')).toEqual({
      kind: 'anchor',
      anchor: 'story',
    });
    expect(resolveShopifyHref('/products/blantons-bourbon')).toEqual({
      kind: 'product',
      handle: 'blantons-bourbon',
    });
    expect(resolveShopifyHref('tel:+14135550123')).toEqual({
      kind: 'external',
      url: 'tel:+14135550123',
    });
  });
});
