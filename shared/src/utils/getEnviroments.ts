
/*
    Get the enviroments variables
    @param {string} key - The key of the environment variable.
    @returns {string} - The value of the environment variable.
    @throws {Error} - If the environment variable is not set.
*/

export const getEnviroments = (key: string): string => {
    const env = process.env[key]
    if (!env) {
        throw new Error(`Environment variable ${key} is not set`)
    }
    return env
}
