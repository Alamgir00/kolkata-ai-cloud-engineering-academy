import { handleApiRequest, runScheduledRetries } from './workflow.js'

export default {
  fetch(request, env, ctx) {
    return handleApiRequest(request, env, ctx)
  },
  scheduled(_controller, env, ctx) {
    ctx.waitUntil(runScheduledRetries(env))
  },
}
