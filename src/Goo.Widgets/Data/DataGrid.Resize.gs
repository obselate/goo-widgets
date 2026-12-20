package Goo.Widgets

import Goo
import System
import System.Collections.Generic
import System.Globalization

internal partial class DataGridCell[TRow] {
    private func CanResize(index int32) bool -> index >= 0 && index < columns.Length
    && Props.OnColumnWidthsChange != nil
    && (!Props.FitColumnsToViewport || index < columns.Length - 1)

    private func ResizeMinimum(index int32) float64 {
        let minimum = columns[index].MinWidth ?? 60.0
        if !Props.FitColumnsToViewport {
            return minimum
        }
        var capacity = 0.0
        for next in index + 1 ... columns.Length {
            capacity += (columns[next].MaxWidth ?? 1000000.0) - widths[next]
        }
        return Math.Max(minimum, widths[index] - capacity)
    }

    private func ResizeMaximum(index int32) float64 {
        let maximum = columns[index].MaxWidth ?? 1000000.0
        if !Props.FitColumnsToViewport {
            return maximum
        }
        var capacity = 0.0
        for next in index + 1 ... columns.Length {
            capacity += widths[next] - (columns[next].MinWidth ?? 60.0)
        }
        return Math.Min(maximum, widths[index] + capacity)
    }

    private func RequestWidth(id string, width float64, commit bool, source[]float64) {
        let index = ColumnIndex(id)
        if index < 0 || Props.Disabled || !(columns[index].Resizable ?? true)
        || !CanResize(index) || !Double.IsFinite(width) {
            return
        }
        if Props.FitColumnsToViewport {
            let next = [columns.Length]float64
            for column in 0 ... columns.Length {
                next[column] = source[column]
            }
            let requested = Math.Clamp(width, ResizeMinimum(index), ResizeMaximum(index))
            var delta = requested - source[index]
            next[index] = requested
            for column in index + 1 ... columns.Length {
                if delta > 0.0 {
                    let take = Math.Min(delta, next[column] - (columns[column].MinWidth ?? 60.0))
                    next[column] -= take
                    delta -= take
                } else if delta < 0.0 {
                    let give = Math.Min(-delta, (columns[column].MaxWidth ?? 1000000.0) - next[column])
                    next[column] += give
                    delta += give
                }
            }
            let resolved = Dictionary[string, float64](columns.Length, StringComparer.Ordinal)
            for column in 0 ... columns.Length {
                resolved.Add(columns[column].Id, next[column])
            }
            lastWidth = requested
            lastWidths = resolved
            Dispatch(Props.OnColumnWidthsChange, resolved)
            if commit {
                Dispatch(Props.OnColumnWidthsCommit, resolved)
            }
            return
        }
        let clamped = ClampWidth(index, width)
        let resolved = Dictionary[string, float64](StringComparer.Ordinal)
        if let existing = Props.ColumnWidths {
            for pair in existing {
                resolved[pair.Key] = pair.Value
            }
        }
        resolved[id] = clamped
        lastWidth = clamped
        lastWidths = resolved
        Dispatch(Props.OnColumnWidthsChange, resolved)
        if commit {
            Dispatch(Props.OnColumnWidthsCommit, resolved)
        }
    }

    private func DragResize(id string, e PointerDragEvent) {
        e.PreventDefault()
        e.StopPropagation()
        if e.Phase == GesturePhase.Started {
            let index = ColumnIndex(id)
            if index < 0 || Props.Disabled || !CanResize(index) {
                return
            }
            resizeId = id
            origin = e.WindowPosition.X - e.Translation.X
            originWidth = widths[index]
            lastWidth = originWidth
            resizeWidths = [columns.Length]float64
            for column in 0 ... columns.Length {
                resizeWidths[column] = widths[column]
            }
            lastWidths = nil
            let _ = HandleFor(resizeHandles, id).Focus()
            RequestWidth(id, originWidth + e.Translation.X, false, resizeWidths)
            Rebuild()
        } else if e.Phase == GesturePhase.Changed {
            if let active = resizeId {
                RequestWidth(active, originWidth + e.WindowPosition.X - origin, false, resizeWidths)
            }
        } else if e.Phase == GesturePhase.Completed || e.Phase == GesturePhase.Canceled {
            if e.Phase == GesturePhase.Completed && resizeId != nil {
                if let resolved = lastWidths {
                    Dispatch(Props.OnColumnWidthsCommit, resolved)
                }
            }
            resizeId = nil
            lastWidths = nil
            Rebuild()
        }
    }

    private func ResizeKey(id string, e KeyEvent) bool {
        let index = ColumnIndex(id)
        if index < 0 || Props.Disabled || !CanResize(index) {
            return false
        }
        if e.Key != Key.Left && e.Key != Key.Right && e.Key != Key.Home && e.Key != Key.End {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        let next = if e.Key == Key.Home {
            ResizeMinimum(index)
        } else if e.Key == Key.End {
            ResizeMaximum(index)
        } else {
            widths[index] + (e.Key == Key.Left ? -8.0 : 8.0)
        }
        RequestWidth(id, next, true, widths)
        return true
    }

    private func ResizeAction(id string, request AccessibilityActionRequest) bool {
        let index = ColumnIndex(id)
        if index < 0 || Props.Disabled || !CanResize(index) {
            return false
        }
        var width = widths[index]
        if request.Action == AccessibilityAction.Increment {
            width += 8.0
        } else if request.Action == AccessibilityAction.Decrement {
            width -= 8.0
        } else if request.Action == AccessibilityAction.SetValue {
            let parsed = Double.TryParse(request.Value, NumberStyles.Float, CultureInfo.InvariantCulture, out width)
            || Double.TryParse(request.Value, NumberStyles.Float, CultureInfo.CurrentCulture, out width)
            if !parsed || !Double.IsFinite(width) {
                return false
            }
        } else {
            return false
        }
        RequestWidth(id, width, true, widths)
        return true
    }
}
