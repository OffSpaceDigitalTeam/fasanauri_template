import type { ComponentProps, ReactElement } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
const AdminCloseButton = (
  props: Omit<ComponentProps<typeof Button>, "children" | "variant" | "size">
): ReactElement => {
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      {...props}
    >
      <X aria-hidden="true" />
    </Button>
  )
}

export default AdminCloseButton
