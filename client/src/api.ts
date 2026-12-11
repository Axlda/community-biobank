export type Role = 'patient' | 'admin'

export type User = {
  role: Role
  username: string
  name: string
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      ...options,
      headers: options?.body ? { 'Content-Type': 'application/json', ...options.headers } : options?.headers,
    })
  } catch (error) {
    if (options?.signal?.aborted) throw error
    throw new ApiError('The site could not reach the server. Try again in a moment.', 0)
  }

  if (response.status === 204) return undefined as T
  const payload = await response.json().catch(() => null)
  if (!response.ok || !payload) {
    throw new ApiError(payload?.message ?? 'Something went wrong. Please try again.', response.status)
  }
  return payload as T
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}
