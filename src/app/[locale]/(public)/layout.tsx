import { PageShell } from '@buonvino/react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell header={<SiteHeader />} footer={<SiteFooter />}>
      <main id="contenuto" className="flex-1">
        {children}
      </main>
    </PageShell>
  )
}
