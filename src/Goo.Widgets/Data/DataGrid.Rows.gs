package Goo.Widgets

import Goo
import System
import System.Collections.Generic

internal partial class DataGridCell[TRow] {
    private func Prune(handles Dictionary[string, ElementHandle], ids HashSet[string]) {
        let removed = List[string]()
        for id in handles.Keys {
            if !ids.Contains(id) {
                removed.Add(id)
            }
        }
        for id in removed {
            let _ = handles.Remove(id)
        }
    }

    private func PruneRows() {
        PruneRowHandles(rowHandles)
        PruneRowHandles(rowFocusHandles)
    }

    private func PruneRowHandles(handles Dictionary[string, ElementHandle]) {
        let removed = List[string]()
        for id in handles.Keys {
            if (id != activeId && !handles[id].IsMounted) || RawIndex(id) < 0 {
                removed.Add(id)
            }
        }
        for id in removed {
            let _ = rowHandles.Remove(id)
            let _ = rowFocusHandles.Remove(id)
            let _ = cellHandles.Remove(id)
        }
    }

    private func HandleFor(handles Dictionary[string, ElementHandle], id string) ElementHandle {
        if (Object.ReferenceEquals(handles, rowHandles) || Object.ReferenceEquals(handles, rowFocusHandles))
        && handles.Count >= 4096 {
            PruneRows()
            if Props.RowAt != nil {
                let retained = Dictionary[string, int32](rowHandles.Count, StringComparer.Ordinal)
                for key in rowHandles.Keys {
                    if indices.TryGetValue(key, out var index) {
                        retained.Add(key, index)
                    }
                }
                indices = retained
            }
        }
        if !handles.TryGetValue(id, out var existing) {
            existing = ElementHandle()
            handles.Add(id, existing)
        }
        return existing
    }

    private prop EffectiveRowCount int32 {
        get -> Props.RowAt == nil ? rows.Count : Props.RowCount
    }

    private func RowKeyOf(row TRow) string {
        guard let keyFn = Props.RowKey else {
            throw ArgumentNullException("RowKey")
        }
        let id = keyFn(row)
        if String.IsNullOrEmpty(id) {
            throw ArgumentException("Grid row IDs must be nonempty and unique")
        }
        return id
    }

    private func RowLabelOf(row TRow, id string) string -> Props.RowLabel?.Invoke(row) ?? id

    private func RowIsDisabled(row TRow) bool -> Props.RowDisabled?.Invoke(row) ?? false

    private func RowIsGroup(row TRow) bool -> Props.RowIsGroup?.Invoke(row) ?? false

    private func RowAt(index int32) TRow {
        let row = if let at = Props.RowAt {
            at(index)
        } else {
            rows[index]
        }
        let id = RowKeyOf(row)
        if indices.TryGetValue(id, out var previous) && previous != index {
            throw ArgumentException("Grid row IDs must be nonempty and unique")
        }
        indices[id] = index
        return row
    }

    private func RawIndex(id string) int32 {
        if indices.TryGetValue(id, out var cached) {
            return cached
        }
        return Props.RowIndex?.Invoke(id) ?? -1
    }

    private func Index(id string?) int32 {
        guard let key = id else {
            return -1
        }
        let index = RawIndex(key)
        if index < 0 || index >= EffectiveRowCount {
            return -1
        }
        let row = RowAt(index)
        return RowIsDisabled(row) || RowIsGroup(row) ? -1 : index
    }

    private func NavigationIndex(id string?) int32 {
        guard let key = id else {
            return -1
        }
        let index = RawIndex(key)
        if index < 0 || index >= EffectiveRowCount {
            return -1
        }
        let row = RowAt(index)
        if RowIsDisabled(row) {
            return -1
        }
        if RowIsGroup(row) && Props.OnExpandedGroupIdsChange.IsEmpty {
            return -1
        }
        return index
    }

    private func FirstRow(last bool) string? {
        let count = EffectiveRowCount
        for step in 0 ... count {
            let row = RowAt(last ? count - step - 1 : step)
            if !RowIsDisabled(row) && (!RowIsGroup(row) || !Props.OnExpandedGroupIdsChange.IsEmpty) {
                return RowKeyOf(row)
            }
        }
        return nil
    }

    private func BuildCell(
        props DataGrid[TRow],
        row TRow,
        id string,
        rowDisabled bool,
        index int32,
        isSelected bool,
        isActive bool,
        height float64
    ) Container {
        let column = columns[index]
        let text = CellValue(row, column)
        var activeSession DataGridEditSession? = nil
        if let session = editSession {
            if session.Cell.RowId == id && session.Cell.ColumnId == column.Id {
                activeSession = session
            }
        }
        let inlineEditing = activeSession != nil && activeSession.Presentation == DataGridEditPresentation.Inline
        var content Blob
        if inlineEditing {
            content = BuildEditor(activeSession!!, row, column, height)
        } else {
            content = if let customCell = column.Cell {
                customCell(row)
            } else {
                Text{
                    Content: text,
                    Color: rowDisabled ? tokens.DisabledText : tokens.Text,
                    TextWrap: props.AutoRowHeight ? TextWrap.Wrap : TextWrap.NoWrap,
                    TextTrimming: props.AutoRowHeight ? TextTrimming.None : TextTrimming.Ellipsis,
                    FontSize: tokens.FontSize,
                    LineHeight: tokens.LineHeight,
                }
            }
            if column.AutoWidth && column.Width == nil && column.AutoWidthSample == nil {
                content = MeasureWidth(column.Id, content)
            }
        }
        let align = column.Alignment == TextAlign.Right
        ? AlignItems.End
        : column.Alignment == TextAlign.Center ? AlignItems.Center : AlignItems.Start
        let slot = Container{
            Key: "column:" + column.Id,
            Handle: activeSession?.Anchor ?? CellHandle(id, column.Id),
            DefaultStyle: tokens.DataGridCellDefault,
            BasedOn: tokens.DataGridCellLayout(props.Density),
            Width: widths[index],
            FlexShrink: 0.0,
            MinWidth: 0.0,
            FlexDirection: FlexDirection.Column,
            AlignItems: inlineEditing ? AlignItems.Stretch : align,
            JustifyContent: JustifyContent.Center,
            TextAlign: column.Alignment,
            Overflow: Overflow.Hidden,
            OnPointerDown: Callback[PointerEvent](
                (e PointerEvent) -> {
                    if e.Button == PointerButton.Primary && !e.IsFromInteractiveChild {
                        clickedColumn = index
                        clickedWasActiveCell = activeId == id && activeColumn == index
                        SetActiveColumn(index, false)
                    }
                }
            ),
            OnKeyDown: stopGridKeys,
            Accessibility: Accessibility{
                Role: AccessibilityRole.GridCell,
                Name: column.Header ?? column.Id,
                Value: text,
                RowIndex: RawIndex(id),
                ColumnIndex: index + (leading > 0.0 ? 1 : 0),
                ReadOnly: !CanEditCell(row, column, false),
            },
            content,
        }
        if let cs = props.CellStyle {
            slot.BasedOn = cs
        }
        if inlineEditing {
            slot.Padding = Edges(0.0)
        }
        let showHover = props.ShowRowHover ?? true
        if index < pinnedCount {
            slot.Transform = Transform.Translation(Length.Px(horizontalOffset), Length.Px(0.0))
            slot.ZIndex = 1
            slot.BackgroundColor = rowDisabled
            ? tokens.Panel
            : isSelected
            ? tokens.Active
            : pressedId == id
            ? tokens.Pressed
            : ((showHover && hoveredId == id) || isActive ? tokens.RowHover : tokens.Panel)
        }
        return slot
    }

    private func BuildRow(props DataGrid[TRow], row TRow) Blob {
        let id = RowKeyOf(row)
        let label = RowLabelOf(row, id)
        let rowIndex = RawIndex(id)
        let isGroup = RowIsGroup(row)
        let rowDisabled = props.Disabled || RowIsDisabled(row)
        let isSelected = !rowDisabled && !isGroup && selectionMode != SelectionMode.None && IsSelected(id)
        let isActive = activeId == id
        let isExpanded = !isGroup && expanded.Contains(id) && props.RowDetail != nil
        let isGroupExpanded = isGroup && groupExpanded.Contains(id)
        let fullWidth = props.FullWidthRow?.Invoke(row)

        var isInlineEditingRow = false
        var height = effectiveRowHeight
        if let session = editSession {
            if session.Cell.RowId == id && session.Presentation == DataGridEditPresentation.Inline {
                isInlineEditingRow = true
                height = session.RowHeight
            }
        }
        if !isInlineEditingRow {
            if let heightFor = props.RowHeightFor {
                height = float64(VirtualHelpers.PositiveExtent(heightFor(row), "RowHeightFor"))
            }
        }

        let cells = Container{
            Key: "cells",
            Handle: HandleFor(rowFocusHandles, id),
            Width: Length.Percent(100.0),
            Height: height,
            FlexShrink: 0.0,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            FocusStyle: tokens.FocusStyle,
        }
        if props.AutoRowHeight && !isInlineEditingRow {
            cells.Height = Length.Auto
            cells.MinHeight = height
            cells.AlignItems = AlignItems.Stretch
            if let maximum = props.MaxRowHeight {
                cells.MaxHeight = maximum
            }
        }

        if let content = fullWidth {
            cells.OnKeyDown = stopGridKeys
            if isGroup && !props.OnExpandedGroupIdsChange.IsEmpty {
                let groupExpandWidth = tokens.ControlHeightFor(props.Density)
                let toggleGroupBtn = Button{
                    Width: groupExpandWidth,
                    Height: height,
                    FlexShrink: 0.0,
                    Padding: 0.0,
                    BorderWidth: 0.0,
                    BackgroundColor: Color.Transparent,
                    BoxShadows: []BoxShadow{},
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    Focusable: false,
                    TabStop: false,
                    Disabled: rowDisabled,
                    Cursor: rowDisabled ? Cursor.Default : Cursor.Pointer,
                    OnClick: rowDisabled ? Callback.Empty : Callback(() -> ToggleGroup(id, !isGroupExpanded)),
                    Accessibility: Accessibility{Hidden: true},
                    ControlGlyphs.Icon(
                        isGroupExpanded ? ControlGlyphs.ChevronDown : ControlGlyphs.ChevronRight,
                        16.0,
                        rowDisabled ? tokens.DisabledText : tokens.Text
                    ),
                }
                cells.Add(toggleGroupBtn)
                cells.Add(Container{FlexGrow: 1.0, FlexBasis: 0.0, MinWidth: 0.0, content})
            } else {
                cells.Add(Container{FlexGrow: 1.0, FlexBasis: 0.0, MinWidth: 0.0, content})
            }
        } else {
            if leading > 0.0 {
                let controls = Container{
                    Key: "leading",
                    Width: leading,
                    Height: Length.Percent(100.0),
                    FlexShrink: 0.0,
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.GridCell,
                        Name: "Row controls",
                        RowIndex: rowIndex,
                        ColumnIndex: 0,
                    },
                }
                if let rowHeaderFn = props.RowHeader {
                    controls.Add(
                        Container{
                            Key: "row-header",
                            Width: rowHeaderWidth,
                            Height: Length.Percent(100.0),
                            FlexShrink: 0.0,
                            AlignItems: AlignItems.Center,
                            JustifyContent: JustifyContent.Center,
                            Accessibility: Accessibility{
                                Role: AccessibilityRole.RowHeader,
                                Name: label,
                                RowIndex: rowIndex,
                                ColumnIndex: 0,
                            },
                            rowHeaderFn(row),
                        }
                    )
                }
                if selectionColWidth > 0.0 {
                    let checkDisabled = rowDisabled || isGroup || !hasSelectionHandler
                    let markBox = Container{
                        DefaultStyle: tokens.CheckboxIndicatorDefault(isSelected, checkDisabled),
                        HitTestSelf: false,
                    }
                    if isSelected {
                        markBox.Add(
                            ControlGlyphs.Icon(
                                ControlGlyphs.Check,
                                tokens.Spacing * 3.5,
                                checkDisabled ? tokens.DisabledText : tokens.OnAccent
                            )
                        )
                    }
                    let check = Button{
                        Width: selectionColWidth,
                        Height: Math.Min(selectionColWidth, height),
                        Padding: 0.0,
                        BorderWidth: 0.0,
                        BackgroundColor: Color.Transparent,
                        BoxShadows: []BoxShadow{},
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                        Focusable: false,
                        TabStop: false,
                        Disabled: checkDisabled,
                        Cursor: checkDisabled ? Cursor.Default : Cursor.Pointer,
                        OnPointerDown: Callback[PointerEvent](
                            (e PointerEvent) -> {
                                clickModifiers = e.Modifiers
                            }
                        ),
                        OnClick: checkDisabled
                        ? Callback.Empty
                        : Callback(() -> SelectRow(id, true, clickModifiers.HasShift, false)),
                        Accessibility: Accessibility{Hidden: true},
                        markBox,
                    }
                    controls.Add(
                        Container{
                            Key: "selection",
                            Width: selectionColWidth,
                            FlexShrink: 0.0,
                            AlignItems: AlignItems.Center,
                            JustifyContent: JustifyContent.Center,
                            check,
                        }
                    )
                }
                if expandColWidth > 0.0 {
                    let slot = Container{
                        Key: "expansion",
                        Width: expandColWidth,
                        FlexShrink: 0.0,
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                    }
                    if !isGroup {
                        let expandDisabled = rowDisabled || props.OnExpandedIdsChange.IsEmpty
                        let expandButton = Button{
                            Width: expandColWidth,
                            Height: Math.Min(expandColWidth, height),
                            Padding: 0.0,
                            BorderWidth: 0.0,
                            BackgroundColor: Color.Transparent,
                            BoxShadows: []BoxShadow{},
                            AlignItems: AlignItems.Center,
                            JustifyContent: JustifyContent.Center,
                            Focusable: false,
                            TabStop: false,
                            Disabled: expandDisabled,
                            Cursor: expandDisabled ? Cursor.Default : Cursor.Pointer,
                            OnClick: expandDisabled ? Callback.Empty : Callback(
                                () -> ToggleDetail(id, !isExpanded, false)
                            ),
                            Accessibility: Accessibility{Hidden: true},
                            ControlGlyphs.Icon(
                                isExpanded ? ControlGlyphs.ChevronDown : ControlGlyphs.ChevronRight,
                                16.0,
                                rowDisabled ? tokens.DisabledText : tokens.Text
                            ),
                        }
                        slot.Add(expandButton)
                    }
                    controls.Add(slot)
                }
                cells.Add(controls)
            }
            let unpinnedStart = Math.Max(firstColumn, pinnedCount)
            for step in 0 ... pinnedCount + endColumn - unpinnedStart {
                let index = step < pinnedCount ? step : unpinnedStart + step - pinnedCount
                if step == pinnedCount && beforeColumns > 0.0 {
                    cells.Add(Container{Key: "before-columns", Width: beforeColumns, FlexShrink: 0.0})
                }
                cells.Add(BuildCell(props, row, id, rowDisabled, index, isSelected, isActive, height))
            }
            if let session = editSession {
                let editedColumn = ColumnIndex(session.Cell.ColumnId)
                if session.Cell.RowId == id && editedColumn >= pinnedCount
                && (editedColumn < unpinnedStart || editedColumn >= endColumn) {
                    var left = leading
                    for index in 0 ... editedColumn {
                        left += widths[index]
                    }
                    let retained = BuildCell(props, row, id, rowDisabled, editedColumn, isSelected, isActive, height)
                    retained.Position = PositionType.Absolute
                    retained.Left = left
                    cells.Add(retained)
                }
            }
            if afterColumns > 0.0 {
                cells.Add(Container{Key: "after-columns", Width: afterColumns, FlexShrink: 0.0})
            }
        }

        let showHover = props.ShowRowHover ?? true
        let root = Container{
            Key: id,
            Handle: HandleFor(rowHandles, id),
            DefaultStyle: tokens.DataGridRowDefault(isSelected, isActive, showHover),
            Class: isSelected ? "row selected" : "row",
            BasedOn: props.RowStyle,
            Width: tableWidth,
            MinHeight: height,
            FlexDirection: FlexDirection.Column,
            FlexShrink: 0.0,
            Focusable: false,
            TabStop: false,
            Disabled: rowDisabled,
        }
        if pinnedCount > 0 && showHover {
            root.OnPointerEnter = (_ PointerEvent) -> {
                if hoveredId != id {
                    hoveredId = id
                    Rebuild()
                }
            }
            root.OnPointerLeave = (_ PointerEvent) -> {
                if hoveredId == id || pressedId == id {
                    hoveredId = nil
                    pressedId = nil
                    Rebuild()
                }
            }
        }
        root.Add(cells)

        if isExpanded {
            if let detailFn = props.RowDetail {
                if let detail = detailFn(row) {
                    let detailPadding = tokens.ControlPadding
                    root.Add(
                        Container{
                            Key: "detail",
                            Width: tableWidth,
                            Padding: Edges(detailPadding, detailPadding, detailPadding, leading + detailPadding),
                            BackgroundColor: tokens.Sunken,
                            OnKeyDown: stopGridKeys,
                            Accessibility: Accessibility{
                                Role: AccessibilityRole.GridCell,
                                Name: "Details for " + label,
                                RowIndex: rowIndex,
                                ColumnIndex: 0,
                            },
                            detail,
                        }
                    )
                }
            }
        }

        root.OnPointerDown = Callback[PointerEvent](
            (e PointerEvent) -> {
                clickModifiers = e.Modifiers
                clickFromInteractiveChild = e.IsFromInteractiveChild
                clickCount = e.Button == PointerButton.Primary ? e.ClickCount : 0
                if (e.Button == PointerButton.Primary || e.Button == PointerButton.Secondary)
                && (!isGroup || !Props.OnExpandedGroupIdsChange.IsEmpty) {
                    pointerFocus = true
                    if activeId != id {
                        activeId = id
                        NotifyActiveCell()
                    }
                    if e.Button == PointerButton.Secondary && !isGroup && !IsSelected(id) {
                        SelectRow(id, false, false, false)
                    }
                }
                if pinnedCount > 0 && e.Button == PointerButton.Primary {
                    pressedId = id
                }
            }
        )
        if pinnedCount > 0 {
            root.OnPointerUp = Callback[PointerEvent](
                (_ PointerEvent) -> {
                    pressedId = nil
                }
            )
            root.OnPointerCancel = Callback[PointerEvent](
                (_ PointerEvent) -> {
                    pressedId = nil
                }
            )
        }
        root.OnClick = Callback(
            () -> {
                if clickFromInteractiveChild || rowDisabled {
                    return
                }
                if isGroup {
                    if clickCount == 2 {
                        ToggleGroup(id, !groupExpanded.Contains(id))
                    }
                    return
                }
                SelectRow(id, clickModifiers.HasPrimary, clickModifiers.HasShift, false)
                Props.OnRowClick.Invoke(id)
                let trigger = Props.EditTrigger
                let editCol = clickedColumn >= 0 ? clickedColumn : activeColumn
                if trigger == DataGridEditTrigger.SingleClick
                && clickCount == 1
                && clickedColumn >= 0
                && !clickModifiers.HasPrimary
                && !clickModifiers.HasShift {
                    let _ = BeginEdit(id, editCol)
                } else if trigger == DataGridEditTrigger.SelectedClick
                &&
                    (
                    (
                        clickCount == 1
                        && clickedWasActiveCell
                        && clickedColumn >= 0
                        && !clickModifiers.HasPrimary
                        && !clickModifiers.HasShift
                    )
                    || clickCount == 2
                ) {
                    if !BeginEdit(id, editCol) && clickCount == 2 {
                        InvokeRow(id)
                    }
                } else if trigger == DataGridEditTrigger.DoubleClick && clickCount == 2 {
                    if !BeginEdit(id, editCol) {
                        InvokeRow(id)
                    }
                } else if trigger == DataGridEditTrigger.KeyPress && clickCount == 2 {
                    InvokeRow(id)
                }
                clickedColumn = -1
                clickedWasActiveCell = false
            }
        )

        let actions = List[AccessibilityAction]()
        if !rowDisabled && !isGroup {
            actions.Add(AccessibilityAction.Focus)
            actions.Add(AccessibilityAction.Activate)
            if selectionMode != SelectionMode.None && hasSelectionHandler {
                actions.Add(AccessibilityAction.Select)
                actions.Add(AccessibilityAction.Deselect)
            }
            if props.RowDetail != nil && !props.OnExpandedIdsChange.IsEmpty {
                actions.Add(isExpanded ? AccessibilityAction.Collapse : AccessibilityAction.Expand)
            }
        }
        if isGroup && !rowDisabled && !props.OnExpandedGroupIdsChange.IsEmpty {
            actions.Add(AccessibilityAction.Focus)
            actions.Add(isGroupExpanded ? AccessibilityAction.Collapse : AccessibilityAction.Expand)
        }

        let hasActions = actions.Count > 0
        let accessibilitySelected bool? = if selectionMode == SelectionMode.None || isGroup {
            nil
        } else {
            isSelected
        }
        let accessibilityExpanded bool? = if isGroup && !props.OnExpandedGroupIdsChange.IsEmpty {
            isGroupExpanded
        } else if props.RowDetail != nil {
            isExpanded
        } else {
            nil
        }
        let onRowAction((AccessibilityActionRequest) -> bool)? = if hasActions {
            (request AccessibilityActionRequest) -> RowAction(id, request)
        } else {
            nil
        }
        root.Accessibility = Accessibility{
            Role: AccessibilityRole.Row,
            Name: label,
            RowIndex: rowIndex,
            ColumnCount: columns.Length + (leading > 0.0 ? 1 : 0),
            Selected: accessibilitySelected,
            Expanded: accessibilityExpanded,
            Actions: hasActions ? actions.ToArray() : []AccessibilityAction{},
            OnAction: onRowAction,
        }
        return root
    }

    private func ActivateRow(id string, reveal bool = true) {
        if NavigationIndex(id) < 0 || Props.Disabled {
            return
        }
        let changed = activeId != id
        activeId = id
        let _ = rootHandle.Focus()
        let target ElementHandle? = editSession == nil ? HandleFor(rowFocusHandles, id) : nil
        let _ = rootHandle.SetFocusTarget(target)
        if reveal {
            Reveal()
        }
        if changed {
            NotifyActiveCell()
        }
    }

    private func Reveal() {
        RevealColumn()
        guard let currentId = activeId else {
            return
        }
        if NavigationIndex(currentId) < 0 {
            return
        }
        let handle = HandleFor(rowHandles, currentId)
        if handle.IsMounted {
            let row = handle.BorderBox
            let view = viewport.ContentBox
            let offset = viewport.ScrollOffset
            if row.Y < view.Y {
                let _ = viewport.JumpTo(offset.X, Math.Max(0.0, offset.Y + row.Y - view.Y))
            } else if row.Y + row.Height > view.Y + view.Height {
                let _ = viewport.JumpTo(offset.X, offset.Y + row.Y + row.Height - view.Y - view.Height)
            }
        } else if let row = virtualRows?.Current?.BoundsOf(currentId) {
            let view = viewport.ContentBox
            let offset = viewport.ScrollOffset
            if row.Y < offset.Y {
                let _ = viewport.JumpTo(offset.X, row.Y)
            } else if row.Y + row.Height > offset.Y + view.Height {
                let _ = viewport.JumpTo(offset.X, row.Y + row.Height - view.Height)
            }
        }
    }

    private func SelectRow(id string, toggle bool, extend bool, reveal bool = true) {
        if Index(id) < 0 || Props.Disabled {
            return
        }
        ActivateRow(id, reveal)
        if selectionMode == SelectionMode.None || !hasSelectionHandler {
            return
        }
        let next = List[string]()
        if selectionMode == SelectionMode.Single {
            if !toggle || !selected.Contains(id) {
                next.Add(id)
            }
        } else if extend && Index(anchorId) >= 0 {
            let start = Math.Min(Index(anchorId), Index(id))
            let end = Math.Max(Index(anchorId), Index(id))
            if !Props.AllSelected {
                for current in selected {
                    next.Add(current)
                }
            }
            for index in start ... end + 1 {
                let row = RowAt(index)
                let key = RowKeyOf(row)
                if !RowIsDisabled(row) && !RowIsGroup(row) && (Props.AllSelected || !selected.Contains(key)) {
                    next.Add(key)
                }
            }
        } else {
            if toggle && !Props.AllSelected {
                for current in selected {
                    if current != id {
                        next.Add(current)
                    }
                }
            }
            if !toggle || !IsSelected(id) {
                next.Add(id)
            }
        }
        if !extend && (!toggle || !selected.Contains(id)) {
            anchorId = id
        }
        NotifySelection(next.ToArray())
    }

    private func ToggleSelectAll() {
        if Props.Disabled || selectionMode != SelectionMode.Multiple {
            return
        }
        if !Props.OnSelectAll.IsEmpty {
            Props.OnSelectAll.Invoke()
            return
        }
        if Props.RowAt != nil || Props.OnSelectionChange.IsEmpty {
            return
        }
        if Props.AllSelected || selected.Count > 0 {
            NotifySelection([]string{})
            return
        }
        let ids = List[string](rows.Count)
        for index in 0 ... rows.Count {
            let row = rows[index]
            if !RowIsDisabled(row) && !RowIsGroup(row) {
                ids.Add(RowKeyOf(row))
            }
        }
        NotifySelection(ids.ToArray())
    }

    private func ToggleDetail(id string, state bool, reveal bool = true) {
        if Index(id) < 0 || Props.Disabled || Props.RowDetail == nil {
            return
        }
        ActivateRow(id, reveal)
        if Props.OnExpandedIdsChange.IsEmpty {
            return
        }
        let next = List[string]()
        for current in expanded {
            if current != id {
                next.Add(current)
            }
        }
        if state {
            next.Add(id)
        }
        Props.OnExpandedIdsChange.Invoke(next.ToArray())
    }

    private func ToggleGroup(id string, state bool) {
        if Props.Disabled || Props.OnExpandedGroupIdsChange.IsEmpty {
            return
        }
        let next = List[string]()
        for current in groupExpanded {
            if current != id {
                next.Add(current)
            }
        }
        if state {
            next.Add(id)
        }
        Props.OnExpandedGroupIdsChange.Invoke(next.ToArray())
    }

    private func InvokeRow(id string) {
        if !Props.Disabled && Index(id) >= 0 {
            Props.OnRowInvoke.Invoke(id)
        }
    }

    private func RowAction(id string, request AccessibilityActionRequest) bool {
        let navIdx = NavigationIndex(id)
        if navIdx >= 0 && RowIsGroup(RowAt(navIdx)) && !Props.Disabled {
            if request.Action == AccessibilityAction.Focus {
                ActivateRow(id)
                return true
            }
            if request.Action == AccessibilityAction.Expand || request.Action == AccessibilityAction.Collapse {
                ToggleGroup(id, request.Action == AccessibilityAction.Expand)
                return true
            }
            return false
        }
        if Index(id) < 0 || Props.Disabled {
            return false
        }
        if request.Action == AccessibilityAction.Focus {
            ActivateRow(id)
            return true
        }
        if request.Action == AccessibilityAction.Activate {
            SelectRow(id, false, false)
            InvokeRow(id)
            return true
        }
        if (request.Action == AccessibilityAction.Select || request.Action == AccessibilityAction.Deselect)
        && selectionMode != SelectionMode.None && hasSelectionHandler {
            let desired = request.Action == AccessibilityAction.Select
            if IsSelected(id) != desired {
                SelectRow(id, selectionMode == SelectionMode.Multiple || !desired, false)
            }
            return true
        }
        if (request.Action == AccessibilityAction.Expand || request.Action == AccessibilityAction.Collapse)
        && !Props.OnExpandedIdsChange.IsEmpty && Props.RowDetail != nil {
            ToggleDetail(id, request.Action == AccessibilityAction.Expand)
            return true
        }
        return false
    }

    private func StopGridKeys(e KeyEvent) bool {
        if e.Key == Key.Down || e.Key == Key.Up || e.Key == Key.Home || e.Key == Key.End
        || e.Key == Key.PageUp || e.Key == Key.PageDown || e.Key == Key.Left || e.Key == Key.Right
        || e.Key == Key.Space || e.Key == Key.Enter || e.Key == Key.KeypadEnter || e.Key == Key.F2
        || (e.Modifiers.HasPrimary && (e.Key == Key.A || e.Key == Key.C || e.Key == Key.Insert)) {
            e.StopPropagation()
        }
        return false
    }

    private func KeyDown(e KeyEvent) bool {
        if Props.Disabled || !hasFocus || e.IsComposing || editSession != nil {
            return false
        }
        if IsBeginEditKey(e) && !e.Repeat {
            if let currentId = activeId {
                if BeginEdit(currentId, activeColumn) {
                    e.PreventDefault()
                    e.StopPropagation()
                    return true
                }
            }
        }
        let control = e.Modifiers.HasPrimary
        let current = NavigationIndex(activeId)
        var next = current
        if control && e.Key == Key.A {
            if selectionMode != SelectionMode.Multiple || e.Repeat {
                return false
            }
            if Props.RowAt != nil {
                if Props.OnSelectAll.IsEmpty {
                    return false
                }
                Props.OnSelectAll.Invoke()
            } else {
                let ids = List[string](rows.Count)
                for index in 0 ... rows.Count {
                    let row = rows[index]
                    if !RowIsDisabled(row) && !RowIsGroup(row) {
                        ids.Add(RowKeyOf(row))
                    }
                }
                NotifySelection(ids.ToArray())
            }
        } else if control && (e.Key == Key.C || e.Key == Key.Insert) {
            if Props.OnCopy.IsEmpty {
                return false
            }
            e.PreventDefault()
            e.StopPropagation()
            if !e.Repeat {
                Props.OnCopy.Invoke()
            }
            return true
        } else if e.Key == Key.Left || e.Key == Key.Right {
            if activeId != nil && current >= 0 && RowIsGroup(RowAt(current)) {
                ToggleGroup(activeId!!, e.Key == Key.Right)
            } else if e.Modifiers.HasAlt && activeId != nil {
                ToggleDetail(activeId!!, e.Key == Key.Right)
            } else {
                SetActiveColumn(
                    control ? (e.Key == Key.Left ? 0 : columns.Length - 1) : activeColumn +
                        (e.Key == Key.Left ? -1 : 1),
                    true
                )
            }
        } else if (e.Key == Key.Home || e.Key == Key.End) && !control {
            SetActiveColumn(e.Key == Key.Home ? 0 : columns.Length - 1, true)
        } else if e.Key == Key.Down || e.Key == Key.Up {
            if control {
                next = NavigationIndex(FirstRow(e.Key == Key.Down))
            } else {
                let delta = e.Key == Key.Down ? 1 : -1
                next += delta
                while next >= 0 && next < EffectiveRowCount && NavigationIndex(RowKeyOf(RowAt(next))) < 0 {
                    next += delta
                }
            }
            SelectNavigation(next, e.Modifiers.HasShift)
        } else if e.Key == Key.Home || e.Key == Key.End {
            SetActiveColumn(e.Key == Key.Home ? 0 : columns.Length - 1, false)
            next = NavigationIndex(FirstRow(e.Key == Key.End))
            SelectNavigation(next, e.Modifiers.HasShift)
        } else if e.Key == Key.PageUp || e.Key == Key.PageDown {
            next = PageDestination(current, e.Key == Key.PageDown ? 1 : -1)
            SelectNavigation(next, e.Modifiers.HasShift)
        } else if e.Key == Key.Space {
            if !e.Repeat && activeId != nil && selectionMode == SelectionMode.Multiple {
                SelectRow(activeId!!, true, e.Modifiers.HasShift)
            }
        } else if e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            if !e.Repeat && activeId != nil {
                InvokeRow(activeId!!)
            }
        } else {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        return true
    }

    private func SelectNavigation(index int32, extend bool) {
        if index < 0 || index >= EffectiveRowCount {
            return
        }
        let row = RowAt(index)
        let id = RowKeyOf(row)
        if RowIsGroup(row) {
            if extend && Index(anchorId) >= 0 {
                let delta = Index(anchorId) >= index ? 1 : -1
                var target = index + delta
                while target >= 0 && target < EffectiveRowCount && Index(RowKeyOf(RowAt(target))) < 0 {
                    target += delta
                }
                if target >= 0 && target < EffectiveRowCount {
                    SelectRow(RowKeyOf(RowAt(target)), false, true)
                }
            }
            ActivateRow(id)
        } else {
            SelectRow(id, false, extend)
        }
    }

    private func PageDestination(current int32, delta int32) int32 {
        var slots = 0
        let top = viewport.ContentBox.Y
        let bottom = top + viewport.ContentBox.Height
        for handle in rowHandles.Values {
            if handle.IsMounted {
                let bounds = handle.BorderBox
                if bounds.Y >= top - 0.01 && bounds.Y + bounds.Height <= bottom + 0.01 {
                    slots++
                }
            }
        }
        var next = int32(
            Math.Clamp(
                int64(current) + int64(delta) * Math.Max(1, slots),
                0L,
                int64(Math.Max(0, EffectiveRowCount - 1))
            )
        )
        while next >= 0 && next < EffectiveRowCount && NavigationIndex(RowKeyOf(RowAt(next))) < 0 {
            next += delta
        }
        return next
    }

    private func IsSelected(id string) bool -> Props.AllSelected || selected.Contains(id)

    private func NotifySelection(ids[]string) {
        if !Props.OnSelectionChange.IsEmpty {
            Props.OnSelectionChange.Invoke(ids)
        }
        if !Props.OnSelect.IsEmpty && ids.Length > 0 {
            Props.OnSelect.Invoke(ids[0])
        }
    }

    private func SetActiveColumn(index int32, reveal bool) {
        let next = Math.Clamp(index, 0, Math.Max(0, columns.Length - 1))
        if next != activeColumn {
            activeColumn = next
            NotifyActiveCell()
        }
        if reveal {
            RevealColumn()
        }
    }

    private func NotifyActiveCell() {
        if Props.OnActiveCellChange.IsEmpty {
            return
        }
        guard let rowId = activeId else {
            return
        }
        let columnId = columns.Length > 0 && activeColumn >= 0 && activeColumn < columns.Length
        ? columns[activeColumn].Id
        : ""
        Props.OnActiveCellChange.Invoke(DataGridCellAddress(rowId, columnId))
    }

    private func RevealColumn() {
        if columns.Length == 0 || activeColumn < pinnedCount || !viewport.IsMounted {
            return
        }
        var left = leading
        var pinned = leading
        for index in 0 ... activeColumn {
            left += widths[index]
            if index < pinnedCount {
                pinned += widths[index]
            }
        }
        let offset = viewport.ScrollOffset
        let right = left + widths[activeColumn]
        if left < offset.X + pinned {
            let _ = viewport.JumpTo(Math.Max(0.0, left - pinned), offset.Y)
        } else if right > offset.X + viewport.ContentBox.Width {
            let _ = viewport.JumpTo(right - viewport.ContentBox.Width, offset.Y)
        }
    }

    private func RowContext(row TRow) VirtualRowContext {
        let id = RowKeyOf(row)
        let disabled = Props.Disabled || RowIsDisabled(row)
        let isGroup = RowIsGroup(row)
        let isSelected = !disabled && !isGroup && selectionMode != SelectionMode.None && IsSelected(id)
        let isActive = activeId == id
        var editBits = 0L
        if let session = editSession {
            if session.Cell.RowId == id {
                editBits = session.Revision * 1048576L
            }
        }
        let state = (isSelected ? 1L : 0L)
        + (expanded.Contains(id) ? 2L : 0L)
        + (hoveredId == id ? 4L : 0L)
        + (groupExpanded.Contains(id) ? 8L : 0L)
        + (hasSelectionHandler ? 16L : 0L)
        + (Props.RowDetail != nil && !Props.OnExpandedIdsChange.IsEmpty ? 32L : 0L)
        + (isGroup && !Props.OnExpandedGroupIdsChange.IsEmpty ? 64L : 0L)
        + (pressedId == id ? 128L : 0L)
        + (isActive ? 256L : 0L)
        + editBits
        return VirtualRowContext{Version: rowPresentationVersion, State: state}
    }

    private func UpdateRowPresentation(props DataGrid[TRow]) {
        let pinnedOffset = pinnedCount > 0 ? horizontalOffset : 0.0
        var changed = !Object.ReferenceEquals(rowPresentationTokens, tokens)
        || rowPresentationColumns.Length != columns.Length
        || rowPresentationWidths.Length != widths.Length
        || rowPresentationPinned != pinnedCount
        || rowPresentationOffset != pinnedOffset
        || rowPresentationFirst != firstColumn
        || rowPresentationEnd != endColumn
        || rowPresentationBefore != beforeColumns
        || rowPresentationAfter != afterColumns
        || rowPresentationLeading != leading
        || rowPresentationSelectionMode != selectionMode
        || rowPresentationShowSelection != props.ShowSelectionColumn
        || rowPresentationDisabled != props.Disabled
        || rowPresentationDensity != props.Density
        || rowPresentationRowHeight != effectiveRowHeight
        || rowPresentationAutoRowHeight != props.AutoRowHeight
        || !Nullable.Equals(rowPresentationMaxRowHeight, props.MaxRowHeight)
        || !Object.Equals(rowPresentationRowHeightFor, props.RowHeightFor)
        || !Object.Equals(rowPresentationRowDetail, props.RowDetail)
        || !Object.Equals(rowPresentationRowHeader, props.RowHeader)
        || !Object.Equals(rowPresentationFullWidthRow, props.FullWidthRow)
        || !Object.Equals(rowPresentationRowLabel, props.RowLabel)
        || !Object.Equals(rowPresentationRowDisabled, props.RowDisabled)
        || !Object.Equals(rowPresentationRowIsGroup, props.RowIsGroup)
        || !Object.Equals(rowPresentationCanEdit, props.CanEdit)
        || !Object.Equals(rowPresentationRowStyle, props.RowStyle)
        || !Object.Equals(rowPresentationCellStyle, props.CellStyle)
        || rowPresentationShowHover != (props.ShowRowHover ?? true)
        || rowPresentationRowVersion != props.RowVersion
        if !changed {
            for index in 0 ... widths.Length {
                if rowPresentationWidths[index] != widths[index] {
                    changed = true
                    break
                }
            }
        }
        if !changed {
            for index in 0 ... columns.Length {
                if rowPresentationColumns[index] != columns[index] {
                    changed = true
                    break
                }
            }
        }
        if changed {
            rowPresentationVersion++
            rowPresentationTokens = tokens
            rowPresentationColumns = columns
            rowPresentationWidths = widths
            rowPresentationPinned = pinnedCount
            rowPresentationOffset = pinnedOffset
            rowPresentationFirst = firstColumn
            rowPresentationEnd = endColumn
            rowPresentationBefore = beforeColumns
            rowPresentationAfter = afterColumns
            rowPresentationLeading = leading
            rowPresentationSelectionMode = selectionMode
            rowPresentationShowSelection = props.ShowSelectionColumn
            rowPresentationDisabled = props.Disabled
            rowPresentationDensity = props.Density
            rowPresentationRowHeight = effectiveRowHeight
            rowPresentationAutoRowHeight = props.AutoRowHeight
            rowPresentationMaxRowHeight = props.MaxRowHeight
            rowPresentationRowHeightFor = props.RowHeightFor
            rowPresentationRowDetail = props.RowDetail
            rowPresentationRowHeader = props.RowHeader
            rowPresentationFullWidthRow = props.FullWidthRow
            rowPresentationRowLabel = props.RowLabel
            rowPresentationRowDisabled = props.RowDisabled
            rowPresentationRowIsGroup = props.RowIsGroup
            rowPresentationCanEdit = props.CanEdit
            rowPresentationRowStyle = props.RowStyle
            rowPresentationCellStyle = props.CellStyle
            rowPresentationShowHover = props.ShowRowHover ?? true
            rowPresentationRowVersion = props.RowVersion
        }
    }
}
