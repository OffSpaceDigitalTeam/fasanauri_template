interface IOptions {
  editing?: boolean
  returnOptionIds?: string[]
}

// keeps product and modifier identity in history so back and forward restore the current selection.
export const updateProductDialogURL = (
  productId: string | null,
  optionIds: string[] = [],
  locationId?: string,
  { editing = false, returnOptionIds }: IOptions = {}
): void => {
  const url = new URL(window.location.href)
  const state: unknown = window.history.state
  const ownsEntry =
    typeof state === "object" &&
    state !== null &&
    "productDialog" in state &&
    state.productDialog === true

  if (productId) {
    const replacing = url.searchParams.has("product")
    url.searchParams.set("product", productId)

    if (editing) {
      url.searchParams.set("edit", "1")
    } else {
      url.searchParams.delete("edit")
    }

    if (locationId) {
      url.searchParams.set("place", locationId)
    }

    if (optionIds.length > 0) {
      url.searchParams.set("options", [...optionIds].sort().join(","))
    } else {
      url.searchParams.delete("options")
    }

    if (returnOptionIds) {
      url.searchParams.set("returnOptions", [...returnOptionIds].sort().join(","))
    } else {
      url.searchParams.delete("returnOptions")
    }

    if (replacing) {
      window.history.replaceState(ownsEntry ? { productDialog: true } : null, "", url)
    } else {
      window.history.pushState({ productDialog: true }, "", url)
    }

    return
  }

  if (ownsEntry) {
    window.history.back()

    return
  }

  url.searchParams.delete("product")
  url.searchParams.delete("options")
  url.searchParams.delete("edit")
  url.searchParams.delete("returnOptions")
  window.history.replaceState(null, "", url)
}
