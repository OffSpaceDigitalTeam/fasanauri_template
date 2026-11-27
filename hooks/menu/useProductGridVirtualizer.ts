import {
  defaultRangeExtractor,
  observeWindowOffset,
  useWindowVirtualizer,
} from "@tanstack/react-virtual"
import type { ReactVirtualizer } from "@tanstack/react-virtual"

import { MENU_VIRTUAL_OVERSCAN_ROWS, MENU_VIRTUAL_INITIAL_HEIGHT_PX } from "@/constants"

interface IOptions {
  rowCount: number
  rowHeight: number
  offset: number
  focusedRow: number | null
}

export const useProductGridVirtualizer = ({
  rowCount,
  rowHeight,
  offset,
  focusedRow,
}: IOptions): ReactVirtualizer<Window, HTMLDivElement> => {
  return useWindowVirtualizer<HTMLDivElement>({
    count: rowCount,
    estimateSize: () => rowHeight,
    overscan: MENU_VIRTUAL_OVERSCAN_ROWS,
    scrollMargin: offset,
    initialRect: { width: 360, height: MENU_VIRTUAL_INITIAL_HEIGHT_PX },
    // keeps the first row range consistent during server rendering and hydration.
    initialOffset: 0,
    observeElementOffset: (instance, onChange) => {
      // an appended category can mount below the fold. read the document position
      // before the virtualizer writes its initial offset.
      if (instance.scrollElement) {
        onChange(instance.scrollElement.scrollY, false)
      }

      return observeWindowOffset(instance, onChange)
    },
    useFlushSync: false,
    // boundary rows preserve keyboard entry from either end. the focused row stays mounted.
    rangeExtractor: (range) =>
      [
        ...new Set([
          ...defaultRangeExtractor(range),
          0,
          rowCount - 1,
          ...(focusedRow === null ? [] : [focusedRow]),
        ]),
      ]
        .filter((index) => index >= 0 && index < rowCount)
        .sort((first, second) => first - second),
  })
}
