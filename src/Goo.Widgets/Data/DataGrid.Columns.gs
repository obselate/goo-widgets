package Goo.Widgets

import Goo
import System
import System.Collections.Generic

internal partial class DataGridCell[TRow] {
    private func ColumnIndex(id string?) int32 {
        if id == nil {
            return -1
        }
        for index in 0 ... columns.Length {
            if columns[index].Id == id {
                return index
            }
        }
        return -1
    }

    private func Metrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted {
            return
        }
        if Math.Abs(metrics.ContentBox.Width - available) > 0.01 {
            available = metrics.ContentBox.Width
            Rebuild()
        }
    }

    private func HeaderMetrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted || !viewport.IsMounted || metrics.ScrollOffset.X == horizontalOffset {
            return
        }
        let _ = viewport.JumpTo(x: metrics.ScrollOffset.X)
        horizontalOffset = viewport.ScrollOffset.X
        if metrics.ScrollOffset.X != horizontalOffset {
            let _ = horizontalViewport.JumpTo(x: horizontalOffset, y: 0.0)
        }
        if pinnedCount > 0 {
            Rebuild()
        }
    }

    private func HorizontalMetrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted {
            return
        }
        if metrics.ScrollOffset.X != horizontalOffset {
            horizontalOffset = metrics.ScrollOffset.X
            let _ = horizontalViewport.JumpTo(x: horizontalOffset, y: 0.0)
            if pinnedCount > 0 {
                Rebuild()
            }
        }
        if !Props.VirtualizeColumns {
            return
        }
        let previousFirst = firstColumn
        let previousEnd = endColumn
        ResolveVisibleColumns()
        if previousFirst != firstColumn || previousEnd != endColumn {
            Rebuild()
        }
    }

    private func ResolveVisibleColumns() {
        firstColumn = 0
        endColumn = columns.Length
        beforeColumns = 0.0
        afterColumns = 0.0
        if !Props.VirtualizeColumns || !viewport.IsMounted {
            return
        }
        let left = viewport.ScrollOffset.X
        let right = left + viewport.ContentBox.Width
        var position = leading
        for index in 0 ... columns.Length {
            let end = position + widths[index]
            if index >= pinnedCount && end <= left {
                firstColumn = index + 1
                beforeColumns += widths[index]
            } else if index >= pinnedCount && position >= right {
                endColumn = Math.Min(endColumn, index)
                afterColumns += widths[index]
            }
            position = end
        }
    }

    private func ClampWidth(index int32, width float64) float64 -> Math.Clamp(
        width,
        columns[index].MinWidth ?? 60.0,
        columns[index].MaxWidth ?? 1000000.0
    )

    private func ResolveWidths(verticalGutter float64) {
        widths = [columns.Length]float64
        if Props.FitColumnsToViewport {
            ResolveFittedWidths(verticalGutter)
            return
        }
        let flexible = [columns.Length]bool
        tableWidth = leading
        var maxWeight = 1.0
        for index in 0 ... columns.Length {
            let column = columns[index]
            var fixedWidth = column.Width
            if column.AutoWidth && fixedWidth == nil {
                if let measuredMap = autoWidths {
                    if measuredMap.TryGetValue(column.Id, out var measured) {
                        fixedWidth = measured
                    } else {
                        fixedWidth = column.MinWidth ?? 60.0
                    }
                } else {
                    fixedWidth = column.MinWidth ?? 60.0
                }
            }
            if let overrides = Props.ColumnWidths {
                if overrides.TryGetValue(column.Id, out var width) {
                    fixedWidth = width
                }
            }
            flexible[index] = fixedWidth == nil
            widths[index] = ClampWidth(index, fixedWidth ?? (column.MinWidth ?? 60.0))
            tableWidth += widths[index]
            maxWeight = Math.Max(maxWeight, column.Flex ?? 1.0)
        }
        var remaining = Math.Max(0.0, available - verticalGutter - tableWidth)
        for _ in 0 ... columns.Length {
            var weight = 0.0
            var space = remaining
            for index in 0 ... columns.Length {
                if flexible[index] {
                    weight += (columns[index].Flex ?? 1.0) / maxWeight
                    space += widths[index]
                }
            }
            if weight <= 0.0 {
                break
            }
            var violation = 0.0
            for index in 0 ... columns.Length {
                if flexible[index] {
                    let share = space * ((columns[index].Flex ?? 1.0) / maxWeight) / weight
                    violation += ClampWidth(index, share) - share
                }
            }
            for index in 0 ... columns.Length {
                if !flexible[index] {
                    continue
                }
                let share = space * ((columns[index].Flex ?? 1.0) / maxWeight) / weight
                let width = ClampWidth(index, share)
                if violation == 0.0 || (violation < 0.0 && width < share) || (violation > 0.0 && width > share) {
                    remaining -= width - widths[index]
                    widths[index] = width
                    flexible[index] = false
                }
            }
        }
        tableWidth = leading
        for width in widths {
            tableWidth += width
        }
        if !Double.IsFinite(tableWidth) || tableWidth > 1000000000.0 {
            throw ArgumentOutOfRangeException("Grid total width")
        }
    }

    private func ResolveFittedWidths(verticalGutter float64) {
        let flexible = [columns.Length]bool
        var total = 0.0
        for index in 0 ... columns.Length {
            let column = columns[index]
            var requested = column.Width
            if column.AutoWidth && requested == nil {
                if let measuredMap = autoWidths {
                    if measuredMap.TryGetValue(column.Id, out var measured) {
                        requested = measured
                    } else {
                        requested = column.MinWidth ?? 60.0
                    }
                } else {
                    requested = column.MinWidth ?? 60.0
                }
            }
            if let overrides = Props.ColumnWidths {
                if overrides.TryGetValue(column.Id, out var width) {
                    requested = width
                }
            }
            flexible[index] = column.Width == nil && !column.AutoWidth
            widths[index] = ClampWidth(index, requested ?? (column.MinWidth ?? 60.0))
            total += widths[index]
        }
        let target = Math.Max(0.0, available - verticalGutter - leading)
        var remaining = target - total
        if remaining > 0.0 {
            remaining = DistributeWidth(remaining, flexible, true, true)
            remaining = DistributeWidth(remaining, flexible, false, true)
        } else {
            remaining = DistributeWidth(remaining, flexible, true, false)
            remaining = DistributeWidth(remaining, flexible, false, false)
        }
        tableWidth = leading
        for width in widths {
            tableWidth += width
        }
        if !Double.IsFinite(tableWidth) || tableWidth > 1000000000.0 {
            throw ArgumentOutOfRangeException("Grid total width")
        }
    }

    private func DistributeWidth(delta float64, flexible[]bool, pickFlexible bool, grow bool) float64 {
        var remaining = delta
        for _ in 0 ... columns.Length {
            var weight = 0.0
            for index in 0 ... columns.Length {
                if flexible[index] != pickFlexible {
                    continue
                }
                let capacity = grow
                ? (columns[index].MaxWidth ?? 1000000.0) - widths[index]
                : widths[index] - (columns[index].MinWidth ?? 60.0)
                if capacity > 0.001 {
                    weight += grow ? (pickFlexible ? (columns[index].Flex ?? 1.0) : 1.0) : capacity
                }
            }
            if weight <= 0.0 || Math.Abs(remaining) <= 0.001 {
                break
            }
            var consumed = 0.0
            for index in 0 ... columns.Length {
                if flexible[index] != pickFlexible {
                    continue
                }
                let capacity = grow
                ? (columns[index].MaxWidth ?? 1000000.0) - widths[index]
                : widths[index] - (columns[index].MinWidth ?? 60.0)
                if capacity <= 0.001 {
                    continue
                }
                let share = grow ? (pickFlexible ? (columns[index].Flex ?? 1.0) : 1.0) : capacity
                let amount = Math.Min(capacity, Math.Abs(remaining) * share / weight)
                widths[index] += grow ? amount : -amount
                consumed += amount
            }
            remaining += grow ? -consumed : consumed
        }
        return remaining
    }

    private func BuildHeader(props DataGrid[TRow], filter bool) Blob {
        let rowHeight = filter ? effectiveFilterHeight : effectiveHeaderHeight
        let row = Container{
            Key: filter ? "filters" : "header",
            DefaultStyle: tokens.DataGridHeaderRowDefault,
            BasedOn: props.HeaderStyle,
            Width: tableWidth,
            Height: rowHeight,
            FlexShrink: 0.0,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            Accessibility: Accessibility{Role: AccessibilityRole.Row},
        }
        if leading > 0.0 {
            let leadingCell = Container{
                Key: "leading",
                Width: leading,
                Height: Length.Percent(100.0),
                FlexShrink: 0.0,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.ColumnHeader,
                    Name: "Row controls",
                    ColumnIndex: 0,
                },
            }
            if !filter && selectionColWidth > 0.0 {
                if rowHeaderWidth > 0.0 {
                    leadingCell.Add(Container{Width: rowHeaderWidth, FlexShrink: 0.0})
                }
                if selectionMode == SelectionMode.Multiple {
                    let canSelectAll = !props.Disabled &&
                        (!props.OnSelectAll.IsEmpty || (props.RowAt == nil && !props.OnSelectionChange.IsEmpty))
                    let isAll = props.AllSelected
                    let isMixed = !isAll && selected.Count > 0
                    let active = isAll || isMixed
                    let markBox = Container{
                        DefaultStyle: tokens.CheckboxIndicatorDefault(active, !canSelectAll),
                        HitTestSelf: false,
                    }
                    if active {
                        markBox.Add(
                            ControlGlyphs.Icon(
                                isAll ? ControlGlyphs.Check : ControlGlyphs.Minus,
                                tokens.Spacing * 3.5,
                                !canSelectAll ? tokens.DisabledText : tokens.OnAccent
                            )
                        )
                    }
                    let headerCheck = Button{
                        Width: selectionColWidth,
                        Height: Math.Min(selectionColWidth, rowHeight),
                        Padding: 0.0,
                        BorderWidth: 0.0,
                        BackgroundColor: Color.Transparent,
                        BoxShadows: []BoxShadow{},
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                        Focusable: false,
                        TabStop: false,
                        Disabled: !canSelectAll,
                        Cursor: canSelectAll ? Cursor.Pointer : Cursor.Default,
                        OnClick: canSelectAll ? Callback(() -> ToggleSelectAll()) : Callback.Empty,
                        Accessibility: Accessibility{Hidden: true},
                        markBox,
                    }
                    leadingCell.Add(
                        Container{
                            Key: "selection",
                            Width: selectionColWidth,
                            AlignItems: AlignItems.Center,
                            JustifyContent: JustifyContent.Center,
                            headerCheck,
                        }
                    )
                }
            }
            row.Add(leadingCell)
        }
        for index in 0 ... columns.Length {
            let column = columns[index]
            let id = column.Id
            let label = column.Header ?? id
            let direction = filter ? SortDirection.None : SortDirectionOf(id)
            var content Blob = if filter {
                column.Filter ?? Container{}
            } else if let customHeader = column.HeaderContent {
                customHeader
            } else {
                Text{
                    Content: label,
                    Color: tokens.MutedText,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                    FontSize: tokens.CaptionFontSize,
                    FontWeight: tokens.LabelFontWeight,
                }
            }
            if !filter && column.HeaderContent == nil && direction != SortDirection.None {
                content = Row{
                    AlignItems: AlignItems.Center,
                    Gap: tokens.Spacing,
                    content,
                    ControlGlyphs.Icon(
                        direction == SortDirection.Ascending ? ControlGlyphs.ArrowUp : ControlGlyphs.ArrowDown,
                        14.0,
                        tokens.MutedText
                    ),
                }
            }
            if !filter && column.AutoWidth && column.Width == nil {
                content = MeasureWidth(id, content, column.AutoWidthSample)
            }
            let slot = Container{
                Key: "column:" + id,
                Width: widths[index],
                Height: Length.Percent(100.0),
                FlexShrink: 0.0,
                MinWidth: 0.0,
                Position: PositionType.Relative,
                Overflow: Overflow.Hidden,
                OnKeyDown: stopGridKeys,
                BorderColor: tokens.Focus,
            }
            if !filter && reorderColumn != nil && reorderTarget == index {
                let sourceIdx = ColumnIndex(reorderColumn)
                slot.BorderWidth = sourceIdx < index
                ? Edges(0.0, tokens.FocusRingWidth, 0.0, 0.0)
                : Edges(0.0, 0.0, 0.0, tokens.FocusRingWidth)
            }
            if filter {
                slot.Padding = Edges(0.0, tokens.Spacing)
                slot.AlignItems = AlignItems.Center
                slot.JustifyContent = JustifyContent.Center
                slot.Accessibility = Accessibility{
                    Role: AccessibilityRole.GridCell,
                    Name: "Filter " + label,
                    ColumnIndex: index + (leading > 0.0 ? 1 : 0),
                }
                slot.Add(Container{Key: "content", Width: Length.Percent(100.0), FlexGrow: 1.0, MinWidth: 0.0, content})
            } else {
                let canSort = column.Sortable && !props.OnSortChange.IsEmpty && !props.Disabled
                let canReorder = !props.OnColumnOrderChange.IsEmpty && !props.Disabled
                let justify = column.Alignment == TextAlign.Right
                ? JustifyContent.End
                : column.Alignment == TextAlign.Center ? JustifyContent.Center : JustifyContent.Start
                let align = column.Alignment == TextAlign.Right
                ? AlignItems.End
                : column.Alignment == TextAlign.Center ? AlignItems.Center : AlignItems.Start
                let sortButton = Button{
                    Key: "content",
                    DefaultStyle: tokens.DataGridHeaderCellDefault,
                    BasedOn: tokens.DataGridHeaderCellLayout(props.Density),
                    Width: Length.Percent(100.0),
                    Height: Length.Percent(100.0),
                    FlexGrow: 1.0,
                    MinWidth: 0.0,
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    JustifyContent: justify,
                    TextAlign: column.Alignment,
                    BorderWidth: 0.0,
                    BorderRadius: 0.0,
                    BoxShadows: []BoxShadow{},
                    BackgroundColor: Color.Transparent,
                    FocusStyle: Style{BasedOn: tokens.FocusStyle, OutlineOffset: -tokens.FocusRingWidth},
                    Cursor: canSort ? Cursor.Pointer : Cursor.Default,
                    Focusable: canSort || canReorder,
                    TabStop: false,
                    OnClick: canSort ? Callback(() -> Sort(id, clickModifiers)) : Callback.Empty,
                    OnPointerDown: Callback[PointerEvent](
                        (e PointerEvent) -> {
                            clickModifiers = e.Modifiers
                            reorderPosition = e.WindowPosition.X
                        }
                    ),
                    OnKeyDown: (e KeyEvent) -> {
                        clickModifiers = e.Modifiers
                        if e.Modifiers.HasAlt && (e.Key == Key.Left || e.Key == Key.Right) {
                            MoveColumn(id, e.Key == Key.Left ? -1 : 1)
                            e.PreventDefault()
                            e.StopPropagation()
                            return true
                        }
                        return false
                    },
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.ColumnHeader,
                        Name: label,
                        ColumnIndex: index + (leading > 0.0 ? 1 : 0),
                        Description: direction == SortDirection.None ? "" : direction.ToString(),
                    },
                    Container{AlignItems: align, MinWidth: 0.0, content},
                }
                if canReorder {
                    sortButton.OnPointerDrag = (e PointerDragEvent) -> DragReorder(id, e)
                    sortButton.PointerDragThreshold = 8.0
                    sortButton.PointerDragAxis = LayoutAxis.Horizontal
                }
                slot.Add(sortButton)
                if (column.Resizable ?? true) && CanResize(index) {
                    let resizeEnabled = !props.Disabled
                    let onResizeDrag((PointerDragEvent) -> void)? = if resizeEnabled {
                        (e PointerDragEvent) -> DragResize(id, e)
                    } else {
                        nil
                    }
                    let onResizeKey Func[KeyEvent, bool]? = if resizeEnabled {
                        (e KeyEvent) -> ResizeKey(id, e)
                    } else {
                        nil
                    }
                    let onResizeAction((AccessibilityActionRequest) -> bool)? = if resizeEnabled {
                        (request AccessibilityActionRequest) -> ResizeAction(id, request)
                    } else {
                        nil
                    }
                    let handle = Container{
                        Key: "resize",
                        Handle: HandleFor(resizeHandles, id),
                        DefaultStyle: tokens.DataGridResizeHandleDefault,
                        Position: PositionType.Absolute,
                        Right: 0.0,
                        Top: 0.0,
                        Bottom: 0.0,
                        Width: 7.0,
                        BackgroundColor: Color.Transparent,
                        BorderWidth: Edges(0.0, 1.0, 0.0, 0.0),
                        BorderColor: resizeId == id ? tokens.Focus : Color.Transparent,
                        HoverStyle: Style{BorderColor: tokens.Focus},
                        FocusStyle: Style{BasedOn: tokens.FocusStyle, OutlineOffset: -tokens.FocusRingWidth},
                        Cursor: resizeEnabled ? Cursor.ResizeHorizontal : Cursor.Default,
                        Focusable: resizeEnabled,
                        TabStop: false,
                        OnPointerDrag: onResizeDrag,
                        OnKeyDown: onResizeKey,
                        Accessibility: Accessibility{
                            Role: AccessibilityRole.Slider,
                            Name: "Resize " + label,
                            Orientation: AccessibilityOrientation.Horizontal,
                            ReadOnly: !resizeEnabled,
                            Range: AccessibilityValue{
                                Minimum: ResizeMinimum(index),
                                Maximum: ResizeMaximum(index),
                                Now: widths[index],
                            },
                            Actions: resizeEnabled
                            ? []AccessibilityAction{
                                AccessibilityAction.SetValue,
                                AccessibilityAction.Increment,
                                AccessibilityAction.Decrement,
                            }
                            : []AccessibilityAction{},
                            OnAction: onResizeAction,
                        },
                    }
                    slot.Add(handle)
                }
            }
            if index < pinnedCount {
                slot.Transform = Transform.Translation(Length.Px(horizontalOffset), Length.Px(0.0))
                slot.ZIndex = 1
                slot.BackgroundColor = tokens.Sunken
            }
            row.Add(slot)
        }
        return row
    }

    private func SortDirectionOf(id string) SortDirection {
        if let sorts = Props.Sorts {
            for sort in sorts {
                if sort.ColumnId == id {
                    return sort.Direction
                }
            }
        }
        return SortDirection.None
    }

    private func Sort(id string, modifiers KeyModifiers) {
        let index = ColumnIndex(id)
        if index < 0 || Props.Disabled || !columns[index].Sortable || Props.OnSortChange.IsEmpty {
            return
        }
        if modifiers.HasPrimary && modifiers.HasShift {
            return
        }
        let current = SortDirectionOf(id)
        let clear = modifiers.HasPrimary && !modifiers.HasShift
        let next = clear
        ? SortDirection.None
        : (current == SortDirection.Ascending ? SortDirection.Descending : SortDirection.Ascending)
        let result = List[DataGridSortColumn]()
        var found = false
        if Props.MultiSort && modifiers.HasShift {
            if let existing = Props.Sorts {
                for sort in existing {
                    if sort.ColumnId == id {
                        found = true
                        if next != SortDirection.None {
                            result.Add(DataGridSortColumn(id, next))
                        }
                    } else {
                        result.Add(sort)
                    }
                }
            }
        }
        if !found && next != SortDirection.None {
            result.Add(DataGridSortColumn(id, next))
        }
        Props.OnSortChange.Invoke(result.ToArray())
    }

    private func MoveColumn(id string, delta int32) {
        let index = ColumnIndex(id)
        let target = index + delta
        if Props.Disabled || Props.OnColumnOrderChange.IsEmpty
        || index < 0 || target < 0 || target >= columns.Length
        || (index < pinnedCount) != (target < pinnedCount) {
            return
        }
        let order = [columns.Length]string
        for i in 0 ... columns.Length {
            order[i] = columns[i].Id
        }
        order[index] = columns[target].Id
        order[target] = id
        Props.OnColumnOrderChange.Invoke(order)
    }

    private func Reorder(id string, e PointerDragEvent) {
        StopReorder()
        if Props.Disabled || Props.OnColumnOrderChange.IsEmpty {
            return
        }
        let index = ColumnIndex(id)
        if index < 0 {
            return
        }
        let target = ReorderTarget(index, e.WindowPosition.X)
        if target == index {
            if e.IsOverTarget {
                Sort(id, clickModifiers)
            }
            return
        }
        let order = List[string](columns.Length)
        for column in columns {
            if column.Id != id {
                order.Add(column.Id)
            }
        }
        order.Insert(target, id)
        Props.OnColumnOrderChange.Invoke(order.ToArray())
    }

    private func ReorderTarget(index int32, position float64) int32 {
        let start = index < pinnedCount ? 0 : pinnedCount
        let end = index < pinnedCount ? pinnedCount : columns.Length
        var target = start
        var x = rootHandle.ContentBox.X + leading
        for i in 0 ... end {
            let left = x - (i < pinnedCount ? 0.0 : horizontalOffset)
            if i >= start && position >= left + widths[i] / 2.0 {
                target = i
            }
            x += widths[i]
        }
        return Math.Clamp(target, start, Math.Max(start, end - 1))
    }

    private func DragReorder(id string, e PointerDragEvent) {
        if e.Phase == GesturePhase.Canceled {
            StopReorder()
            Rebuild()
            return
        }
        if e.Phase == GesturePhase.Completed {
            Reorder(id, e)
            Rebuild()
            return
        }
        if Props.Disabled || Props.OnColumnOrderChange.IsEmpty {
            return
        }
        let index = ColumnIndex(id)
        if index < 0 {
            return
        }
        reorderColumn = id
        reorderTarget = ReorderTarget(index, e.WindowPosition.X)
        reorderPosition = e.WindowPosition.X
        if index >= pinnedCount {
            ScrollReorder()
        }
        Rebuild()
    }

    private func StopReorder() {
        reorderScroll?.Dispose()
        reorderScroll = nil
        reorderColumn = nil
        reorderTarget = -1
    }

    private func ScrollReorder() {
        if reorderColumn == nil || Props.Disabled || !viewport.IsMounted
        || Props.OnColumnOrderChange.IsEmpty || ColumnIndex(reorderColumn) < pinnedCount {
            StopReorder()
            return
        }
        let view = viewport.ContentBox
        let offset = viewport.ScrollOffset
        var left = view.X + leading
        for index in 0 ... pinnedCount {
            left += widths[index]
        }
        let step = tokens.ControlHeight
        let delta = reorderPosition < left + step
        ? -step
        : (reorderPosition > view.X + view.Width - step ? step : 0.0)
        let next = Math.Clamp(offset.X + delta, 0.0, viewport.ScrollRange.X)
        if next == offset.X {
            reorderScroll?.Dispose()
            reorderScroll = nil
            return
        }
        reorderScroll ??= Every(16.0, () -> ScrollReorder())
        let _ = viewport.JumpTo(next, offset.Y)
        reorderTarget = ReorderTarget(ColumnIndex(reorderColumn), reorderPosition)
        Rebuild()
    }

    private func MeasureWidth(id string, content Blob, sample Blob? = nil) Blob {
        let handle = ElementHandle()
        handle.MetricsChanged += (metrics ElementMetrics) -> {
            if disposed || !metrics.IsMounted {
                return
            }
            let index = ColumnIndex(id)
            if index < 0 || !columns[index].AutoWidth {
                return
            }
            let width = ClampWidth(index, metrics.BorderBox.Width + tokens.ControlPaddingFor(Props.Density) * 2.0)
            autoWidths ??= Dictionary[string, float64](StringComparer.Ordinal)
            let values = autoWidths!!
            let previous = values.TryGetValue(id, out var known) ? known : (columns[index].MinWidth ?? 60.0)
            if width > previous + 0.1 || (sample != nil && width < previous - 0.1) {
                values[id] = width
                Rebuild()
            }
        }
        autoWidthLayout ??= DataGridAutoWidthLayout()
        let wrapper = Container{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            FlexGrow: 1.0,
            Layout: autoWidthLayout,
            Container{Width: Length.Percent(100.0), MinWidth: 0.0, JustifyContent: JustifyContent.Center, content},
            Container{Handle: handle},
        }
        if let measureSample = sample {
            wrapper.Add(Container{Overflow: Overflow.Hidden, Accessibility: Accessibility{Hidden: true}, measureSample})
        }
        return wrapper
    }
}

internal class DataGridAutoWidthLayout : LayoutAlgorithm {
    public func Measure(context LayoutContext, available LayoutSize) LayoutSize -> context.MeasureChild(0, available)

    public func Arrange(context LayoutContext, finalSize LayoutSize) {
        let natural = context.MeasureChild(
            context.ChildCount == 3 ? 2 : 0,
            LayoutSize(Double.PositiveInfinity, Double.PositiveInfinity)
        )
        let _ = context.MeasureChild(0, finalSize)
        context.ArrangeChild(0, ElementRect(0.0, 0.0, finalSize.Width, finalSize.Height))
        context.ArrangeChild(1, ElementRect(0.0, 0.0, natural.Width, 0.0))
        if context.ChildCount == 3 {
            context.ArrangeChild(2, ElementRect(0.0, 0.0, natural.Width, 0.0))
        }
    }
}
