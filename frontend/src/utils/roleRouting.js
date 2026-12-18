export function getHomeRouteForRole(role) {
  switch (role) {
    case 'COORDINATOR':
      return '/coordinator'
    case 'ADMIN':
      return '/admin'
    case 'PARTNER':
      return '/partner'
    case 'VOLUNTEER':
      return '/volunteer'
    default:
      return '/'
  }
}
