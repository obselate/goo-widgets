package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays a vertically scrolling virtual list whose rows measure to their own height.
public data struct VirtualRows[T] {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[T]?
    private var estimatedItemHeight float64
    private var itemKey Func[T, string]?
    private var itemBuilder Func[T, Blob]?
    private var followEnd bool
    private var version int64?
    private var state VirtualRowsState[T]?
    private var scrollbarY Scrollbar?
    private var accessibility Accessibility?
    private var className string?
    private var style Style?

    /// Creates an empty virtual row list.
    public init() { }

    /// Creates a virtual row list with items, estimated row height, key selector, and row builder.
    public init(
        items IReadOnlyList[T],
        estimatedItemHeight float64,
        itemKey Func[T, string],
        itemBuilder Func[T, Blob]
    ) {
        this.items = items
        this.estimatedItemHeight = estimatedItemHeight
        this.itemKey = itemKey
        this.itemBuilder = itemBuilder
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value;
    }

    /// Gets or initializes the element handle for the virtual scroll container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value;
    }

    /// Gets or initializes the row values rendered by the virtual list.
    public prop Items IReadOnlyList[T]? {
        get -> items;
        init -> items = value;
    }

    /// Gets or initializes the estimated height of unmeasured rows in layout units. Defaults to 36 when zero.
    public prop EstimatedItemHeight float64 {
        get -> estimatedItemHeight;
        init -> estimatedItemHeight = value;
    }

    /// Gets or initializes the selector returning a stable non-empty unique key for each row.
    public prop ItemKey Func[T, string]? {
        get -> itemKey;
        init -> itemKey = value;
    }

    /// Gets or initializes the factory that builds one row blob.
    public prop ItemBuilder Func[T, Blob]? {
        get -> itemBuilder;
        init -> itemBuilder = value;
    }

    /// Gets or initializes whether the viewport pins to the end as rows are appended.
    public prop FollowEnd bool {
        get -> followEnd;
        init -> followEnd = value;
    }

    /// Gets or initializes an optional data version used to skip unchanged-source scans.
    public prop Version int64? {
        get -> version;
        init -> version = value;
    }

    /// Gets or initializes consumer-owned state retaining measured heights and scroll anchor across remounts.
    public prop State VirtualRowsState[T]? {
        get -> state;
        init -> state = value;
    }

    /// Gets or initializes the optional vertical scrollbar override.
    public prop ScrollbarY Scrollbar? {
        get -> scrollbarY;
        init -> scrollbarY = value;
    }

    /// Gets or initializes accessibility metadata for the virtual container.
    public prop Accessibility Accessibility? {
        get -> accessibility;
        init -> accessibility = value;
    }

    /// Gets or initializes an additional CSS-like theme class name.
    public prop Class string? {
        get -> className;
        init -> className = value;
    }

    /// Gets or initializes a style override applied to the virtual container.
    public prop Style Style? {
        get -> style;
        init -> style = value;
    }

    /// Builds the virtual row list blob.
    public func Build() Blob {
        let effectiveEstimate = estimatedItemHeight == 0.0 ? 36.0 : estimatedItemHeight
        let estimate = VirtualHelpers.PositiveExtent(effectiveEstimate, "EstimatedItemHeight")
        guard let keyFn = itemKey else {
            throw ArgumentNullException("ItemKey")
        }
        guard let builderFn = itemBuilder else {
            throw ArgumentNullException("ItemBuilder")
        }
        let source = VirtualRowsSource[T](
            items ?? Array.Empty[T](),
            estimate,
            (item T) -> keyFn(item),
            (item T) -> builderFn(item),
            nil
        )
        source.StableItems = version != nil
        source.Version = version ?? 0
        if let retained = state {
            source.Identity = retained
        } else {
            source.Identity = keyFn
        }
        source.FollowEnd = followEnd
        let element = Virtual{
            Source: source,
            Key: key,
            Handle: handle,
            OverflowX: Overflow.Hidden,
            OverflowY: Overflow.Scroll,
            Accessibility: accessibility,
            Class: className,
            BasedOn: style,
        }
        if let sy = scrollbarY {
            element.ScrollbarY = sy
        }
        return element
    }

    /// Implicitly converts the virtual row list into a renderable blob.
    public func operator implicit(widget VirtualRows[T]) Blob -> widget.Build()
}

/// Retains measured row heights and scroll anchor for one virtual row source across remounts.
public sealed class VirtualRowsState[T] {
    internal var Metadata VirtualRowMetadata[T]?
    internal var Items IReadOnlyList[T]?
    internal var Builder((T) -> Blob)?
    internal var Identity((T) -> string)?
    internal var Version int64?
    private var anchor VirtualScrollAnchor?

    /// Creates an empty virtual row state cache.
    public init() { }

    /// Gets or sets the saved first visible item and its signed viewport offset.
    public prop Anchor VirtualScrollAnchor? {
        get -> anchor;
        set -> anchor = value;
    }
}

internal data struct VirtualRowContext {
    internal var Version int64
    internal var State int64
}

internal class VirtualRowsSource[T] : VirtualSource {
    internal let Items IReadOnlyList[T]
    internal let Estimate float32
    internal let Key((T) -> string)
    internal let Build((T) -> Blob)
    internal let Height Func[T, float64]?
    internal var Get Func[int32, T]?
    internal var Index Func[string, int32]?
    internal var Count int32
    internal var Version int64
    internal var StableItems bool
    internal var Identity object?
    internal var AutoHeight bool
    internal var ContentWidth float64?
    internal var FollowEnd bool
    internal prop Cache VirtualRowsState[T]? {
        get -> Identity as VirtualRowsState[T]
    }
    internal var Current VirtualRowsStorage[T]?
    internal var Equality IEqualityComparer[T] = EqualityComparer[T].Default
    internal var Context Func[T, VirtualRowContext]?
    internal var RetainedKey string?

    internal init(
        items IReadOnlyList[T],
        estimate float32,
        key((T) -> string),
        build((T) -> Blob),
        height Func[T, float64]?
    ) {
        Items = items
        Estimate = estimate
        Key = key
        Build = build
        Height = height
    }

    public func State(current VirtualState?) VirtualState {
        let state = (current as VirtualRowsStorage[T]) ?? VirtualRowsStorage[T]()
        Current = state
        state.Equality = Equality
        state.Pending = this
        return state
    }
}

internal data struct VirtualRowsWindow {
    internal var Start int32
    internal var Count int32
    internal var ContentH float32
    internal var ViewportH float32
    internal var ScrollY float32
}

internal class VirtualRowsStorage[T] : VirtualState {
    internal var Equality IEqualityComparer[T] = EqualityComparer[T].Default
    private var current Dictionary[string, T] = Dictionary[string, T](StringComparer.Ordinal)
    private var next Dictionary[string, T] = Dictionary[string, T](StringComparer.Ordinal)
    private var currentContexts Dictionary[string, VirtualRowContext] = Dictionary[string, VirtualRowContext](
        StringComparer.Ordinal
    )
    private var nextContexts Dictionary[string, VirtualRowContext] = Dictionary[string, VirtualRowContext](
        StringComparer.Ordinal
    )
    private let measurements List[VirtualRowMeasurement] = List[VirtualRowMeasurement](128)
    private let droppedRows List[VirtualRow[T]] = List[VirtualRow[T]]()
    private var appendedRows int32
    private var metadata VirtualRowMetadata[T]?
    private var source VirtualRowsSource[T]?
    private var window VirtualRowsWindow
    private var pendingWidth float32
    private var pendingMetadata VirtualRowMetadata[T]?
    private var pendingWindow VirtualRowsWindow
    private var contextVersion int64 = -1
    private var pendingContextVersion int64
    private var anchorKey string = ""
    private var anchorIndex int32
    private var pendingAnchorKey string = ""
    private var pendingAnchorIndex int32
    private var measured bool
    private var anchorSkipped bool
    internal var Pending VirtualRowsSource[T]?

    public override func Realize(viewport VirtualViewport, output VirtualOutput) {
        next.Clear()
        nextContexts.Clear()
        measurements.Clear()
        pendingAnchorKey = ""
        anchorSkipped = false
        pendingMetadata = nil
        guard let input = Pending ?? source else {
            throw InvalidOperationException("VirtualRows source is unavailable")
        }
        if viewport.Direction != FlexDirection.Column || viewport.Wrap != FlexWrap.NoWrap {
            throw InvalidOperationException("VirtualRows supports only Column direction without wrapping")
        }
        let items = input.Items
        let count = input.Get == nil ? items.Count : input.Count
        let size = viewport.Size
        let offset = viewport.ScrollOffset
        let width = float32(input.ContentWidth ?? size.Width)
        pendingWidth = width
        let height = float32(size.Height)
        let gap = Gap(viewport)
        let switching = input.Cache != source?.Cache
        if let cache = source?.Cache {
            cache.Anchor = viewport.VisibleAnchor
        }
        let old = switching ? input.Cache?.Metadata : metadata
        let sameBuilder = switching ? Object.Equals(input.Cache?.Builder, input.Build) :
        Pending == nil || Object.Equals(source?.Build, input.Build)
        let sameContext = contextVersion == viewport.ContextVersion
        pendingContextVersion = viewport.ContextVersion
        var anchor = ""
        var oldIndex = 0
        var before = 0.0
        if let previous = old {
            if !switching && previous.Count > 0 {
                if Pending != nil && source?.Get == nil && input.Get == nil {
                    if let visible = viewport.VisibleAnchor {
                        if previous.TryIndex(visible.Key, out var index) && Math.Abs(
                            previous.Prefix(index) - offset.Y - visible.Offset.Y
                        ) < 0.01 {
                            oldIndex = index
                            anchor = visible.Key
                            before = offset.Y + visible.Offset.Y
                        }
                    }
                }
                if anchor == "" {
                    oldIndex = AnchorIndex(previous, float32(offset.Y))
                    anchor = if source?.Get != nil {
                        oldIndex == anchorIndex ? anchorKey : ""
                    } else {
                        previous.Row(oldIndex).Key
                    }
                    before = previous.Prefix(oldIndex)
                }
            }
        }
        var data VirtualRowMetadata[T]
        var shifted = false
        var stable = false
        if let previous = source {
            if let previousData = old {
                stable = input.StableItems && previous.StableItems && Object.ReferenceEquals(previous.Items, items) &&
                    Object.Equals(previous.Identity, input.Identity) &&
                    (input.Cache == nil || Object.Equals(previous.Key, input.Key)) &&
                    Object.Equals(previous.Height, input.Height) &&
                    previous.Version == input.Version &&
                    previous.AutoHeight == input.AutoHeight &&
                    previousData.Count == count &&
                    previousData.Estimate == input.Estimate &&
                    previousData.Gap == gap
            }
        }
        if switching {
            if let cache = input.Cache, let previous = old {
                stable = input.StableItems && cache.Version == input.Version && Object.ReferenceEquals(
                    cache.Items,
                    items
                ) &&
                    Object.Equals(cache.Identity, input.Key) &&
                    sameBuilder &&
                    previous.Count == count &&
                    previous.Width == width &&
                    previous.Estimate == input.Estimate &&
                    previous.Gap == gap
            }
        }
        if stable {
            data = old!!
        } else if input.Get != nil {
            data = VirtualRowMetadata[T](input, width, gap)
        } else if Pending == nil && old != nil {
            data = if old.Width == width && old.Gap == gap {
                old
            } else {
                Snapshot(old.Items(), input, width, gap, sameBuilder, old)
            }
        } else if let rows = Shift(switching ? nil : old, input, width, gap, sameBuilder) {
            data = rows
            shifted = true
        } else {
            data = Snapshot(items, input, width, gap, sameBuilder, old)
        }
        pendingMetadata = data
        if !switching && sameContext && Object.ReferenceEquals(old, data) && data.Width == width && width > 0.0F {
            for i in 0 ... viewport.ChildCount {
                if measurements.Count == 128 {
                    break
                }
                if NeedsMeasurement(viewport.Child(i), data, out var index, out var measured) {
                    measurements.Add(
                        VirtualRowMeasurement{Index: index, Height: measured, Previous: data.Height(index)}
                    )
                }
            }
        }
        var scroll = offset.Y
        let atEnd = measurements.Count > 0 &&
            (window.ContentH > window.ViewportH || input.FollowEnd) &&
            offset.Y >= Math.Max(0.0, float64(window.ContentH - window.ViewportH)) - 0.01
        let pinned = window.ContentH <= window.ViewportH || window.ScrollY >= window.ContentH - window.ViewportH - 0.01F
        let resized = height != window.ViewportH || (old != nil && width != old.Width)
        if (Pending != nil && input.FollowEnd) || atEnd || (input.FollowEnd && pinned && resized) {
            scroll = Math.Max(0.0, float64(Window(data, 0.0, height, true).ContentH) - float64(height))
        } else if switching {
            scroll = 0.0
            if let saved = input.Cache?.Anchor {
                if data.TryIndex(saved.Key, out var index) {
                    scroll = Math.Max(0.0, Prefix(data, index, true) - saved.Offset.Y)
                }
            }
        } else if anchor != "" && data.Count > 0 {
            let retained = data.TryIndex(anchor, out var found)
            let nextIndex = if retained {
                found
            } else {
                if shifted {
                    0
                } else {
                    Math.Min(oldIndex, data.Count - 1)
                }
            }
            var preserve = offset.Y > 0.0
            if !preserve && retained && nextIndex > 0 && old != nil && source?.Get == nil && input.Get == nil {
                preserve = true
                for index in 0 ... nextIndex {
                    if old.Contains(data.Row(index).Key) {
                        preserve = false
                        break
                    }
                }
            }
            if preserve {
                scroll = Math.Max(0.0, scroll + Prefix(data, nextIndex, true) - before)
                anchorSkipped = sameContext && measured && Pending == nil
                if sameContext && !anchorSkipped {
                    output.AnchorKey = retained ? anchor : data.Row(nextIndex).Key
                }
            }
        }
        let target = Window(data, scroll, height, true)
        pendingAnchorIndex = input.Get == nil ? -1 : Find(data, Math.Max(0.0, scroll), true)
        if target.Count > 4096 {
            throw InvalidOperationException("VirtualRows viewport exceeds the 4096-row realization budget")
        }
        let focused = input.RetainedKey != nil && data.TryIndex(input.RetainedKey!!, out var retained) ?
        retained : FocusedIndex(viewport, data)
        if focused >= 0 && focused < target.Start {
            AddRow(focused, data, input, sameBuilder && sameContext && !switching, output)
        }
        for index in target.Start ... target.Start + target.Count {
            AddRow(index, data, input, sameBuilder && sameContext && !switching, output)
        }
        if focused >= target.Start + target.Count {
            AddRow(focused, data, input, sameBuilder && sameContext && !switching, output)
        }
        output.ContentSize = LayoutSize{Width: float64(width), Height: float64(target.ContentH)}
        output.ItemCount = data.Count
        output.ScrollOffset = Point{X: offset.X, Y: scroll}
        pendingWindow = target
        pendingWindow.ScrollY = float32(scroll)
    }

    public override func NeedsRealize(viewport VirtualViewport) bool {
        if let cache = source?.Cache {
            cache.Anchor = viewport.VisibleAnchor
        }
        if contextVersion != viewport.ContextVersion || anchorSkipped {
            return true
        }
        guard let data = metadata else {
            return false
        }
        let size = viewport.Size
        if data.Width != float32((Pending ?? source)?.ContentWidth ?? size.Width) || data.Gap != Gap(viewport) {
            return true
        }
        let target = Window(data, viewport.ScrollOffset.Y, float32(size.Height), false)
        if target.Start != window.Start || target.Count != window.Count
        || target.ContentH != window.ContentH || target.ViewportH != window.ViewportH {
            return true
        }
        let focused = FocusedIndex(viewport, data)
        let expected = target.Count +
            (
            if focused >= 0 && (focused < target.Start || focused >= target.Start + target.Count) {
                1
            } else {
                0
            }
        )
        if current.Count != expected {
            return true
        }
        for i in 0 ... viewport.ChildCount {
            if NeedsMeasurement(viewport.Child(i), data, out var index, out var measured) {
                return true
            }
        }
        return false
    }

    public override func OffsetOf(viewport VirtualViewport, key string) Point? {
        guard let data = metadata else {
            return nil
        }
        if !data.TryIndex(key, out var index) {
            return nil
        }
        return Point{X: viewport.ScrollOffset.X, Y: data.Prefix(index)}
    }

    internal func BoundsOf(key string) ElementRect? {
        guard let data = metadata else {
            return nil
        }
        if !data.TryIndex(key, out var index) {
            return nil
        }
        return ElementRect{Y: data.Prefix(index), Height: data.Height(index)}
    }

    public override func BoundsOf(viewport VirtualViewport, key string) ElementRect? {
        guard let data = pendingMetadata ?? metadata else {
            return nil
        }
        if !data.TryIndex(key, out var index) {
            return nil
        }
        var height = float64(data.Height(index))
        for i in 0 ... measurements.Count {
            let measurement = measurements[i]
            if measurement.Index == index {
                height = float64(measurement.Height)
                break
            }
        }
        return ElementRect{Y: Prefix(data, index, pendingMetadata != nil), Width: float64(data.Width), Height: height,}
    }

    public override func Commit() {
        guard let data = pendingMetadata else {
            throw InvalidOperationException("VirtualRows state was not prepared")
        }
        for i in 0 ... measurements.Count {
            let value = measurements[i]
            data.Measure(value.Index, value.Height)
        }
        data.Width = pendingWidth
        metadata = data
        if let input = Pending {
            source = input
        }
        if let committed = source {
            if let cache = committed.Cache {
                cache.Metadata = data
                cache.Items = committed.Items
                cache.Builder = committed.Build
                cache.Identity = committed.Key
                cache.Version = committed.StableItems ? committed.Version : nil
            }
        }
        window = pendingWindow
        measured = measurements.Count > 0
        contextVersion = pendingContextVersion
        anchorKey = pendingAnchorKey
        anchorIndex = pendingAnchorIndex
        let previous = current
        current = next
        next = previous
        let previousContexts = currentContexts
        currentContexts = nextContexts
        nextContexts = previousContexts
        droppedRows.Clear()
        appendedRows = 0
        Cancel()
    }

    public override func Cancel() {
        if let data = metadata {
            if droppedRows.Count > 0 || appendedRows > 0 {
                metadata = data.Rollback(droppedRows, appendedRows)
                if let cache = source?.Cache {
                    cache.Metadata = metadata
                }
            }
        }
        droppedRows.Clear()
        appendedRows = 0
        next.Clear()
        nextContexts.Clear()
        measurements.Clear()
        pendingMetadata = nil
        Pending = nil
    }

    public override func Dispose() {
        Cancel()
        current.Clear()
        currentContexts.Clear()
        metadata = nil
        source = nil
    }

    private func AddRow(
        index int32,
        data VirtualRowMetadata[T],
        input VirtualRowsSource[T],
        sameBuilder bool,
        output VirtualOutput
    ) {
        let row = data.Row(index)
        if index == pendingAnchorIndex {
            pendingAnchorKey = row.Key
        }
        var content Blob?
        let context = input.Context?.Invoke(row.Item) ?? VirtualRowContext{}
        if input.Context != nil {
            nextContexts[row.Key] = context
        }
        var unchanged = false
        if sameBuilder {
            if current.TryGetValue(row.Key, out var previous) {
                unchanged = Equality.Equals(previous, row.Item) &&
                    (
                    input.Context == nil || currentContexts.TryGetValue(row.Key, out var priorContext) &&
                        priorContext == context
                )
            }
        }
        if !unchanged {
            content = input.Build(row.Item)
            if content == nil {
                throw InvalidOperationException("VirtualRows item builder returned nil")
            }
        }
        output.Add(
            VirtualItem{
                Key: row.Key,
                Index: index,
                Y: Prefix(data, index, true),
                Width: float64(pendingWidth),
                Content: content,
            }
        )
        next.Add(row.Key, row.Item)
    }

    private func Snapshot(
        items IReadOnlyList[T],
        input VirtualRowsSource[T],
        width float32,
        gap float32,
        sameBuilder bool,
        previousData VirtualRowMetadata[T]?
    ) VirtualRowMetadata[T] {
        let estimate = input.Estimate
        let key = input.Key
        let old = source?.Get == nil ? previousData : nil
        var unchanged = old != nil &&
            old.Count == items.Count &&
            old.Width == width &&
            old.Gap == gap &&
            old.Estimate == estimate &&
            sameBuilder
        if unchanged {
            let previous = old!!
            for i in 0 ... items.Count {
                let row = previous.Row(i)
                if !Equality.Equals(row.Item, items[i]) || row.Key != key(items[i]) {
                    unchanged = false
                    break
                }
            }
            if unchanged {
                return previous
            }
        }
        let rows = [items.Count]VirtualRow[T]
        for i in 0 ... items.Count {
            let item = items[i]
            let id = key(item)
            var row = VirtualRow[T]{
                Item: item,
                Key: id,
                Height: if let height = input.Height {
                    VirtualHelpers.PositiveExtent(height(item), "RowHeightFor")
                } else {
                    estimate
                }
            }
            if let previous = old {
                if previous.TryIndex(id, out var index) {
                    let retained = previous.Row(index)
                    if previous.Estimate == estimate &&
                        source?.AutoHeight == input.AutoHeight &&
                        (input.Height == nil || sameBuilder) {
                        row.Height = retained.Height
                    }
                    row.Measured = retained.Measured && previous.Width == width && sameBuilder && Equality.Equals(
                        retained.Item,
                        item
                    )
                }
            }
            rows[i] = row
        }
        return VirtualRowMetadata[T](rows, width, gap, estimate)
    }

    private func Shift(
        old VirtualRowMetadata[T]?,
        input VirtualRowsSource[T],
        width float32,
        gap float32,
        sameBuilder bool
    ) VirtualRowMetadata[T]? {
        guard let data = old else {
            return nil
        }
        let items = input.Items
        if input.Height != nil ||
            !sameBuilder ||
            data.Width != width ||
            data.Gap != gap ||
            data.Estimate != input.Estimate ||
            items.Count == 0 {
            return nil
        }
        var dropped = 0
        while dropped < data.Count && !Equality.Equals(data.Row(dropped).Item, items[0]) {
            dropped++
        }
        let first = data.Count - dropped
        if first == 0 || first > items.Count {
            return nil
        }
        for i in 1 ... first {
            if !Equality.Equals(data.Row(dropped + i).Item, items[i]) {
                return nil
            }
        }
        let added = [items.Count - first]VirtualRow[T]
        let seen = HashSet[string](added.Length, StringComparer.Ordinal)
        for i in 0 ... added.Length {
            let item = items[first + i]
            let id = input.Key(item)
            if String.IsNullOrEmpty(id) || !seen.Add(id) {
                throw InvalidOperationException("VirtualRows keys must be nonempty and unique across the collection")
            }
            if data.Contains(id) {
                if !data.TryIndex(id, out var position) || position >= dropped {
                    throw InvalidOperationException(
                        "VirtualRows keys must be nonempty and unique across the collection"
                    )
                }
            }
            added[i] = VirtualRow[T]{Item: item, Key: id, Height: input.Estimate}
        }
        for i in 0 ... dropped {
            droppedRows.Add(data.Row(i))
        }
        data.DropFirst(dropped)
        for row in added {
            data.Append(row)
        }
        appendedRows += added.Length
        return data
    }

    private func Prefix(data VirtualRowMetadata[T], count int32, pending bool) float64 {
        var result = data.Prefix(count)
        if pending {
            for i in 0 ... measurements.Count {
                let value = measurements[i]
                if value.Index < count {
                    result += float64(value.Height) - float64(value.Previous)
                }
            }
        }
        return result
    }

    private func AnchorIndex(data VirtualRowMetadata[T], scroll float32) int32 {
        var low = 0
        var high = data.Count - 1
        while low < high {
            let middle = low + (high - low + 1) / 2
            if float32(data.Prefix(middle)) <= scroll {
                low = middle
            } else {
                high = middle - 1
            }
        }
        return low
    }

    private func Find(data VirtualRowMetadata[T], offset float64, pending bool) int32 {
        if !pending || measurements.Count == 0 {
            return data.Find(offset)
        }
        var low = 0
        var high = data.Count
        while low < high {
            let middle = low + (high - low) / 2 + (high - low) % 2
            if Prefix(data, middle, true) <= offset {
                low = middle
            } else {
                high = middle - 1
            }
        }
        return Math.Min(low, Math.Max(0, data.Count - 1))
    }

    private func Window(data VirtualRowMetadata[T], scroll float64, height float32, pending bool) VirtualRowsWindow {
        let count = data.Count
        let start = if count == 0 {
            0
        } else {
            Math.Max(0, Find(data, Math.Max(0.0, scroll), pending) - 2)
        }
        let end = if count == 0 {
            0
        } else {
            let last = Find(data, Math.Max(0.0, scroll + float64(height)), pending)
            last + Math.Min(3, count - last)
        }
        let total = Math.Max(
            0.0,
            Prefix(data, count, pending) - (
                if count > 0 {
                    float64(data.Gap)
                } else {
                    0.0
                }
            )
        )
        if !Double.IsFinite(total) || total > float64(Single.MaxValue) {
            throw InvalidOperationException("VirtualRows content extent exceeds finite layout coordinates")
        }
        return VirtualRowsWindow{
            Start: start,
            Count: Math.Max(0, end - start),
            ContentH: float32(total),
            ViewportH: height
        }
    }

    private func Gap(viewport VirtualViewport) float32 -> Math.Max(0.0F, float32(viewport.RowGap))

    private func NeedsMeasurement(
        child VirtualChild,
        data VirtualRowMetadata[T],
        out index int32,
        out height float32
    ) bool {
        index = -1
        height = 0.0F
        if !child.Measured || !data.TryIndex(child.Key, out index) {
            return false
        }
        height = float32(child.Size.Height)
        if !Single.IsFinite(height) || height < 0.0F {
            throw InvalidOperationException("Virtual row measured an invalid height")
        }
        return Math.Abs(data.Height(index) - height) > 0.01F
    }

    private func FocusedIndex(viewport VirtualViewport, data VirtualRowMetadata[T]) int32 {
        let child = viewport.FocusedChild
        if child < 0 {
            return -1
        }
        return if data.TryIndex(viewport.Child(child).Key, out var index) {
            index
        } else {
            -1
        }
    }
}
