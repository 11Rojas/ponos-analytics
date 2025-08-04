// Librerias
import { Hono } from 'hono';

// Modelos
import { UserModel } from '@/models/user';

const newUsers = new Hono();

newUsers.get("/", async (c) => {
    // Obtener Search Params
    const startDate = c.req.query('startDate') as string;
    const endDate = c.req.query('endDate') as string;
    const limit = c.req.query('limit'); // Puede ser undefined o un string numérico

    // Validar fechas
    if (!startDate || !endDate) {
        return c.json({ error: "Se requieren 'startDate' y 'endDate'" }, 400);
    }

    // Buscar en la DB este rango de fecha
    const query = {
        createdAt: { 
            $gte: new Date(startDate), 
            $lte: new Date(endDate) 
        }
    };

    // Aplicar límite solo si existe y es un número válido
    let users;
    if (limit && !isNaN(Number(limit))) {
        users = await UserModel.find(query).limit(Number(limit));
    } else {
        users = await UserModel.find(query);
    }

    // Filtrar usuarios activos/inactivos
    const activeUsers = users.filter((u) => u.isActive);
    const inactiveUsers = (users.length - activeUsers.length).toFixed(2);

    const responseJSON = {
        totalUsers: users.length,
        activeUsers: activeUsers.length,
        inactiveUsers,
        hasLimit: !!limit // Indica si se aplicó un límite
    };

    return c.json(responseJSON, 200);
});

export default newUsers;