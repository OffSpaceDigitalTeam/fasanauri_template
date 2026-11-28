import { notFound } from "next/navigation"

// this route always returns the admin not found state.
export const instant = false

const MissingAdminPage = (): never => {
  notFound()
}

export default MissingAdminPage
