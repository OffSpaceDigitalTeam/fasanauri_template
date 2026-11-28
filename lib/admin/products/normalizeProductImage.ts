import { MAX_PRODUCT_IMAGE_BYTES, PRODUCT_IMAGE_EXTENSIONS } from "@/constants/admin/productImage"

const imageExtensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }
type TImageType = keyof typeof imageExtensions
type TResult = { file: File } | { error: "imageSize" | "imageType" | "imageRead" }

const startsWith = (bytes: Uint8Array, signature: number[]): boolean =>
  signature.every((byte, index) => bytes[index] === byte)

const detectImageType = (bytes: Uint8Array): TImageType | undefined => {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg"
  }

  if (startsWith(bytes, [137, 80, 78, 71, 13, 10, 26, 10])) {
    return "image/png"
  }

  if (startsWith(bytes, [82, 73, 70, 70]) && startsWith(bytes.subarray(8), [87, 69, 66, 80])) {
    return "image/webp"
  }

  return undefined
}

export const normalizeProductImage = async (file: File): Promise<TResult> => {
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
    return { error: "imageSize" }
  }

  if (!file.size) {
    return { error: "imageRead" }
  }

  const separator = file.name.lastIndexOf(".")
  const extension = separator >= 0 ? file.name.slice(separator + 1).toLowerCase() : ""

  if (!PRODUCT_IMAGE_EXTENSIONS.includes(extension)) {
    return { error: "imageType" }
  }

  try {
    const type = detectImageType(new Uint8Array(await file.slice(0, 12).arrayBuffer()))

    if (!type) {
      return { error: "imageType" }
    }

    const expected = imageExtensions[type]
    const matchingExtension = extension === expected || (expected === "jpg" && extension === "jpeg")

    if (matchingExtension && file.type === type) {
      return { file }
    }

    // offspace checks the multipart mime against the contents of the uploaded file.
    const name = matchingExtension ? file.name : `${file.name.slice(0, separator)}.${expected}`

    return { file: new File([file], name, { type, lastModified: file.lastModified }) }
  } catch {
    return { error: "imageRead" }
  }
}
