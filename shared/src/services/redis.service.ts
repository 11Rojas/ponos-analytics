import { Redis } from 'ioredis';
import { getEnviroments } from '../utils/getEnviroments';

interface RedisConfig {
  url: string;
}

export class RedisService {
  private readonly client: Redis;

  constructor(config: RedisConfig) {
    this.client = new Redis(config.url);
  }

  /**
   * Guarda un valor en Redis con una clave y tiempo de expiración opcional
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.set(key, JSON.stringify(value), 'EX', ttl, (err, reply) => {
        if (err) {
          console.error('Error al guardar en Redis:', err);
        }
      });
    } else {
      await this.client.set(key, JSON.stringify(value), (err, reply) => {
        if (err) {
          console.error('Error al guardar en Redis:', err);
        }
      });
    }
  }

  /**
   * Obtiene un valor de Redis por su clave
   */
  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    if (!value) return null;
    return JSON.parse(value as string) as T;
  }

  /**
   * Elimina una clave de Redis
   */
  async delete(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * Verifica si una clave existe en Redis
   */
  async exists(key: string): Promise<boolean> {
    return (await this.client.exists(key)) === 1;
  }

  /**
   * Obtiene el tiempo de expiración restante de una clave en segundos
   */
  async ttl(key: string): Promise<number> {
    return this.client.ttl(key);
  }
}

// Configuración por defecto usando variables de entorno
const REDIS_CONFIG: RedisConfig = {
  url: getEnviroments('REDIS_URL')
};

// Exportar instancia por defecto
export const redisService = new RedisService(REDIS_CONFIG);
