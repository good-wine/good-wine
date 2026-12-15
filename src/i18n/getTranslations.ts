import { getMessages, type Locale } from './messages'

type MessageNode = Record<string, unknown>

function resolvePath(root: unknown, path: string): unknown {
  let node = root
  for (const part of path.split('.')) {
    node = node && typeof node === 'object' ? (node as MessageNode)[part] : undefined
  }
  return node
}

export async function getTranslations({
  locale,
  namespace,
}: {
  locale: string
  namespace: string
}) {
  const messages = getMessages(locale as Locale) as MessageNode
  const ns = (resolvePath(messages, namespace) as MessageNode | undefined) ?? {}

  return (key: string, vars?: Record<string, string | number>) => {
    // Prima cerca dentro il namespace, poi come percorso completo delle messages
    // (utile per chiavi condivise come `common.home` o `nav.blog`).
    let value = resolvePath(ns, key)
    if (typeof value !== 'string') value = resolvePath(messages, key)
    if (typeof value !== 'string') value = resolvePath(messages, `${namespace}.${key}`)

    let result = typeof value === 'string' ? value : key
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        result = result.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement))
      }
    }
    return result
  }
}
