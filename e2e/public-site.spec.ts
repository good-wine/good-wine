import { expect, test } from '@playwright/test'

test('homepage metadata and primary navigation work', async ({ page }) => {
  await page.goto('/')
  await page.waitForLoadState('networkidle')

  await expect(page).toHaveURL(/\/it$/)
  await expect(page).toHaveTitle(/Giuliano Buonvino/)
  await expect(page.locator('h1')).toBeVisible()
  await page.getByRole('link', { name: 'Servizi', exact: true }).first().click()
  await page.waitForURL(/\/it\/servizi$/)
  await expect(page.locator('h1')).toContainText('Un percorso chiaro')
})

test('Christmas effects appear only on December 24 and 25', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 23, 12) })
  await page.goto('/it')

  const seasonalEffect = page.locator('[data-seasonal-effect]')
  await expect(seasonalEffect).toHaveCount(0)

  await page.clock.setFixedTime(new Date(2026, 11, 24, 12))
  await page.reload()
  await expect(page.locator('[data-seasonal-effect="christmas"]')).toBeAttached()

  await page.clock.setFixedTime(new Date(2026, 11, 25, 12))
  await page.reload()
  await expect(page.locator('[data-seasonal-effect="christmas"]')).toBeAttached()

  await page.clock.setFixedTime(new Date(2026, 11, 26, 12))
  await page.reload()
  await expect(seasonalEffect).toHaveCount(0)
})

test('New Year effects span midnight and end on January 2', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 31, 23, 59) })
  await page.goto('/it')
  const seasonalEffect = page.locator('[data-seasonal-effect]')
  await expect(page.locator('[data-seasonal-effect="new-year"]')).toBeAttached()

  await page.clock.runFor(2 * 60 * 1000)
  await expect(page.locator('[data-seasonal-effect="new-year"]')).toBeAttached()

  await page.clock.runFor(24 * 60 * 60 * 1000)
  await expect(seasonalEffect).toHaveCount(0)
})

test('english locale renders translated content and localized links', async ({ page }) => {
  await page.goto('/en')
  await page.waitForLoadState('networkidle')

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('h1')).toContainText('From problem to')
  await expect(page.getByRole('link', { name: 'Portfolio', exact: true }).first()).toHaveAttribute(
    'href',
    '/en/portfolio',
  )
  await expect(page.getByRole('link', { name: 'About', exact: true }).first()).toHaveAttribute(
    'href',
    '/en/chi-sono',
  )
  await expect(page.getByRole('link', { name: 'Contact', exact: true }).first()).toHaveAttribute(
    'href',
    '/en/contatti',
  )

  await page.goto('/en/portfolio')
  await expect(page.locator('h1')).toContainText('Verifiable projects and contributions')
})

test('registration form has accessible required fields', async ({ page }) => {
  await page.goto('/it/contatti')

  await expect(page.getByRole('textbox', { name: /Nome e cognome/ })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Email/ })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Password/ })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: /privacy/i })).toBeVisible()
  await expect(page.getByRole('button', { name: /Crea il mio account/ })).toBeVisible()

  await page.goto('/it/contatti?servizio=chat-conoscitiva')
  await expect(page.getByRole('heading', { name: /Crea il tuo account/ })).toBeVisible()
})

test('mobile menu remains interactive and blog article titles remain available', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/it/blog')

  const menuButton = page.getByRole('button', { name: 'Apri menu' })
  await menuButton.click()

  const menu = page.getByRole('dialog', { name: /Giuliano Buonvino/ })
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('link', { name: /Blog/ })).toBeVisible()
  await menu.getByRole('link', { name: /Blog/ }).click()
  await expect(page.getByRole('button', { name: 'Apri menu' })).toBeVisible()

  const cookieDialog = page.getByRole('dialog', { name: 'Cookie e privacy' })
  const cookieHeight = await cookieDialog.evaluate(
    (element) => element.getBoundingClientRect().height,
  )
  expect(cookieHeight).toBeLessThan(180)

  const featuredTitle = page.getByRole('heading', {
    name: /SQLite in produzione: perché l'ho scelto per questo sito/,
  })
  await expect(featuredTitle).toBeVisible()
  const featuredTitleBottom = await featuredTitle.evaluate(
    (element) => element.getBoundingClientRect().bottom,
  )
  const cookieTop = await cookieDialog.evaluate((element) => element.getBoundingClientRect().top)
  expect(featuredTitleBottom).toBeLessThanOrEqual(cookieTop)
  await expect(
    page.getByRole('heading', {
      name: 'Web accessibile dal primo giorno: i controlli che non salto',
    }),
  ).toBeAttached()
})

test('authentication entry points are usable and protected pages redirect', async ({ page }) => {
  await page.goto('/it/accedi', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { name: 'Bentornato' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Accedi' })).toBeVisible()
  const password = page.getByLabel('Password', { exact: true })
  await expect(password).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Mostra password' }).click()
  await expect(password).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Nascondi password' }).click()
  await expect(password).toHaveAttribute('type', 'password')

  await page.goto('/it/registrati', { waitUntil: 'domcontentloaded' })
  await page.waitForURL(/\/it\/contatti/)
  await expect(page.getByRole('heading', { name: /Crea il tuo account/ })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Nome e cognome/ })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Email/ })).toBeVisible()
  await expect(page.getByRole('textbox', { name: /Password/ })).toBeVisible()

  await page.goto('/it/dashboard', { waitUntil: 'domcontentloaded' })
  await page.waitForURL(/\/it\/accedi\?next=/)

  await page.goto('/it/admin', { waitUntil: 'domcontentloaded' })
  await page.waitForURL(/\/it\/accedi\?next=/)
})

test('mobile pages avoid horizontal overflow and keep the cookie banner compact', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/it/accedi')
  await page.waitForLoadState('networkidle')

  const consent = page.getByRole('dialog', { name: 'Cookie e privacy' })
  await expect(consent).toBeVisible()
  const bannerHeight = await consent.evaluate((element) => element.getBoundingClientRect().height)
  expect(bannerHeight).toBeLessThan(250)

  for (const route of ['/it', '/it/servizi', '/it/accedi', '/it/registrati']) {
    await page.goto(route, { waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle')
    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }))
    expect(widths.content).toBeLessThanOrEqual(widths.viewport)

    if (route === '/it') {
      await expect(page.getByText('Riepilogo attività')).toBeHidden()
      const primaryCtaBottom = await page
        .getByRole('link', { name: 'Raccontami il progetto' })
        .evaluate((element) => element.getBoundingClientRect().bottom)
      const consentTop = await consent.evaluate((element) => element.getBoundingClientRect().top)
      expect(primaryCtaBottom).toBeLessThanOrEqual(consentTop)
    }
  }
})

test('responsive navigation and primary actions adapt at intermediate widths', async ({ page }) => {
  const widths = [360, 768, 1024, 1280]

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/it', { waitUntil: 'domcontentloaded' })

    const layout = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      mobileNav: (() => {
        const element = document.querySelector('nav[aria-label="Navigazione mobile"]')
        return Boolean(element && element.getClientRects().length)
      })(),
    }))

    expect(layout.content).toBeLessThanOrEqual(layout.viewport)

    if (width < 1024) {
      expect(layout.mobileNav).toBeTruthy()
      const cta = page.getByRole('link', { name: 'Raccontami il progetto' })
      await expect(cta).toBeVisible()
      const ctaHeight = await cta.evaluate((element) => element.getBoundingClientRect().height)
      expect(ctaHeight).toBeGreaterThanOrEqual(44)
    } else {
      expect(layout.mobileNav).toBeFalsy()
    }
  }
})

test('logo scales fluidly across screens and resolutions without overflow', async ({ page }) => {
  await page.goto('/it', { waitUntil: 'domcontentloaded' })
  await page.waitForLoadState('networkidle')

  const widths = [320, 768, 1024, 1440, 1920, 2560, 3440, 3840, 5120]
  const snapshots = []

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    const snapshot = await page.evaluate(() => {
      const measure = (selector: string) => {
        const element = document.querySelector(selector)
        if (!element) return null
        const rect = element.getBoundingClientRect()
        return { width: rect.width, height: rect.height }
      }

      return {
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
        header: measure('header .logo-mark'),
        footer: measure('footer .logo-mark'),
        badge: measure('.logo-badge'),
      }
    })

    expect(snapshot.content).toBeLessThanOrEqual(snapshot.viewport)
    expect(snapshot.header).not.toBeNull()
    expect(snapshot.footer).not.toBeNull()
    expect(snapshot.badge).not.toBeNull()

    const header = snapshot.header!
    const footer = snapshot.footer!
    const badge = snapshot.badge!

    expect(header.height).toBeGreaterThanOrEqual(36)
    expect(header.width / header.height).toBeGreaterThan(1.2)
    expect(header.width / header.height).toBeLessThan(1.23)
    expect(footer.height).toBeGreaterThan(header.height)
    expect(footer.width / footer.height).toBeGreaterThan(1.2)
    expect(footer.width / footer.height).toBeLessThan(1.23)
    expect(badge.width).toBeCloseTo(badge.height, 1)

    snapshots.push({ width, header: header.height, footer: footer.height, badge: badge.height })
  }

  for (const metric of ['header', 'footer', 'badge'] as const) {
    for (let index = 1; index < snapshots.length; index++) {
      expect(snapshots[index]![metric]).toBeGreaterThanOrEqual(snapshots[index - 1]![metric])
    }
    expect(snapshots.at(-1)![metric]).toBeGreaterThan(snapshots[0]![metric] * 1.5)
  }

  const byWidth = new Map(snapshots.map((snapshot) => [snapshot.width, snapshot]))
  expect(byWidth.get(1024)!.header).toBeGreaterThan(byWidth.get(768)!.header)
  expect(byWidth.get(1440)!.header).toBeGreaterThan(byWidth.get(1024)!.header)
  expect(byWidth.get(1920)!.header).toBeGreaterThan(byWidth.get(1440)!.header)
  expect(byWidth.get(5120)!.header).toBeGreaterThan(byWidth.get(3840)!.header)
})

test('favicon uses the brand logo mark and is served without locale redirects', async ({
  page,
  request,
}) => {
  await page.goto('/it', { waitUntil: 'domcontentloaded' })

  const icons = await page.locator('link[rel*="icon"]').evaluateAll((links) =>
    links.map((link) => ({
      rel: link.getAttribute('rel'),
      href: link.getAttribute('href'),
      type: link.getAttribute('type'),
      sizes: link.getAttribute('sizes'),
    })),
  )
  expect(icons[0]).toEqual({
    rel: 'icon',
    href: '/favicon.svg',
    type: 'image/svg+xml',
    sizes: 'any',
  })
  expect(icons.some((icon) => icon.href === '/favicon.ico')).toBeTruthy()

  const svgResponse = await request.get('/favicon.svg')
  expect(svgResponse.status()).toBe(200)
  expect(svgResponse.headers()['content-type']).toContain('image/svg+xml')
  const svg = await svgResponse.text()
  expect(svg).toContain('viewBox="42.7 42.7 426.6 426.6"')
  expect(svg).toContain('#6b2d3c')
  expect(svg).toContain('prefers-color-scheme:dark')
  expect(svg).not.toContain('<rect')

  const icoResponse = await request.get('/favicon.ico')
  expect(icoResponse.status()).toBe(200)
  const ico = await icoResponse.body()
  expect(ico.readUInt16LE(2)).toBe(1)
  expect(ico.readUInt16LE(4)).toBe(3)
})

test('mobile public navigation keeps 44px targets and fit-safe-area spacing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/it')

  const nav = page.getByRole('navigation', { name: 'Navigazione mobile' })
  await expect(nav).toBeVisible()

  const targets = await nav.getByRole('link').evaluateAll((links) =>
    links.map((link) => {
      const rect = link.getBoundingClientRect()
      return { width: rect.width, height: rect.height }
    }),
  )

  for (const target of targets) {
    expect(target.width).toBeGreaterThanOrEqual(44)
    expect(target.height).toBeGreaterThanOrEqual(44)
  }
})

test('widescreen layouts expand while preserving card contrast and avoiding overflow', async ({
  page,
}) => {
  for (const width of [1440, 1920, 2560, 3440]) {
    await page.setViewportSize({ width, height: 1440 })
    await page.goto('/it/portfolio', { waitUntil: 'domcontentloaded' })
    await page.waitForLoadState('networkidle')

    const layout = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      container: document.querySelector('[data-slot="container"]')?.getBoundingClientRect().width,
    }))

    expect(layout.content).toBeLessThanOrEqual(layout.viewport)
    expect(layout.container).toBeGreaterThan(1280)

    const cardContrast = await page
      .locator('[class*="aspect-[16/10]"]')
      .first()
      .evaluate((element) => {
        const title = element.querySelector('h3')
        if (!title) return 0

        const channels = (value: string): [number, number, number] => {
          const values = value.match(/[\d.]+/g) ?? []
          return [Number(values[0]), Number(values[1]), Number(values[2])]
        }
        const luminance = (value: string) => {
          const [red, green, blue] = channels(value)
          const linear = (channel: number) => {
            const normalized = channel / 255
            return normalized <= 0.04045
              ? normalized / 12.92
              : ((normalized + 0.055) / 1.055) ** 2.4
          }
          return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
        }
        const background = luminance(getComputedStyle(element).backgroundColor)
        const foreground = luminance(getComputedStyle(title).color)
        return (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05)
      })
    expect(cardContrast).toBeGreaterThanOrEqual(4.5)
  }
})

test('TV-sized layouts remain readable, balanced, and free of horizontal overflow', async ({
  page,
}) => {
  for (const width of [3840, 5120]) {
    await page.setViewportSize({ width, height: 2160 })

    for (const route of ['/it', '/it/servizi', '/it/portfolio', '/it/contatti', '/it/blog']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' })

      const layout = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
        container: document.querySelector('.container-responsive')?.getBoundingClientRect().width,
        rootFontSize: Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
      }))

      expect(layout.content).toBeLessThanOrEqual(layout.viewport)
      expect(layout.container).toBeGreaterThan(2000)
      expect(layout.rootFontSize).toBeGreaterThanOrEqual(19)

      if (route === '/it/servizi' || route === '/it/portfolio') {
        const columns = await page
          .locator('.tv-grid-4')
          .evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)
        expect(columns).toBe(4)
      }
    }
  }
})

test('public legal pages do not expose configured placeholder fiscal details', async ({ page }) => {
  for (const route of ['/it/note-legali', '/it/privacy']) {
    await page.goto(route)
    const text = await page.locator('#contenuto').innerText()
    expect(text).not.toContain('00000000000')
    expect(text).not.toContain('pec@example.it')
    expect(text).not.toContain('non applicabile')
    expect(text).not.toContain('Segnaposto')
    expect(text).toContain('02818810398')
    expect(text).toContain('giulianobuonvino@spidmail.it')
  }
})

test('sitemap contains generated content detail pages', async ({ request }) => {
  const response = await request.get('/sitemap.xml')

  expect(response.ok()).toBeTruthy()
  const sitemap = await response.text()
  expect(sitemap).toContain('/it/blog/come-scelgo-lo-stack')
  expect(sitemap).toContain('/en/blog/come-scelgo-lo-stack')
  expect(sitemap).toContain('/it/blog/web-accessibile-dal-primo-giorno')
  expect(sitemap).toContain('/it/blog/sqlite-per-la-produzione')
  expect(sitemap).toContain('/it/portfolio/urlcleansebot')
  expect(sitemap).toContain('/it/servizi/chat-conoscitiva')
  expect(sitemap).toContain('/en/servizi/chat-conoscitiva')
})

test('blog RSS feed is valid and lists posts', async ({ request }) => {
  const response = await request.get('/it/blog/feed')

  expect(response.ok()).toBeTruthy()
  expect(response.headers()['content-type']).toContain('application/rss+xml')
  const feed = await response.text()
  expect(feed).toContain('<rss')
  expect(feed).toContain('<channel>')
  expect(feed).toContain('Come scelgo lo stack')
  expect(feed).toContain('Web accessibile dal primo giorno')
  expect(feed).toContain('SQLite in produzione')
})

test('blog post pages have dynamic Open Graph images', async ({ page }) => {
  await page.goto('/it/blog/come-scelgo-lo-stack')

  const ogImage = page.locator('meta[property="og:image"]')
  await expect(ogImage).toHaveAttribute(
    'content',
    /\/it\/blog\/come-scelgo-lo-stack\/opengraph-image/,
  )

  const ogImageResp = await page.request.fetch('/it/blog/come-scelgo-lo-stack/opengraph-image')
  expect(ogImageResp.ok()).toBeTruthy()
  expect(ogImageResp.headers()['content-type']).toContain('image/svg+xml')
})

test('blog article content renders through the nonce-based content security policy', async ({
  page,
}) => {
  const cspErrors: string[] = []
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      /Executing inline script violates.*Content Security Policy/i.test(message.text())
    ) {
      cspErrors.push(message.text())
    }
  })

  const response = await page.goto('/it/blog/sqlite-per-la-produzione')
  expect(response).not.toBeNull()
  const csp = response?.headers()['content-security-policy'] ?? ''
  expect(csp).toMatch(/'nonce-[A-Za-z0-9+/=]+'/)
  expect(csp).toMatch(/script-src[^;]*https:\/\/cloud\.umami\.is/)
  expect(csp).toMatch(/connect-src[^;]*https:\/\/gateway\.umami\.is/)
  await expect(page.locator('script[src="https://cloud.umami.is/script.js"]')).toHaveAttribute(
    'data-website-id',
    'fb7a5949-755a-4fe9-818a-c025cfeae748',
  )
  await expect(page.locator('script[nonce]')).not.toHaveCount(0)
  await expect(page.locator('article')).toContainText(
    'Quando racconto che questo sito gira su SQLite',
  )
  await expect(page.locator('main .animate-pulse')).toHaveCount(0)
  expect(cspErrors).toEqual([])
})

test('service detail pages have dynamic Open Graph images', async ({ page }) => {
  await page.goto('/it/servizi/chat-conoscitiva')

  const ogImage = page.locator('meta[property="og:image"]')
  await expect(ogImage).toHaveAttribute(
    'content',
    /\/it\/servizi\/chat-conoscitiva\/opengraph-image/,
  )
})

test('portfolio case studies credit their public sources and project status', async ({ page }) => {
  await page.goto('/it/portfolio')

  await expect(page.getByRole('heading', { name: 'URLCleanseBot' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'NFC Remote Smartcard' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Imperial' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Kingdom Obscura — skin del forum' }),
  ).toBeVisible()

  await page.goto('/it/portfolio/imperial-media-provenance')
  await expect(page.getByText('Alpha · pre-release · non pronto per uso operativo')).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Repository, documentazione e stato' }),
  ).toHaveAttribute('href', 'https://github.com/good-wine/imperial')

  await page.goto('/it/portfolio/kingdom-obscura-skin')
  await expect(page.getByText(/crediti del forum attribuiscono il design a Goodwine/)).toBeVisible()
})

test('the published book is presented on the about and portfolio pages', async ({ page }) => {
  for (const route of ['/it/chi-sono', '/it/portfolio']) {
    await page.goto(route)
    const bookHeadings = page.getByRole('heading', { name: 'Trappole di Pixel', exact: true })
    await expect(bookHeadings.first()).toBeVisible()
    if (route === '/it/portfolio') await expect(bookHeadings.last()).toBeVisible()
    await expect(page.getByText('Ebook EPUB accessibile')).toBeVisible()
    await expect(page.getByText(/ISBN 9791224732600/)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Scheda e acquisto' })).toHaveAttribute(
      'href',
      'https://link.goodwine.click/book',
    )
  }
})

test('health endpoint checks application readiness', async ({ request }) => {
  const response = await request.get('/api/health')

  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok' })
  expect(response.headers()['cache-control']).toContain('no-store')
})

test('cookie consent is available after hydration and persists a choice', async ({ page }) => {
  const hydrationErrors: string[] = []
  page.on('console', (message) => {
    if (/hydration/i.test(message.text())) hydrationErrors.push(message.text())
  })
  await page.goto('/it')

  const dialog = page.getByRole('dialog', { name: 'Cookie e privacy' })
  await expect(dialog).toBeVisible()
  await page.getByRole('button', { name: 'Solo necessari' }).click()
  await expect(dialog).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('dialog', { name: 'Cookie e privacy' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Impostazioni cookie' }).click()
  await expect(page.getByRole('dialog', { name: 'Cookie e privacy' })).toBeVisible()
  await expect(page.getByText('Misurazione', { exact: true })).toBeVisible()
  expect(hydrationErrors).toEqual([])
})

test('reduced-motion preference disables animated decoration', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/it')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('main .opacity-0')).toHaveCount(0)
})
