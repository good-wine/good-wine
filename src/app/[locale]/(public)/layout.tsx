import { PageShell } from '@buonvino/react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { ReadingProgress } from '@/components/ui/reading-progress'
import { MobilePublicNavigation } from '@/components/site/mobile-public-navigation'
import { SeasonalEffects } from '@/components/site/seasonal-effects'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ReadingProgress />
      <PageShell header={<SiteHeader />} footer={<SiteFooter />}>
        <main id="contenuto" className="flex-1 pb-20 lg:pb-0">
          {children}
        </main>
      </PageShell>
      <MobilePublicNavigation />
      <SeasonalEffects />
    </>
  )
}
