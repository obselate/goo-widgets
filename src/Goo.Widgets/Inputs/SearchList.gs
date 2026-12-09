package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays a searchable virtualized list of selectable items.
public data struct SearchList {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[SelectionItem]?
    private var query string?
    private var onQueryChange Callback[string]
    private var selectedId string?
    private var onSelect Callback[string]
    private var placeholder string?
    private var emptyText string?
    private var rowHeight float64?
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var entryStyle Style?
    private var rowStyle Style?

    /// Creates an empty searchable list.
    public init() { }

    /// Creates a searchable list with items, an optional selected identifier, and a selection callback.
    public init(
        items IReadOnlyList[SelectionItem],
        selectedId string? = nil,
        onSelect Callback[string] = default(Callback[string])
    ) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
    }

    /// Gets the reconciliation key for the mounted search list cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root column.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the selectable items with unique identifiers. Nil resolves to an empty list.
    public prop Items IReadOnlyList[SelectionItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets the controlled search query. When nil and OnQueryChange is empty, the widget manages query state locally.
    public prop Query string? {
        get -> query;
        init -> query = value
    }
    /// Gets the callback invoked when the search query changes.
    public prop OnQueryChange Callback[string] {
        get -> onQueryChange;
        init -> onQueryChange = value
    }
    /// Gets the currently selected item identifier. Nil leaves all items unselected.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets the callback invoked with the activated item identifier.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets the search input placeholder text. Nil uses "Search".
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
    }
    /// Gets the message shown when no items match the query. Nil uses "No matches".
    public prop EmptyText string? {
        get -> emptyText;
        init -> emptyText = value
    }
    /// Gets the fixed virtual row height in pixels. Nil uses the density control height.
    public prop RowHeight float64? {
        get -> rowHeight;
        init -> rowHeight = value
    }
    /// Gets the control density applied to the search entry and rows.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether the search entry and all rows reject input.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible name for the item list. Nil uses "Choose an item".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root panel.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root column.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on the search text entry.
    public prop EntryStyle Style? {
        get -> entryStyle;
        init -> entryStyle = value
    }
    /// Gets an optional style override applied through BasedOn on each item row button.
    public prop RowStyle Style? {
        get -> rowStyle;
        init -> rowStyle = value
    }

    /// Mounts a stateful search list cell for these props.
    public func Build() Blob -> Cell.Mount[SearchList, SearchListCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget SearchList) Blob -> widget.Build()
}

internal class SearchListCell : Cell[SearchList] {
    private var localQuery string = ""
    private var activeIndex int32 = -1
    private var filtered[]int32 = []int32{}
    private var positions Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var version int64

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let isControlledQuery = props.Query != nil || !props.OnQueryChange.IsEmpty
        let query = isControlledQuery ? (props.Query ?? "") : localQuery
        let rowHeight = props.RowHeight ?? tokens.ControlHeightFor(props.Density)
        if !Double.IsFinite(rowHeight) || rowHeight <= 0.0 {
            throw ArgumentOutOfRangeException("RowHeight", "Use a finite positive RowHeight.")
        }

        let items IReadOnlyList[SelectionItem] = props.Items ?? []SelectionItem{}
        let seen = HashSet[string](StringComparer.Ordinal)
        let matches = List[int32]()
        let nextPositions = Dictionary[string, int32](StringComparer.Ordinal)
        for index in 0 ... items.Count {
            let item = items[index]
            let id = item.Id
            if !seen.Add(id) {
                throw ArgumentException("SearchList item identifiers must be unique: " + id)
            }
            if query.Length == 0
            || FuzzyMatch.Match(query, (item.Label ?? "") + " " + (item.Detail ?? ""), false) != nil {
                nextPositions["item:" + id] = matches.Count
                matches.Add(index)
            }
        }
        filtered = matches.ToArray()
        positions = nextPositions
        version++
        if activeIndex >= filtered.Length {
            activeIndex = -1
        }

        let searchLabel = props.Placeholder ?? "Search"
        let entry = TextEntry{
            Key: "search",
            Value: query,
            Placeholder: searchLabel,
            DefaultStyle: tokens.TextEntryDefault(false),
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            OnChange: props.Disabled ? Callback[string].Empty : Callback[string]((next string) -> onQueryInput(next)),
            OnSubmit: props.Disabled ? Callback[string].Empty : Callback[string]((_ string) -> activateHighlighted()),
            OnKeyDown: (e KeyEvent) -> handleSearchKey(e),
            Accessibility: Accessibility{Role: AccessibilityRole.TextInput, Name: searchLabel},
        }
        if props.Density != Density.Standard {
            entry.BasedOn = tokens.EntryDensityLayout(props.Density)
        }
        if let es = props.EntryStyle {
            entry.BasedOn = es
        }

        let root = Column{
            Handle: props.Handle,
            DefaultStyle: tokens.SearchListRootDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            Container{Padding: tokens.ControlGap, FlexShrink: 0.0, entry},
        }
        if filtered.Length > 0 {
            let filteredSnapshot = filtered
            let positionsSnapshot = positions
            let currentActive = activeIndex
            let source = FixedRowVirtualSource(
                filteredSnapshot.Length,
                rowHeight,
                version,
                (i int32) -> "item:" + items[filteredSnapshot[i]].Id,
                (i int32) -> buildRow(items[filteredSnapshot[i]], i == currentActive, rowHeight, props, tokens),
                (k string) -> positionsSnapshot.TryGetValue(k, out var idx) ? idx : -1
            )
            root.Add(
                Virtual{
                    Source: source,
                    Key: "items",
                    FlexGrow: 1.0,
                    FlexBasis: 0.0,
                    MinHeight: 0.0,
                    OverflowX: Overflow.Hidden,
                    OverflowY: Overflow.Scroll,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.List,
                        Name: props.AccessibilityName ?? "Choose an item",
                    },
                }
            )
        } else {
            root.Add(
                Text{
                    Key: "empty",
                    Content: props.EmptyText ?? "No matches",
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                    Padding: tokens.ControlPadding,
                }
            )
        }
        return root
    }

    private func buildRow(
        item SelectionItem,
        highlighted bool,
        rowHeight float64,
        props SearchList,
        tokens WidgetTokens
    ) Blob {
        let id = item.Id
        let itemDisabled = props.Disabled || item.Disabled
        let selected = props.SelectedId != nil && props.SelectedId == id
        let row = Button{
            DefaultStyle: tokens.SearchListRowDefault(selected || highlighted),
            Class: selected ? "row selected" : "row",
            BasedOn: tokens.SearchListRowLayout(props.Density),
            Disabled: itemDisabled,
            Focusable: !itemDisabled,
            Cursor: itemDisabled ? Cursor.Default : Cursor.Pointer,
            OnClick: itemDisabled ? Callback.Empty : Callback(() -> selectItem(id)),
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: item.Label ?? id, Selected: selected,},
        }
        if props.RowHeight != nil {
            row.Height = rowHeight
        }
        if let rs = props.RowStyle {
            row.BasedOn = rs
        }
        if let leading = item.Leading {
            row.Add(leading)
        }
        row.Add(
            Text{
                Content: item.Label ?? id,
                FlexGrow: 1.0,
                FlexShrink: 1.0,
                MinWidth: 0.0,
                TextWrap: TextWrap.NoWrap,
                TextTrimming: TextTrimming.Ellipsis,
            }
        )
        if let detail = item.Detail && detail.Length > 0 {
            row.Add(
                Text{Content: detail, DefaultStyle: tokens.MutedTextDefault, Class: "muted", TextWrap: TextWrap.NoWrap,}
            )
        }
        return row
    }

    private func onQueryInput(next string) {
        if Props.Disabled {
            return
        }
        let value = next ?? ""
        activeIndex = -1
        let isControlledQuery = Props.Query != nil || !Props.OnQueryChange.IsEmpty
        if !isControlledQuery {
            localQuery = value
            Rebuild()
        } else {
            Props.OnQueryChange.Invoke(value)
        }
    }

    private func selectItem(id string) {
        if Props.Disabled {
            return
        }
        Props.OnSelect.Invoke(id)
    }

    private func handleSearchKey(e KeyEvent) bool {
        if Props.Disabled || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key != Key.Down && e.Key != Key.Up {
            return false
        }
        if filtered.Length == 0 {
            return false
        }
        let items IReadOnlyList[SelectionItem] = Props.Items ?? []SelectionItem{}
        let delta = e.Key == Key.Down ? 1 : -1
        let next = findNextEnabled(items, activeIndex, delta)
        if next < 0 {
            return false
        }
        activeIndex = next
        e.PreventDefault()
        e.StopPropagation()
        Rebuild()
        return true
    }

    private func findNextEnabled(items IReadOnlyList[SelectionItem], current int32, delta int32) int32 {
        let count = filtered.Length
        if count == 0 {
            return -1
        }
        let start = current < 0 ? (delta > 0 ? 0 : count - 1) : ((current + delta) % count + count) % count
        for step in 0 ... count {
            let candidate = ((start + step * delta) % count + count) % count
            let itemIndex = filtered[candidate]
            if itemIndex >= 0 && itemIndex < items.Count && !items[itemIndex].Disabled {
                return candidate
            }
        }
        return -1
    }

    private func activateHighlighted() {
        if Props.Disabled || filtered.Length == 0 {
            return
        }
        let items IReadOnlyList[SelectionItem] = Props.Items ?? []SelectionItem{}
        if activeIndex >= 0 && activeIndex < filtered.Length {
            let idx = filtered[activeIndex]
            if idx >= 0 && idx < items.Count && !items[idx].Disabled {
                selectItem(items[idx].Id)
                return
            }
        }
        for i in 0 ... filtered.Length {
            let idx = filtered[i]
            if idx >= 0 && idx < items.Count && !items[idx].Disabled {
                selectItem(items[idx].Id)
                return
            }
        }
    }
}
