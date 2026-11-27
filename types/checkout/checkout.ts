import type { z } from "zod"
import type { checkoutSchema } from "@/schemas/checkout/checkoutSchema"

export type TCheckoutValues = z.infer<typeof checkoutSchema>
