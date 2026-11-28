import type { TCatalogRequestResult } from "@/types/admin/api/backend"

type TResult = TCatalogRequestResult | null
type TWrite = (isLatest: () => boolean) => Promise<TResult>

interface IWrite {
  commit: TWrite
  resolve: (result: TResult) => void
  reject: (error: unknown) => void
}

export const createCatalogWriteQueue = (): ((commit: TWrite) => Promise<TResult>) => {
  let active: IWrite | undefined
  let waiting: IWrite | undefined

  const run = async (write: IWrite): Promise<void> => {
    active = write

    try {
      write.resolve(await write.commit(() => !waiting))
    } catch (error) {
      write.reject(error)
    } finally {
      const next = waiting
      active = undefined
      waiting = undefined

      if (next) {
        void run(next)
      }
    }
  }

  return (commit) =>
    new Promise((resolve, reject) => {
      const write = { commit, resolve, reject }

      if (active) {
        // preserve upstream write order even when the browser has moved on.
        active.resolve(null)
        waiting?.resolve(null)
        waiting = write
      } else {
        void run(write)
      }
    })
}
