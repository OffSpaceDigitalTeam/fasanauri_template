export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024
export const PRODUCT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const PRODUCT_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
export const PRODUCT_IMAGE_ACCEPT = [
  ...PRODUCT_IMAGE_EXTENSIONS.map((extension) => `.${extension}`),
  ...PRODUCT_IMAGE_TYPES,
].join(",")
