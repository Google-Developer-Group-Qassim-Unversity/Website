
// Environment varibles exporting and assertions
function assertEnv<T extends string>(key: string, value: T | undefined): T {
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const config = {
  backendApiUrl: assertEnv('NEXT_PUBLIC_BACKEND_API_URL', process.env.NEXT_PUBLIC_BACKEND_API_URL),
  thisAppUrl: assertEnv('NEXT_PUBLIC_THIS_APP_URL', process.env.NEXT_PUBLIC_THIS_APP_URL),
  adminAppUrl: process.env.NEXT_PUBLIC_ADMIN_APP_URL || 'https://admin.gdg-q.com',
} as const
console.log(`API backend url '${config.backendApiUrl}'`)