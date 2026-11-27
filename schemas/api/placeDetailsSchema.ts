import { z } from "zod"

export const placeDetailsSchema = z.object({
  phones: z.array(z.string().min(1)),
  email: z.email(),
  socials: z.array(
    z.object({
      network: z.enum(["facebook", "instagram"]),
      url: z.url({ protocol: /^https$/ }),
    })
  ),
  facilities: z.array(z.enum(["wifi", "parking", "outdoorSeating", "accessible"])),
})
