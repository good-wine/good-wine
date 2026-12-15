'use client'

import type React from 'react'
import { Toaster } from '@buonvino/react'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </>
  )
}
