import service from '@/service'

export function login(credentials) {
  return service.post('/pManager/login', credentials)
}

export function register(credentials) {
  return service.post('/pManager/register', credentials)
}
