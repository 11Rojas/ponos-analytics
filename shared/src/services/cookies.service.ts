import { Hono, type Context } from 'hono';
import { getEnviroments } from '@/utils/getEnviroments';

export interface CookieConfig {
  maxAge?: number;
  expires?: Date;
  path?: string;
  domain?: string;
  secure?: boolean;
  httpOnly?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
  extensions?: string[];
}

export class CookieService {
  private readonly defaultConfig: Required<Omit<CookieConfig, 'extensions' | 'name'>> & {
    extensions?: string[];
  };

  constructor(defaults?: Partial<CookieConfig>) {
    const isProduction = process.env.NODE_ENV === 'production';
    
    this.defaultConfig = {
      maxAge: defaults?.maxAge ?? 86400,
      expires: defaults?.expires ?? new Date(Date.now() + 86400 * 1000),
      path: defaults?.path || '/',
      domain: defaults?.domain ?? '',
      secure: defaults?.secure ?? isProduction,
      httpOnly: defaults?.httpOnly ?? true,
      sameSite: defaults?.sameSite || 'Lax',
      extensions: defaults?.extensions
    };
  }

  /**
   * Sets a cookie with optional override of default config
   */
  set(
    c: Context,
    name: string,
    value: string,
    options?: Partial<CookieConfig>
  ): void {
    c.res.headers.set('Set-Cookie', `${name}=${value}; ${Object.entries(this.defaultConfig).map(([key, value]) => `${key}=${value}`).join('; ')}`);
  }

  /**
   * Gets a cookie value by name
   */
  get(c: Context, name: string): string | undefined {
    return c.req.header('Cookie')?.split('; ').find(cookie => cookie.startsWith(`${name}=`))?.split('=')[1];
  }

  /**
   * Clears a cookie by name
   */
  clear(c: Context, name: string, path?: string): void {
    this.set(c, name, '', {
      expires: new Date(0),
      path: path || this.defaultConfig.path
    });
  }
}