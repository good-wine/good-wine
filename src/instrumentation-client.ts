import { z } from 'zod'

// Zod esegue una feature detection con `new Function("")` per decidere se
// compilare gli schemi con JIT. Sotto CSP senza 'unsafe-eval' quella chiamata
// genera una violazione (anche se l'eccezione viene gestita): la disattiviamo.
z.config({ jitless: true })
