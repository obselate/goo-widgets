package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Describes a selectable item rendered inside a ListView.
public data struct ListViewItem {
    private var id string?
    private var label string?
    private var caption string?
    private var leading Blob?
    private var trailing Blob?
    private var actions Blob?
    private var count int32?
    private var unread bool
    private var muted bool
    private var disabled bool

    /// Creates an empty list view item.
    public init() { }

    /// Creates a list view item with a stable identifier, visible label, and optional caption.
    public init(id string, label string, caption string? = nil) {
        this.id = id ?? ""
        this.label = label
        this.caption = caption
    }

    /// Gets or initializes the stable, nonempty identifier unique within the list.
    public prop Id string {
        get -> id ?? "";
        init -> id = value ?? ""
    }
    /// Gets or initializes the primary visible and accessible label. Nil falls back to Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes optional secondary text rendered below the label.
    public prop Caption string? {
        get -> caption;
        init -> caption = value
    }
    /// Gets or initializes optional leading content rendered before the label stack.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes optional trailing content rendered after the label stack.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes optional action controls rendered at the end of the row.
    public prop Actions Blob? {
        get -> actions;
        init -> actions = value
    }
    /// Gets or initializes an optional trailing count shown when Trailing is nil.
    public prop Count int32? {
        get -> count;
        init -> count = value
    }
    /// Gets or initializes whether the item label renders with emphasized weight.
    public prop Unread bool {
        get -> unread;
        init -> unread = value
    }
    /// Gets or initializes whether the item label renders in a muted tone.
    public prop Muted bool {
        get -> muted;
        init -> muted = value
    }
    /// Gets or initializes whether the item rejects selection and activation.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
}

/// Describes a labeled group of items inside a ListView.
public data struct ListViewSection {
    private var id string?
    private var label string?
    private var items IReadOnlyList[ListViewItem]?

    /// Creates an empty list view section.
    public init() { }

    /// Creates a list view section with a stable identifier, heading label, and items.
    public init(id string, label string, items IReadOnlyList[ListViewItem]) {
        this.id = id ?? ""
        this.label = label
        this.items = items
    }

    /// Gets or initializes the stable, nonempty section identifier unique among sections.
    public prop Id string {
        get -> id ?? "";
        init -> id = value ?? ""
    }
    /// Gets or initializes the visible and accessible section heading. Nil falls back to Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes the items belonging to this section in display order.
    public prop Items IReadOnlyList[ListViewItem]? {
        get -> items;
        init -> items = value
    }
}

/// Displays a virtualized list with single or multiple selection, optional sections, filtering, and keyboard navigation.
public data struct ListView {
    private var key string?
    private var handle ElementHandle?
    private var viewportHandle ElementHandle?
    private var items IReadOnlyList[ListViewItem]?
    private var sections IReadOnlyList[ListViewSection]?
    private var selectionMode SelectionMode?
    private var selectedId string?
    private var selectedIds IReadOnlyList[string]?
    private var onSelect Callback[string]
    private var onSelectionChange Callback[IReadOnlyList[string]]
    private var onInvoke Callback[string]
    private var query string?
    private var emptyContent Blob?
    private var rowHeight float64?
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var rowStyle Style?

    /// Creates an empty list view.
    public init() { }

    /// Creates a list view with items, an optional selected identifier, and an optional selection callback.
    public init(
        items IReadOnlyList[ListViewItem],
        selectedId string? = nil,
        onSelect Callback[string] = default(Callback[string])
    ) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
    }

    /// Gets or initializes the reconciliation key for the mounted list view cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the list root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the element handle bound to the virtualized scroll viewport.
    public prop ViewportHandle ElementHandle? {
        get -> viewportHandle;
        init -> viewportHandle = value
    }
    /// Gets or initializes ungrouped items in display order. Item identifiers must be nonempty and unique.
    public prop Items IReadOnlyList[ListViewItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets or initializes grouped sections in display order. Empty sections after filtering are omitted.
    public prop Sections IReadOnlyList[ListViewSection]? {
        get -> sections;
        init -> sections = value
    }
    /// Gets or initializes the selection policy. Nil resolves to Multiple when SelectedIds or OnSelectionChange is set, else Single.
    public prop SelectionMode SelectionMode? {
        get -> selectionMode;
        init -> selectionMode = value
    }
    /// Gets or initializes the controlled selected item identifier in single-selection mode.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets or initializes the controlled selected item identifiers. Takes precedence over SelectedId when supplied.
    public prop SelectedIds IReadOnlyList[string]? {
        get -> selectedIds;
        init -> selectedIds = value
    }
    /// Gets or initializes the callback invoked with the newly selected item identifier.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets or initializes the callback invoked with the ordered list of selected item identifiers.
    public prop OnSelectionChange Callback[IReadOnlyList[string]] {
        get -> onSelectionChange;
        init -> onSelectionChange = value
    }
    /// Gets or initializes the callback invoked when an item is double-clicked or activated with Enter.
    public prop OnInvoke Callback[string] {
        get -> onInvoke;
        init -> onInvoke = value
    }
    /// Gets or initializes a case-insensitive substring filter applied to item labels and captions.
    public prop Query string? {
        get -> query;
        init -> query = value
    }
    /// Gets or initializes custom content displayed when no visible items match.
    public prop EmptyContent Blob? {
        get -> emptyContent;
        init -> emptyContent = value
    }
    /// Gets or initializes the fixed virtual row height in logical pixels. Nil derives height from Density and captions.
    public prop RowHeight float64? {
        get -> rowHeight;
        init -> rowHeight = value
    }
    /// Gets or initializes the spacing density applied to rows.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether the entire list rejects user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the accessible name override for the list. Nil defaults to "List".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional style class names applied to the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes a style override applied through BasedOn on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes a style override applied through BasedOn on each item row.
    public prop RowStyle Style? {
        get -> rowStyle;
        init -> rowStyle = value
    }

    /// Mounts a stateful list view cell for these props.
    public func Build() Blob -> Cell.Mount[ListView, ListViewCell](this, key)

    /// Converts a list view into a Goo element tree.
    public func operator implicit(widget ListView) Blob -> widget.Build()
}

internal data struct ListViewEntry {
    internal var VirtualKey string
    internal var Id string
    internal var Item ListViewItem
    internal var Header string?
    internal var IsHeader bool
    internal var PositionInSet int32
}

internal class ListViewCell : Cell[ListView] {
    private let defaultRootHandle ElementHandle = ElementHandle()
    private let defaultViewportHandle ElementHandle = ElementHandle()
    private let rowHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private let typeAhead TypeAhead = TypeAhead()
    private var entries List[ListViewEntry] = List[ListViewEntry]()
    private var itemIndices Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var keyPositions Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var selected HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var activeId string?
    private var anchorId string?
    private var pointerModifiers KeyModifiers
    private var pointerFromChild bool
    private var pointerClickCount int32
    private var version int64

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        if let explicitHeight = props.RowHeight {
            if !Double.IsFinite(explicitHeight) || explicitHeight <= 0.0 {
                throw ArgumentOutOfRangeException("RowHeight", "Use a finite positive RowHeight.")
            }
        }

        let mode = resolveSelectionMode(props)
        selected = HashSet[string](StringComparer.Ordinal)
        if mode != SelectionMode.None {
            if let ids = props.SelectedIds {
                for i in 0 ... ids.Count {
                    let id = ids[i]
                    if !String.IsNullOrEmpty(id) {
                        let _ = selected.Add(id)
                    }
                }
            } else if let selId = props.SelectedId {
                let _ = selected.Add(selId)
            }
        }

        let filter = props.Query ?? ""
        let nextEntries = List[ListViewEntry]()
        let nextItemIndices = Dictionary[string, int32](StringComparer.Ordinal)
        let nextKeyPositions = Dictionary[string, int32](StringComparer.Ordinal)
        let searchable = List[string]()
        let seenItemIds = HashSet[string](StringComparer.Ordinal)
        let seenSectionIds = HashSet[string](StringComparer.Ordinal)
        var hasCaption = false

        if let flatItems = props.Items {
            appendItems(flatItems, filter, seenItemIds, nextEntries)
        }
        if let sections = props.Sections {
            for sIdx in 0 ... sections.Count {
                let section = sections[sIdx]
                let sectionId = section.Id
                if String.IsNullOrEmpty(sectionId) || sectionId.Contains('\0') || !seenSectionIds.Add(sectionId) {
                    throw ArgumentException("List section IDs must be nonempty and unique.")
                }
                let headerIndex = nextEntries.Count
                nextEntries.Add(
                    ListViewEntry{
                        VirtualKey: "sec:" + sectionId,
                        Id: sectionId,
                        Header: section.Label ?? sectionId,
                        IsHeader: true,
                    }
                )
                if let sectionItems = section.Items {
                    appendItems(sectionItems, filter, seenItemIds, nextEntries)
                }
                if nextEntries.Count == headerIndex + 1 {
                    nextEntries.RemoveAt(headerIndex)
                }
            }
        }

        var itemCount = 0
        for i in 0 ... nextEntries.Count {
            let entry = nextEntries[i]
            nextKeyPositions[entry.VirtualKey] = i
            if !entry.IsHeader {
                nextItemIndices[entry.Id] = i
                if entry.Item.Caption != nil {
                    hasCaption = true
                }
                nextEntries[i] = entry with{PositionInSet = itemCount}
                itemCount++
                if !entry.Item.Disabled {
                    searchable.Add(entry.Id)
                }
            }
        }

        entries = nextEntries
        itemIndices = nextItemIndices
        keyPositions = nextKeyPositions
        version++

        let stale = List[string]()
        for pair in rowHandles {
            if !itemIndices.ContainsKey(pair.Key) {
                stale.Add(pair.Key)
            }
        }
        for i in 0 ... stale.Count {
            let _ = rowHandles.Remove(stale[i])
        }

        if enabledIndex(activeId) < 0 {
            var fallback string? = nil
            for i in 0 ... searchable.Count {
                if selected.Contains(searchable[i]) {
                    fallback = searchable[i]
                    break
                }
            }
            if fallback == nil && searchable.Count > 0 {
                fallback = searchable[0]
            }
            activeId = fallback
        }

        typeAhead.Items = searchable
        typeAhead.TextForId = (id string) -> {
            if itemIndices.TryGetValue(id, out var idx) {
                return entries[idx].Item.Label ?? id
            }
            return id
        }
        typeAhead.OnMatch = (id string) -> activateItem(id)

        let baseHeight = tokens.ControlHeightFor(props.Density)
        var rowHeight = baseHeight
        if let explicitHeight = props.RowHeight {
            rowHeight = explicitHeight
        } else if hasCaption {
            rowHeight = Math.Max(
                baseHeight,
                (tokens.FontSize + tokens.CaptionFontSize) * tokens.LineHeight + tokens.Spacing * 3.5
            )
        }

        let rootHandle = props.Handle ?? defaultRootHandle
        let viewportHandle = props.ViewportHandle ?? defaultViewportHandle
        let activeHandle ElementHandle? = if let active = activeId {
            rowHandle(active)
        } else {
            nil
        }
        let relationships = AccessibilityRelationships()
        relationships.ActiveDescendant = activeHandle

        let root = Column{
            Handle: rootHandle,
            DefaultStyle: tokens.ListViewRootDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            Focusable: !props.Disabled,
            Disabled: props.Disabled,
            FocusTarget: activeHandle,
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            OnBlur: (_ FocusEvent) -> handleBlur(),
            Accessibility: Accessibility{
                Role: AccessibilityRole.List,
                Name: props.AccessibilityName ?? "List",
                MultiSelectable: mode == SelectionMode.Multiple,
                Relationships: relationships,
            },
        }

        if entries.Count == 0 {
            if let empty = props.EmptyContent {
                root.Add(
                    Column{
                        Key: "empty",
                        FlexGrow: 1.0,
                        FlexBasis: 0.0,
                        MinWidth: 0.0,
                        MinHeight: 0.0,
                        Width: Length.Percent(100.0),
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                        empty,
                    }
                )
                return root
            }
        }
        let entriesSnapshot = entries.ToArray()
        let positionsSnapshot = keyPositions
        let selectedSnapshot = HashSet[string](selected, StringComparer.Ordinal)
        let totalItems = itemCount
        let source = FixedRowVirtualSource(
            entriesSnapshot.Length,
            rowHeight,
            version,
            (i int32) -> entriesSnapshot[i].VirtualKey,
            (i int32) -> buildRow(entriesSnapshot[i], totalItems, rowHeight, selectedSnapshot, props, tokens),
            (k string) -> positionsSnapshot.TryGetValue(k, out var idx) ? idx : -1
        )
        root.Add(
            Virtual{
                Source: source,
                Handle: viewportHandle,
                Key: "viewport",
                FlexGrow: 1.0,
                FlexBasis: 0.0,
                MinWidth: 0.0,
                MinHeight: 0.0,
                OverflowX: Overflow.Hidden,
                OverflowY: Overflow.Scroll,
                Accessibility: Accessibility{Role: AccessibilityRole.None},
            }
        )

        return root
    }

    private func buildRow(
        entry ListViewEntry,
        totalItems int32,
        rowHeight float64,
        selectedSnapshot HashSet[string],
        props ListView,
        tokens WidgetTokens
    ) Blob {
        if entry.IsHeader {
            let title = entry.Header ?? ""
            return Container{
                DefaultStyle: tokens.ListViewSectionHeaderDefault,
                Height: rowHeight,
                JustifyContent: JustifyContent.Center,
                Overflow: Overflow.Hidden,
                Accessibility: Accessibility{Role: AccessibilityRole.Heading, Name: title},
                Text{Content: title, TextWrap: TextWrap.NoWrap, TextTrimming: TextTrimming.Ellipsis,},
            }
        }

        let item = entry.Item
        let id = entry.Id
        let itemDisabled = props.Disabled || item.Disabled
        let isSelected = selectedSnapshot.Contains(id)
        let labelText = item.Label ?? id

        let rowAccessibility = Accessibility{
            Role: AccessibilityRole.ListItem,
            Name: labelText,
            Selected: isSelected,
            PositionInSet: entry.PositionInSet,
            SizeOfSet: totalItems,
        }
        if !itemDisabled {
            rowAccessibility.Actions = []AccessibilityAction{
                AccessibilityAction.Focus,
                AccessibilityAction.Select,
                AccessibilityAction.Activate,
            }
            rowAccessibility.OnAction = (request AccessibilityActionRequest) -> handleRowAccessibilityAction(
                id,
                request
            )
        }

        let row = Row{
            Handle: rowHandle(id),
            DefaultStyle: tokens.ListRowDefault(isSelected),
            Class: isSelected ? "row selected" : "row",
            BasedOn: tokens.ListRowLayout(props.Density),
            Height: rowHeight,
            Overflow: Overflow.Hidden,
            Disabled: itemDisabled,
            Focusable: false,
            TabStop: false,
            Cursor: itemDisabled ? Cursor.Default : Cursor.Pointer,
            OnPointerDown: itemDisabled
            ? Callback[PointerEvent].Empty
            : Callback[PointerEvent]((e PointerEvent) -> handleRowPointerDown(e)),
            OnClick: itemDisabled ? Callback.Empty : Callback(() -> handleRowClick(id)),
            Accessibility: rowAccessibility,
        }
        if let rs = props.RowStyle {
            row.BasedOn = rs
        }

        if let leading = item.Leading {
            row.Add(leading)
        }

        let titleText = Text{Content: labelText, TextWrap: TextWrap.NoWrap, TextTrimming: TextTrimming.Ellipsis,}
        if item.Unread {
            titleText.FontWeight = tokens.HeadingFontWeight
        }
        if item.Muted && !itemDisabled {
            titleText.Color = tokens.MutedText
        }

        if let caption = item.Caption {
            row.Add(
                Column{
                    FlexGrow: 1.0,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    Gap: tokens.Spacing * 0.5,
                    titleText,
                    Text{
                        Content: caption,
                        DefaultStyle: tokens.MutedTextDefault,
                        Class: "muted",
                        TextWrap: TextWrap.NoWrap,
                        TextTrimming: TextTrimming.Ellipsis,
                    },
                }
            )
        } else {
            titleText.FlexGrow = 1.0
            titleText.FlexShrink = 1.0
            titleText.MinWidth = 0.0
            row.Add(titleText)
        }

        if let trailing = item.Trailing {
            row.Add(trailing)
        } else if let count = item.Count {
            row.Add(
                Text{
                    Content: count.ToString(),
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                    TextWrap: TextWrap.NoWrap,
                    FlexShrink: 0.0,
                }
            )
        }

        if let actions = item.Actions {
            row.Add(Row{AlignItems: AlignItems.Center, Gap: tokens.Spacing, FlexShrink: 0.0, actions})
        }

        return row
    }

    private func rowHandle(id string) ElementHandle {
        if rowHandles.TryGetValue(id, out var existing) {
            return existing
        }
        let created = ElementHandle()
        rowHandles[id] = created
        return created
    }

    private func enabledIndex(id string?) int32 {
        if let targetId = id {
            if itemIndices.TryGetValue(targetId, out var idx) {
                if !entries[idx].Item.Disabled {
                    return idx
                }
            }
        }
        return -1
    }

    private func activateItem(id string) {
        if Props.Disabled || enabledIndex(id) < 0 {
            return
        }
        let changed = activeId != id
        activeId = id
        let rootHandle = Props.Handle ?? defaultRootHandle
        let viewportHandle = Props.ViewportHandle ?? defaultViewportHandle
        let targetHandle = rowHandle(id)
        let _ = rootHandle.Focus()
        let _ = rootHandle.SetFocusTarget(targetHandle)
        if !targetHandle.ScrollIntoView() {
            let _ = viewportHandle.ScrollToItem("item:" + id, ScrollAlignment.Nearest, true)
        }
        if changed {
            Rebuild()
        }
    }

    private func selectItem(id string, toggle bool, extend bool) {
        let targetIdx = enabledIndex(id)
        if Props.Disabled || targetIdx < 0 {
            return
        }
        let previous = activeId
        activateItem(id)
        let mode = resolveSelectionMode(Props)
        if mode == SelectionMode.None {
            return
        }
        if mode == SelectionMode.Single {
            anchorId = id
            Props.OnSelect.Invoke(id)
            if !Props.OnSelectionChange.IsEmpty {
                Props.OnSelectionChange.Invoke([]string{id})
            }
            return
        }

        let next = HashSet[string](StringComparer.Ordinal)
        if toggle {
            next.UnionWith(selected)
        }
        if extend {
            let existingAnchor = enabledIndex(anchorId)
            let resolvedAnchor = existingAnchor >= 0 ? existingAnchor : Math.Max(0, enabledIndex(previous))
            let lo = Math.Min(resolvedAnchor, targetIdx)
            let hi = Math.Max(resolvedAnchor, targetIdx)
            for i in lo ... hi + 1 {
                let entry = entries[i]
                if !entry.IsHeader && !entry.Item.Disabled {
                    let _ = next.Add(entry.Id)
                }
            }
            if existingAnchor < 0 {
                anchorId = previous ?? id
            }
        } else {
            if toggle {
                if !next.Add(id) {
                    let _ = next.Remove(id)
                }
            } else {
                let _ = next.Add(id)
            }
            anchorId = id
        }

        let ordered = List[string]()
        for i in 0 ... entries.Count {
            let entry = entries[i]
            if !entry.IsHeader && next.Contains(entry.Id) {
                ordered.Add(entry.Id)
            }
        }
        if !Props.OnSelectionChange.IsEmpty {
            Props.OnSelectionChange.Invoke(ordered.ToArray())
        }
        if !Props.OnSelect.IsEmpty && next.Contains(id) {
            Props.OnSelect.Invoke(id)
        }
    }

    private func handleRowPointerDown(e PointerEvent) {
        pointerModifiers = e.Modifiers
        pointerFromChild = e.IsFromInteractiveChild
        pointerClickCount = e.ClickCount
        SkipRebuild()
    }

    private func handleRowClick(id string) {
        SkipRebuild()
        if pointerFromChild || Props.Disabled || enabledIndex(id) < 0 {
            return
        }
        let toggle = pointerModifiers.HasCtrl || pointerModifiers.HasPrimary
        selectItem(id, toggle, pointerModifiers.HasShift)
        if pointerClickCount >= 2 {
            Props.OnInvoke.Invoke(id)
        }
    }

    private func handleRowAccessibilityAction(id string, request AccessibilityActionRequest) bool {
        if Props.Disabled || enabledIndex(id) < 0 {
            return false
        }
        if request.Action == AccessibilityAction.Focus {
            activateItem(id)
            return true
        }
        if request.Action == AccessibilityAction.Select {
            selectItem(id, false, false)
            return true
        }
        if request.Action == AccessibilityAction.Activate {
            if resolveSelectionMode(Props) == SelectionMode.Single {
                selectItem(id, false, false)
            } else {
                activateItem(id)
            }
            Props.OnInvoke.Invoke(id)
            return true
        }
        return false
    }

    private func handleBlur() {
        typeAhead.Reset()
        SkipRebuild()
    }

    private func handleKeyDown(e KeyEvent) bool {
        if Props.Disabled {
            return false
        }
        let currentIdx = enabledIndex(activeId)
        if currentIdx < 0 {
            return false
        }
        let currentId = entries[currentIdx].Id
        let primary = e.Modifiers.HasCtrl || e.Modifiers.HasPrimary
        let shift = e.Modifiers.HasShift
        let mode = resolveSelectionMode(Props)

        if primary && !e.Modifiers.HasAlt && e.Key == Key.A && mode == SelectionMode.Multiple {
            let allIds = List[string]()
            for i in 0 ... entries.Count {
                let entry = entries[i]
                if !entry.IsHeader && !entry.Item.Disabled {
                    allIds.Add(entry.Id)
                }
            }
            if !Props.OnSelectionChange.IsEmpty {
                Props.OnSelectionChange.Invoke(allIds.ToArray())
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        if e.Key == Key.Up || e.Key == Key.Down || e.Key == Key.Home || e.Key == Key.End {
            let nextIdx = RovingFocus.Next[ListViewEntry](
                entries,
                currentIdx,
                e.Key,
                AccessibilityOrientation.Vertical,
                false,
                (entry ListViewEntry) -> entry.IsHeader || entry.Item.Disabled
            )
            if nextIdx >= 0 {
                let nextId = entries[nextIdx].Id
                if mode == SelectionMode.None || (primary && !shift) {
                    activateItem(nextId)
                } else {
                    selectItem(nextId, primary, shift)
                }
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        if e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            if mode == SelectionMode.Single {
                selectItem(currentId, false, false)
            }
            Props.OnInvoke.Invoke(currentId)
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        typeAhead.ActiveId = currentId
        if typeAhead.HandleKey(e) {
            return true
        }

        if e.Key == Key.Space {
            selectItem(currentId, primary, shift)
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        return false
    }

    shared {
        private func resolveSelectionMode(props ListView) SelectionMode {
            if let explicit = props.SelectionMode {
                return explicit
            }
            if props.SelectedIds != nil || !props.OnSelectionChange.IsEmpty {
                return SelectionMode.Multiple
            }
            return SelectionMode.Single
        }

        private func appendItems(
            source IReadOnlyList[ListViewItem],
            filter string,
            seenIds HashSet[string],
            destination List[ListViewEntry]
        ) {
            for i in 0 ... source.Count {
                let item = source[i]
                let id = item.Id
                if String.IsNullOrEmpty(id) || id.Contains('\0') || !seenIds.Add(id) {
                    throw ArgumentException("List item IDs must be nonempty and unique.")
                }
                if filter.Length > 0 {
                    let labelMatches = (item.Label ?? id).Contains(filter, StringComparison.OrdinalIgnoreCase)
                    let captionMatches = (item.Caption ?? "").Contains(filter, StringComparison.OrdinalIgnoreCase)
                    if !labelMatches && !captionMatches {
                        continue
                    }
                }
                destination.Add(ListViewEntry{VirtualKey: "item:" + id, Id: id, Item: item})
            }
        }
    }
}
