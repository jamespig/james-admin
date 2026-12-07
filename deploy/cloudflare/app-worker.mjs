import api from './worker/worker.mjs'

export default {
  fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path === '/api' || path.startsWith('/api/')) {
      return api.fetch(request, env)
    }
    return env.ASSETS.fetch(request)
  },
}
