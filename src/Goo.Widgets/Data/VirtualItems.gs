package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays a virtualized collection of uniformly sized items in a row, column, or wrapped grid.
public data struct VirtualItems[T] {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[T]?
    private var itemWidth float64
    private var itemHeight float64
    private var itemKey Func[T, string]?
    private var itemBuilder Func[T, Blob]?
    private var scrollbarX Scrollbar?
    private var scrollbarY Scrollbar?
    private var accessibility Accessibility?
    private var className string?
    private var style Style?

    /// Creates an empty virtual item collection.
    public init() { }

    /// Creates a virtual item collection with items, uniform extents, key selector, and item builder.
    public init(
        items IReadOnlyList[T],
        itemWidth float64,
        itemHeight float64,
        itemKey Func[T, string],
        itemBuilder Func[T, Blob]
    ) {
        this.items = items
        this.itemWidth = itemWidth
        this.itemHeight = itemHeight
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

    /// Gets or initializes the items rendered by the virtual collection.
    public prop Items IReadOnlyList[T]? {
        get -> items;
        init -> items = value;
    }

    /// Gets or initializes the finite positive width of each item in layout units.
    public prop ItemWidth float64 {
        get -> itemWidth;
        init -> itemWidth = value;
    }

    /// Gets or initializes the finite positive height of each item in layout units.
    public prop ItemHeight float64 {
        get -> itemHeight;
        init -> itemHeight = value;
    }

    /// Gets or initializes the selector returning a stable non-empty unique key for each item.
    public prop ItemKey Func[T, string]? {
        get -> itemKey;
        init -> itemKey = value;
    }

    /// Gets or initializes the factory that builds one visual item.
    public prop ItemBuilder Func[T, Blob]? {
        get -> itemBuilder;
        init -> itemBuilder = value;
    }

    /// Gets or initializes the optional horizontal scrollbar override.
    public prop ScrollbarX Scrollbar? {
        get -> scrollbarX;
        init -> scrollbarX = value;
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

    /// Builds the virtual item collection blob.
    public func Build() Blob {
        let width = VirtualHelpers.PositiveExtent(itemWidth, "ItemWidth")
        let height = VirtualHelpers.PositiveExtent(itemHeight, "ItemHeight")
        guard let keyFn = itemKey else {
            throw ArgumentNullException("ItemKey")
        }
        guard let builderFn = itemBuilder else {
            throw ArgumentNullException("ItemBuilder")
        }
        let source = VirtualItemsSource[T](
            items ?? Array.Empty[T](),
            width,
            height,
            (item T) -> keyFn(item),
            (item T) -> builderFn(item)
        )
        let element = Virtual{
            Source: source,
            Key: key,
            Handle: handle,
            Accessibility: accessibility,
            Class: className,
            BasedOn: style,
        }
        if let sx = scrollbarX {
            element.ScrollbarX = sx
        }
        if let sy = scrollbarY {
            element.ScrollbarY = sy
        }
        return element
    }

    /// Implicitly converts the virtual item collection into a renderable blob.
    public func operator implicit(widget VirtualItems[T]) Blob -> widget.Build()
}

internal shared class VirtualHelpers {
    internal func PositiveExtent(value float64, name string) float32 {
        if Double.IsNaN(value) || Double.IsInfinity(value) || value <= 0.0 {
            throw ArgumentOutOfRangeException(name)
        }
        let extent = float32(value)
        if Single.IsInfinity(extent) || extent <= 0.0F {
            throw ArgumentOutOfRangeException(name)
        }
        return extent
    }
}

internal class VirtualItemsSource[T] : VirtualSource {
    internal let Items IReadOnlyList[T]
    internal let Width float32
    internal let Height float32
    internal let Key((T) -> string)
    internal let Build((T) -> Blob)

    internal init(items IReadOnlyList[T], width float32, height float32, key((T) -> string), build((T) -> Blob)) {
        Items = items
        Width = width
        Height = height
        Key = key
        Build = build
    }

    public func State(current VirtualState?) VirtualState {
        let state = (current as VirtualItemsState[T]) ?? VirtualItemsState[T]()
        state.Pending = this
        return state
    }
}

internal data struct VirtualItemsWindow {
    internal var Start int32
    internal var Count int32
    internal var Total int32
    internal var ContentW float32
    internal var ContentH float32
    internal var Columns int32
    internal var Rows int32
    internal var ItemW float32
    internal var ItemH float32
    internal var RowGap float32
    internal var ColumnGap float32
    internal var Direction FlexDirection
    internal var Wrap FlexWrap
}

internal class VirtualItemsState[T] : VirtualState {
    private let equality EqualityComparer[T] = EqualityComparer[T].Default
    private var current Dictionary[string, T] = Dictionary[string, T](StringComparer.Ordinal)
    private var next Dictionary[string, T] = Dictionary[string, T](StringComparer.Ordinal)
    private var source VirtualItemsSource[T]?
    private var window VirtualItemsWindow
    private var pendingWindow VirtualItemsWindow
    private var hasWindow bool
    private var contextVersion int64 = -1
    private var pendingContextVersion int64
    internal var Pending VirtualItemsSource[T]?

    public override func Realize(viewport VirtualViewport, output VirtualOutput) {
        next.Clear()
        guard let input = Pending ?? source else {
            throw InvalidOperationException("VirtualItems source is unavailable")
        }
        var scroll = viewport.ScrollOffset
        var target = Window(viewport, input, scroll)
        if hasWindow && contextVersion != viewport.ContextVersion && window.Total > 0 && target.Total > 0
        &&
            (
            window.ItemW != target.ItemW || window.ItemH != target.ItemH
            || window.Columns != target.Columns || window.Rows != target.Rows
            || window.RowGap != target.RowGap || window.ColumnGap != target.ColumnGap
            || window.Direction != target.Direction || window.Wrap != target.Wrap
        ) {
            var anchor = -1
            var distance = Double.PositiveInfinity
            for child in 0 ... viewport.ChildCount {
                let position = Place(window, window.Start + child)
                if position.X + window.ItemW > scroll.X && position.Y + window.ItemH > scroll.Y {
                    let nextDistance = Math.Max(0.0, float64(position.X) - scroll.X)
                    + Math.Max(0.0, float64(position.Y) - scroll.Y)
                    if nextDistance < distance {
                        distance = nextDistance
                        anchor = child
                    }
                }
            }
            let index = window.Start + anchor
            if anchor >= 0 && index < input.Items.Count && input.Key(input.Items[index]) == viewport.Child(anchor).Key {
                let before = Place(window, index)
                let after = Place(target, index)
                let size = viewport.Size
                scroll = Point{
                    X: Math.Clamp(
                        scroll.X + after.X - before.X,
                        0.0,
                        Math.Max(0.0, float64(target.ContentW) - size.Width)
                    ),
                    Y: Math.Clamp(
                        scroll.Y + after.Y - before.Y,
                        0.0,
                        Math.Max(0.0, float64(target.ContentH) - size.Height)
                    ),
                }
                target = Window(viewport, input, scroll)
                output.ScrollOffset = scroll
            }
        }
        pendingContextVersion = viewport.ContextVersion
        for offset in 0 ... target.Count {
            let index = target.Start + offset
            let item = input.Items[index]
            let key = input.Key(item)
            var content Blob?
            var unchanged = false
            if contextVersion == viewport.ContextVersion && !String.IsNullOrEmpty(key) {
                if current.TryGetValue(key, out var previous) {
                    unchanged = equality.Equals(previous, item)
                }
            }
            if !unchanged {
                content = input.Build(item)
                if content == nil {
                    throw InvalidOperationException("VirtualItems item builder returned nil")
                }
            }
            let place = Place(target, index)
            output.Add(
                VirtualItem{
                    Key: key,
                    Index: index,
                    X: float64(place.X),
                    Y: float64(place.Y),
                    Width: float64(target.ItemW),
                    Height: float64(target.ItemH),
                    Content: content,
                }
            )
            next.Add(key, item)
        }
        output.ContentSize = LayoutSize{Width: float64(target.ContentW), Height: float64(target.ContentH)}
        output.ItemCount = target.Total
        pendingWindow = target
    }

    public override func NeedsRealize(viewport VirtualViewport) bool {
        guard let input = source else {
            return false
        }
        return !hasWindow ||
            contextVersion != viewport.ContextVersion ||
            !Same(window, Window(viewport, input, viewport.ScrollOffset))
    }

    public override func OffsetOf(viewport VirtualViewport, key string) Point? {
        guard let input = source else {
            return nil
        }
        for i in 0 ... input.Items.Count {
            if input.Key(input.Items[i]) == key {
                let place = Place(Window(viewport, input, viewport.ScrollOffset), i)
                return Point{X: float64(place.X), Y: float64(place.Y)}
            }
        }
        return nil
    }

    public override func Commit() {
        let old = current
        current = next
        next = old
        next.Clear()
        if let input = Pending {
            source = input
        }
        Pending = nil
        window = pendingWindow
        contextVersion = pendingContextVersion
        hasWindow = true
    }

    public override func Cancel() {
        next.Clear()
        Pending = nil
    }

    public override func Dispose() {
        Cancel()
        current.Clear()
        source = nil
    }

    private func Window(viewport VirtualViewport, input VirtualItemsSource[T], scroll Point) VirtualItemsWindow {
        let count = input.Items.Count
        let direction = viewport.Direction
        let wrap = viewport.Wrap
        if count <= 0 {
            return VirtualItemsWindow{Direction: direction, Wrap: wrap}
        }
        let width = input.Width
        let height = input.Height
        let size = viewport.Size
        let viewportW = float32(size.Width)
        let viewportH = float32(size.Height)
        let rowGap = float32(viewport.RowGap)
        let columnGap = float32(viewport.ColumnGap)
        let rowFlow = direction == FlexDirection.Row || direction == FlexDirection.RowReverse
        let wrapped = wrap != FlexWrap.NoWrap
        var columns = 1
        var rows = 1
        if wrapped && rowFlow {
            columns = Capacity(viewportW, width, columnGap)
            rows = Ceiling(count, columns)
        } else if wrapped {
            rows = Capacity(viewportH, height, rowGap)
            columns = Ceiling(count, rows)
        } else if rowFlow {
            columns = count
        } else {
            rows = count
        }
        let vertical = rowFlow == wrapped
        let lineCount = if !wrapped {
            count
        } else {
            if rowFlow {
                rows
            } else {
                columns
            }
        }
        let lineScroll = if vertical {
            float32(scroll.Y)
        } else {
            float32(scroll.X)
        }
        let lineViewport = if vertical {
            viewportH
        } else {
            viewportW
        }
        let stride = if vertical {
            height + rowGap
        } else {
            width + columnGap
        }
        let reverse = wrap == FlexWrap.WrapReverse ||
            (
            !wrapped
            && (direction == FlexDirection.RowReverse || direction == FlexDirection.ColumnReverse)
        )
        var first = 0
        var end = 0
        if stride > 0.0F {
            first = Math.Clamp(int32(MathF.Floor(lineScroll / stride)) - 1, 0, wrapped ? lineCount - 1 : lineCount)
            end = Math.Max(
                first,
                Math.Clamp(int32(MathF.Ceiling((lineScroll + lineViewport) / stride)) + 1, 0, lineCount)
            )
        }
        var start = if reverse {
            lineCount - end
        } else {
            first
        }
        var visible = end - first
        if wrapped {
            let perLine = if rowFlow {
                columns
            } else {
                rows
            }
            visible = Math.Min(count, (start + visible) * perLine) - start * perLine
            start = start * perLine
        }
        return VirtualItemsWindow{
            Start: start,
            Count: visible,
            Total: count,
            ContentW: Span(Math.Min(count, columns), width, columnGap),
            ContentH: Span(Math.Min(count, rows), height, rowGap),
            Columns: columns,
            Rows: rows,
            ItemW: width,
            ItemH: height,
            RowGap: rowGap,
            ColumnGap: columnGap,
            Direction: direction,
            Wrap: wrap,
        }
    }

    private func Place(window VirtualItemsWindow, index int32) Point32 {
        let rowFlow = window.Direction == FlexDirection.Row || window.Direction == FlexDirection.RowReverse
        let wrapped = window.Wrap != FlexWrap.NoWrap
        var column int32
        var row int32
        if wrapped && rowFlow {
            row = index / window.Columns
            column = index % window.Columns
            if window.Direction == FlexDirection.RowReverse {
                column = window.Columns - 1 - column
            }
            if window.Wrap == FlexWrap.WrapReverse {
                row = window.Rows - 1 - row
            }
        } else if wrapped {
            column = index / window.Rows
            row = index % window.Rows
            if window.Direction == FlexDirection.ColumnReverse {
                row = window.Rows - 1 - row
            }
            if window.Wrap == FlexWrap.WrapReverse {
                column = window.Columns - 1 - column
            }
        } else if rowFlow {
            column = if window.Direction == FlexDirection.RowReverse {
                window.Columns - 1 - index
            } else {
                index
            }
        } else {
            row = if window.Direction == FlexDirection.ColumnReverse {
                window.Rows - 1 - index
            } else {
                index
            }
        }
        return Point32{
            X: float32(column) * (window.ItemW + window.ColumnGap),
            Y: float32(row) * (window.ItemH + window.RowGap),
        }
    }

    private func Capacity(viewport float32, item float32, gap float32) int32 {
        let capacity = int32(MathF.Floor((viewport + gap) / (item + gap)))
        return if capacity > 0 {
            capacity
        } else {
            1
        }
    }

    private func Ceiling(value int32, divisor int32) int32 -> value / divisor +
        (
        if value % divisor == 0 {
            0
        } else {
            1
        }
    )

    private func Span(count int32, item float32, gap float32) float32 ->
    if count <= 0 {
        0.0F
    } else {
        float32(count) * item + float32(count - 1) * gap
    }

    private func Same(left VirtualItemsWindow, right VirtualItemsWindow) bool ->
    left.Start == right.Start && left.Count == right.Count && left.Total == right.Total
    && left.ContentW == right.ContentW && left.ContentH == right.ContentH
    && left.Columns == right.Columns && left.Rows == right.Rows
    && left.ItemW == right.ItemW && left.ItemH == right.ItemH
    && left.RowGap == right.RowGap && left.ColumnGap == right.ColumnGap
    && left.Direction == right.Direction && left.Wrap == right.Wrap
}

internal data struct Point32 {
    internal var X float32
    internal var Y float32
}
