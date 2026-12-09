package Goo.Widgets

import Goo
import System.Collections.Generic

internal shared class RovingFocus {
    internal func Step(
        key Key,
        orientation AccessibilityOrientation,
        columns int32 = 1,
        rightToLeft bool = false
    ) int32 {
        if orientation != AccessibilityOrientation.Vertical {
            if key == Key.Left {
                return rightToLeft ? 1 : -1
            }
            if key == Key.Right {
                return rightToLeft ? -1 : 1
            }
        }
        if orientation != AccessibilityOrientation.Horizontal {
            if key == Key.Up {
                return -columns
            }
            if key == Key.Down {
                return columns
            }
        }
        return 0
    }

    internal func Next[T](
        items IReadOnlyList[T],
        current int32,
        key Key,
        orientation AccessibilityOrientation,
        wrap bool,
        isDisabled(T) -> bool,
        rightToLeft bool = false
    ) int32 {
        var index = current
        var step = Step(key, orientation, 1, rightToLeft)
        if key == Key.Home {
            index = -1
            step = 1
        } else if key == Key.End {
            index = items.Count
            step = -1
        }
        if step == 0 || items.Count == 0 {
            return -1
        }
        for _ in 0 ... items.Count {
            index += step
            if wrap {
                index = (index + items.Count) % items.Count
            } else if index < 0 || index >= items.Count {
                return -1
            }
            if !isDisabled(items[index]) {
                return index
            }
        }
        return -1
    }
}
