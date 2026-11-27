export interface IBackendPage<T> {
  items: T[]
  pagination: { limit: number; offset: number; hasMore: boolean }
}
