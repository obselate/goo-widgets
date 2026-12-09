package Goo.Widgets

import Goo
import System

internal class FixedRowVirtualSource : VirtualSource {
    internal let Count int32
    internal let RowHeight float64
    internal let Version int64
    internal let KeyAt(int32) -> string
    internal let BuildAt(int32) -> Blob
    internal let IndexOf((string) -> int32)?

    internal init(
        count int32,
        rowHeight float64,
        version int64,
        keyAt(int32) -> string,
        buildAt(int32) -> Blob,
        indexOf((string) -> int32)? = nil
    ) {
        Count = count
        RowHeight = rowHeight
        Version = version
        KeyAt = keyAt
        BuildAt = buildAt
        IndexOf = indexOf
    }

    public func State(current VirtualState?) VirtualState {
        if let state = current as FixedRowVirtualState {
            state.Pending = this
            return state
        }
        return FixedRowVirtualState(this)
    }
}

internal class FixedRowVirtualState : VirtualState {
    internal var Pending FixedRowVirtualSource
    private var committed FixedRowVirtualSource?
    private var committedFirst int32 = -1
    private var committedLast int32 = -1
    private var committedWidth float64 = -1.0
    private var committedContext int64 = -1L
    private var pendingFirst int32 = -1
    private var pendingLast int32 = -1
    private var pendingWidth float64 = -1.0
    private var pendingContext int64 = -1L

    internal init(source FixedRowVirtualSource) : base() {
        Pending = source
    }

    public override func NeedsRealize(viewport VirtualViewport) bool {
        if committed == nil || !Object.ReferenceEquals(committed, Pending) {
            return true
        }
        let width = Math.Max(0.0, viewport.Size.Width)
        if width != committedWidth || viewport.ContextVersion != committedContext {
            return true
        }
        computeRange(Pending, viewport, out var first, out var last)
        return first != committedFirst || last != committedLast
    }

    public override func Realize(viewport VirtualViewport, output VirtualOutput) {
        let src = Pending
        let gap = Math.Max(0.0, viewport.RowGap)
        let stride = src.RowHeight + gap
        let width = Math.Max(0.0, viewport.Size.Width)
        let totalHeight = src.Count <= 0 ? 0.0 : float64(src.Count) * src.RowHeight + float64(src.Count - 1) * gap
        output.ContentSize = LayoutSize(width, totalHeight)
        output.ItemCount = src.Count
        computeRange(src, viewport, out var first, out var last)
        pendingFirst = first
        pendingLast = last
        pendingWidth = width
        pendingContext = viewport.ContextVersion
        if src.Count <= 0 || first > last {
            return
        }
        let itemWidth float64? = width > 0.0 ? width : nil
        for i in first ... last + 1 {
            output.Add(VirtualItem(src.KeyAt(i), i, 0.0, float64(i) * stride, src.BuildAt(i), itemWidth, src.RowHeight))
        }
    }

    public override func OffsetOf(viewport VirtualViewport, key string) Point? {
        let src = committed ?? Pending
        var idx = -1
        if let lookup = src.IndexOf {
            idx = lookup(key)
        } else {
            for i in 0 ... src.Count {
                if src.KeyAt(i) == key {
                    idx = i
                    break
                }
            }
        }
        if idx < 0 || idx >= src.Count {
            return nil
        }
        let stride = src.RowHeight + Math.Max(0.0, viewport.RowGap)
        return Point{X: 0.0, Y: float64(idx) * stride}
    }

    public override func Commit() {
        committed = Pending
        committedFirst = pendingFirst
        committedLast = pendingLast
        committedWidth = pendingWidth
        committedContext = pendingContext
    }

    public override func Cancel() {
        if let prev = committed {
            Pending = prev
        }
    }

    shared {
        private func computeRange(
            src FixedRowVirtualSource,
            viewport VirtualViewport,
            out first int32,
            out last int32
        ) {
            if src.Count <= 0 {
                first = 0
                last = -1
                return
            }
            let gap = Math.Max(0.0, viewport.RowGap)
            let stride = Math.Max(1.0, src.RowHeight + gap)
            let scrollY = Math.Max(0.0, viewport.ScrollOffset.Y)
            let viewHeight = Math.Max(src.RowHeight, viewport.Size.Height)
            first = Math.Max(0, int32(Math.Floor(scrollY / stride)) - 2)
            last = Math.Min(src.Count - 1, int32(Math.Ceiling((scrollY + viewHeight) / stride)) + 2)
        }
    }
}
