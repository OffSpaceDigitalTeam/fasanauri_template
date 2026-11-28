import type { IApiIssue } from "@/types/admin/api/backend"

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    public readonly issues: IApiIssue[] = []
  ) {
    super(code)
  }
}
