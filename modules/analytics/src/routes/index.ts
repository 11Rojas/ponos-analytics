//Libs
import { Hono } from 'hono'

//Routes
import newUsers from './stats/new-users'

//Utils
import { connectDB } from '@/db/connect'

const statsRoute = new Hono()

//Middleware
statsRoute.use('*', async (c, next) => {
    await connectDB()
    await next()
})

//Stats
statsRoute.route('/new-users', newUsers)

export default statsRoute