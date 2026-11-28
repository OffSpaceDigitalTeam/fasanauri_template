// editing permits an empty value or incomplete decimal while the amount is being entered.
export const PRICE_INPUT_REGEX = /^(?:0|[1-9]\d*)?(?:\.\d{0,2})?$/
export const PRICE_REGEX = /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/
export const INTEGER_INPUT_REGEX = /^(?:0|[1-9]\d*)?$/
export const INTEGER_REGEX = /^(?:0|[1-9]\d*)$/
export const MAX_PRICE_TETRI = 2_147_483_647
