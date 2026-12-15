export function isProductionSite() {
  return process.env.NODE_ENV === 'production'
}
