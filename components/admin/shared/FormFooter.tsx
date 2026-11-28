import type { ReactElement, ReactNode } from "react"

const FormFooter = ({ children }: { children: ReactNode }): ReactElement => {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-3 border-t bg-popover px-5 py-4">
      {children}
    </div>
  )
}

export default FormFooter
