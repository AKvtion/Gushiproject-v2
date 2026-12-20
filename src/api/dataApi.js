import service from '@/service'

export function getCountryStats() {
  return service.get('/gushi/getCountry')
}

export function getContentCount() {
  return service.get('/gushi/getContent')
}
