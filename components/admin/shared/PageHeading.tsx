import type { ReactElement } from "react"

interface IProps {
  title: string
  description: string
}

const PageHeading = ({ title, description }: IProps): ReactElement => {
  return (
    <div className="mb-8 space-y-3 sm:mb-10">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="text-sm leading-7 text-muted-foreground sm:text-base">{description}</p>
    </div>
  )
}

export default PageHeading
