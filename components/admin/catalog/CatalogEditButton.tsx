import type { ReactElement } from "react"
import { Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
interface IProps {
  label: string
  onEdit: () => void
  disabled: boolean
  className?: string
}

const CatalogEditButton = ({ label, onEdit, disabled, className }: IProps): ReactElement => {
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      disabled={disabled}
      onClick={onEdit}
      aria-label={label}
      aria-haspopup="dialog"
      className={cn("size-7.5 rounded-lg border-border shadow-xs", className)}
    >
      <Pencil
        aria-hidden="true"
        className="size-3.5"
      />
    </Button>
  )
}

export default CatalogEditButton
