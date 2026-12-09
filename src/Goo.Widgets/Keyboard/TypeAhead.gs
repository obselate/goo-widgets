package Goo.Widgets

import Goo
import System
import System.Collections.Generic

internal class TypeAhead {
    internal var Items IReadOnlyList[string]?
    internal var TextForId((string) -> string)?
    internal var ActiveId string?
    internal var TimeoutMs int32 = 700
    internal var OnMatch((string) -> void)?

    private var prefix string = ""
    private var lastTick int64

    internal func Reset() {
        prefix = ""
        lastTick = 0L
    }

    internal func HandleKey(e KeyEvent) bool {
        if e.IsComposing || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        guard let ch = printableChar(e.Key, e.Modifiers.HasShift) else {
            Reset()
            return false
        }
        let now = Environment.TickCount64
        if prefix.Length > 0 && now - lastTick > int64(TimeoutMs) {
            prefix = ""
        }
        if ch == ' ' && prefix.Length == 0 {
            return false
        }
        let nextChar = ch.ToString()
        let repeating = prefix.Length == 1 && String.Equals(prefix, nextChar, StringComparison.OrdinalIgnoreCase)
        let query = repeating ? prefix : prefix + nextChar
        prefix = query
        lastTick = now

        guard let items = Items else {
            return false
        }
        if items.Count == 0 {
            return false
        }
        var activeIdx = -1
        if let active = ActiveId {
            for i in 0 ... items.Count {
                if items[i] == active {
                    activeIdx = i
                    break
                }
            }
        }
        let start = repeating ? (activeIdx + 1) % items.Count : Math.Max(0, activeIdx)
        for offset in 0 ... items.Count {
            let idx = (start + offset) % items.Count
            let id = items[idx]
            let label = TextForId != nil ? TextForId!!(id) : id
            if label.StartsWith(query, StringComparison.OrdinalIgnoreCase) {
                e.PreventDefault()
                e.StopPropagation()
                OnMatch?.Invoke(id)
                return true
            }
        }
        return false
    }

    shared {
        private func printableChar(key Key, shift bool) char? {
            let code = int32(key)
            if code >= int32(Key.A) && code <= int32(Key.Z) {
                let offset = code - int32(Key.A)
                return char((shift ? int32('A') : int32('a')) + offset)
            }
            if code >= int32(Key.Number0) && code <= int32(Key.Number9) {
                let digit = code - int32(Key.Number0)
                if !shift {
                    return char(int32('0') + digit)
                }
                let shifted = ")!@#$%^&*("
                return shifted[digit]
            }
            return switch key {
                case Key.Space: ' '
                case Key.Minus: shift ? '_' : '-'
                case Key.Equal: shift ? '+' : '='
                case Key.Period: shift ? '>' : '.'
                case Key.Comma: shift ? '<' : ','
                case Key.Slash: shift ? '?' : '/'
                case Key.Semicolon: shift ? ':' : ';'
                case Key.Apostrophe: shift ? '"' : '\''
                case Key.LeftBracket: shift ? '{' : '['
                case Key.RightBracket: shift ? '}' : ']'
                case Key.BackSlash: shift ? '|' : '\\'
                default: nil
            }
        }
    }
}
