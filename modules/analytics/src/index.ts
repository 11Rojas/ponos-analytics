import { Hono } from 'hono'
import statsRoute from './routes'

const app = new Hono()

app.route('/', statsRoute)

export default app
