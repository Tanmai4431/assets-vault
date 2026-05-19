import 'server-only'

export const token = process.env.SANITY_API_WRITE_TOKEN

if (!token) {
  console.warn(
    'Warning: SANITY_API_WRITE_TOKEN is not set. Write operations (create, delete) will fail.'
  )
}
