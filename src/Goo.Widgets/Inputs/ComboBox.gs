package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays an anchored single- or multi-select combobox with optional search filtering, free-text creation, and virtualized rows.
public data struct ComboBox {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[SelectionItem]?
    private var selectedId string?
    private var onSelect Callback[string]
    private var multiple bool
    private var selectedIds IReadOnlyList[string]?
    private var onSelectionChange Callback[IReadOnlyList[string]]
    private var searchable bool
    private var query string?
    private var onQueryChange Callback[string]
    private var searchPlaceholder string?
    private var allowFreeText bool
    private var formatCreateText Func[string, string]?
    private var onCreate Callback[string]
    private var emptyText string?
    private var placeholder string?
    private var isOpen bool?
    private var onOpenChange Callback[bool]
    private var placement PortalPlacement?
    private var matchTriggerWidth bool?
    private var popupHeight float64?
    private var rowHeight float64?
    private var label string?
    private var description string?
    private var error string?
    private var required bool
    private var invalid bool
    private var clearable bool
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var triggerStyle Style?
    private var popupStyle Style?
    private var rowStyle Style?

    /// Creates an empty combobox.
    public init() { }

    /// Creates a single-selection combobox with items, an optional selected identifier, selection callback, and placeholder.
    public init(
        items IReadOnlyList[SelectionItem],
        selectedId string? = nil,
        onSelect Callback[string] = default(Callback[string]),
        placeholder string? = nil
    ) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
        this.placeholder = placeholder
    }

    /// Creates a multi-selection combobox with items, selected identifiers, a selection change callback, and an optional placeholder.
    public init(
        items IReadOnlyList[SelectionItem],
        selectedIds IReadOnlyList[string]?,
        onSelectionChange Callback[IReadOnlyList[string]],
        placeholder string? = nil
    ) {
        this.items = items
        this.selectedIds = selectedIds
        this.onSelectionChange = onSelectionChange
        this.placeholder = placeholder
        this.multiple = true
    }

    /// Gets the reconciliation key for the mounted combobox cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the combobox trigger button.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the selectable items in display order. Each item ID must be nonempty and unique.
    public prop Items IReadOnlyList[SelectionItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets the controlled selected item ID for single selection.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets the callback invoked with the chosen item ID in single-selection mode.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets whether multiple items can be selected simultaneously.
    public prop Multiple bool {
        get -> multiple;
        init -> multiple = value
    }
    /// Gets the controlled selected item IDs for multi-selection mode.
    public prop SelectedIds IReadOnlyList[string]? {
        get -> selectedIds;
        init -> selectedIds = value
    }
    /// Gets the callback invoked with the updated selected item IDs in multi-selection mode.
    public prop OnSelectionChange Callback[IReadOnlyList[string]] {
        get -> onSelectionChange;
        init -> onSelectionChange = value
    }
    /// Gets whether a search input is shown inside the popup to filter options.
    public prop Searchable bool {
        get -> searchable;
        init -> searchable = value
    }
    /// Gets the controlled search query. Nil lets the widget manage the query locally.
    public prop Query string? {
        get -> query;
        init -> query = value
    }
    /// Gets the callback invoked when the search query changes.
    public prop OnQueryChange Callback[string] {
        get -> onQueryChange;
        init -> onQueryChange = value
    }
    /// Gets placeholder text for the popup search input. Nil uses "Search options".
    public prop SearchPlaceholder string? {
        get -> searchPlaceholder;
        init -> searchPlaceholder = value
    }
    /// Gets whether a synthetic create option is offered when a nonempty query has no exact match.
    public prop AllowFreeText bool {
        get -> allowFreeText;
        init -> allowFreeText = value
    }
    /// Gets an optional formatter for the create option label.
    public prop FormatCreateText Func[string, string]? {
        get -> formatCreateText;
        init -> formatCreateText = value
    }
    /// Gets the callback invoked with the trimmed free-text value when the create option is activated.
    public prop OnCreate Callback[string] {
        get -> onCreate;
        init -> onCreate = value
    }
    /// Gets the message displayed when no items match the active query. Nil uses "No matches".
    public prop EmptyText string? {
        get -> emptyText;
        init -> emptyText = value
    }
    /// Gets the placeholder text shown on the trigger when nothing is selected. Nil uses "Choose an option".
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
    }
    /// Gets the controlled popup open state. Nil lets the widget manage open state locally.
    public prop Open bool? {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets the callback invoked when the popup open state changes.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets the preferred anchor-relative placement for the popup.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
    }
    /// Gets whether the popup matches the trigger's mounted width. Nil defaults to true.
    public prop MatchTriggerWidth bool? {
        get -> matchTriggerWidth;
        init -> matchTriggerWidth = value
    }
    /// Gets the maximum popup height in logical pixels, greater than 42. Nil fits the options.
    public prop PopupHeight float64? {
        get -> popupHeight;
        init -> popupHeight = value
    }
    /// Gets the fixed virtual row height in pixels. Nil uses the density control height.
    public prop RowHeight float64? {
        get -> rowHeight;
        init -> rowHeight = value
    }
    /// Gets the optional visible field label.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets optional supporting description text shown below the combobox.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets optional validation error text shown below the combobox.
    public prop Error string? {
        get -> error;
        init -> error = value
    }
    /// Gets whether the field is marked as required.
    public prop Required bool {
        get -> required;
        init -> required = value
    }
    /// Gets whether the trigger renders in an invalid state.
    public prop Invalid bool {
        get -> invalid;
        init -> invalid = value
    }
    /// Gets whether a clear button is shown when a selection is present.
    public prop Clearable bool {
        get -> clearable;
        init -> clearable = value
    }
    /// Gets the control height and padding density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible name override for the combobox trigger and list.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the root element.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root element.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on the trigger button.
    public prop TriggerStyle Style? {
        get -> triggerStyle;
        init -> triggerStyle = value
    }
    /// Gets an optional style override applied through BasedOn on the popup panel.
    public prop PopupStyle Style? {
        get -> popupStyle;
        init -> popupStyle = value
    }
    /// Gets an optional style override applied through BasedOn on each option row.
    public prop RowStyle Style? {
        get -> rowStyle;
        init -> rowStyle = value
    }

    /// Mounts a stateful combobox cell for these props.
    public func Build() Blob -> Cell.Mount[ComboBox, ComboBoxCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget ComboBox) Blob -> widget.Build()
}

internal class ComboBoxCell : Cell[ComboBox], IDisposable {
    private let internalTriggerHandle ElementHandle = ElementHandle()
    private let anchorRowHandle ElementHandle = ElementHandle()
    private let listHandle ElementHandle = ElementHandle()
    private let searchHandle ElementHandle = ElementHandle()
    private let viewportHandle ElementHandle = ElementHandle()
    private let rowHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private var subscribedAnchor ElementHandle?
    private var triggerWidth float64
    private var filteredRows[]int32 = []int32{}
    private var idLookup Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var positions Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var createdItem SelectionItem
    private var createId string = ""
    private var firstEnabledId string = ""
    private var lastEnabledId string = ""
    private var activeId string = ""
    private var ownedOpen bool
    private var ownedQuery string = ""
    private var wasOpen bool
    private var revealPending bool
    private var focused bool
    private var version int64
    private var disposed bool

    public init() {
        viewportHandle.MetricsChanged += onListMetrics
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        viewportHandle.MetricsChanged -= onListMetrics
        bindAnchor(nil)
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props

        let rowHeight = props.RowHeight ?? tokens.ControlHeightFor(props.Density)
        if !Double.IsFinite(rowHeight) || rowHeight <= 0.0 {
            throw ArgumentOutOfRangeException("RowHeight")
        }
        if let ph = props.PopupHeight {
            if !Double.IsFinite(ph) || ph <= 42.0 {
                throw ArgumentOutOfRangeException("PopupHeight")
            }
        }
        if let placement = props.Placement {
            if !Enum.IsDefined(placement) {
                throw ArgumentOutOfRangeException("Placement")
            }
        }

        let items IReadOnlyList[SelectionItem] = props.Items ?? []SelectionItem{}
        let hasSearch = props.Searchable || props.AllowFreeText
        let query = props.Query ?? ownedQuery
        let isOpen = !props.Disabled && (props.Open ?? ownedOpen)
        let placeholder = props.Placeholder ?? "Choose an option"
        let accessibilityName = props.AccessibilityName ?? props.Label ?? placeholder
        let hasError = props.Invalid || props.Error != nil

        idLookup = Dictionary[string, int32](StringComparer.Ordinal)
        for index in 0 ... items.Count {
            let item = items[index]
            if String.IsNullOrEmpty(item.Id) || !idLookup.TryAdd(item.Id, index) {
                throw ArgumentException("ComboBox option IDs must be nonempty and unique.")
            }
        }

        let filtered = List[int32]()
        positions = Dictionary[string, int32](StringComparer.Ordinal)
        firstEnabledId = ""
        lastEnabledId = ""
        let creation = props.AllowFreeText ? query.Trim() : ""
        var exactMatch = false
        for index in 0 ... items.Count {
            let item = items[index]
            let itemLabel = item.Label ?? item.Id
            if props.AllowFreeText && String.Equals(itemLabel, creation, StringComparison.OrdinalIgnoreCase) {
                exactMatch = true
            }
            let searchText = if let detail = item.Detail {
                detail.Length > 0 ? "${itemLabel} ${detail}" : itemLabel
            } else {
                itemLabel
            }
            if !hasSearch || query.Length == 0 || FuzzyMatch.Match(query, searchText, false) != nil {
                positions.Add(item.Id, filtered.Count)
                filtered.Add(index)
                if !item.Disabled {
                    if firstEnabledId == "" {
                        firstEnabledId = item.Id
                    }
                    lastEnabledId = item.Id
                }
            }
        }

        createId = ""
        if creation.Length > 0 && !exactMatch {
            createId = "create"
            while idLookup.ContainsKey(createId) {
                createId += "-"
            }
            let createLabel = props.FormatCreateText?.Invoke(creation) ?? "Create \"${creation}\""
            createdItem = SelectionItem(createId, createLabel)
            positions.Add(createId, filtered.Count)
            filtered.Add(-1)
            if firstEnabledId == "" {
                firstEnabledId = createId
            }
            lastEnabledId = createId
        }

        filteredRows = filtered.ToArray()
        version++

        if rowHandles.Count > 0 {
            var stale List[string]?
            for id in rowHandles.Keys {
                if id != createId && !idLookup.ContainsKey(id) {
                    if stale == nil {
                        stale = List[string]()
                    }
                    stale.Add(id)
                }
            }
            if let removed = stale {
                for id in removed {
                    rowHandles.Remove(id)
                }
            }
        }

        var selectedItem SelectionItem?
        if let selId = props.SelectedId {
            if idLookup.TryGetValue(selId, out var selectedIndex) {
                selectedItem = items[selectedIndex]
            }
        }

        var multipleLabel string?
        let selectedSet = HashSet[string](StringComparer.Ordinal)
        if props.Multiple {
            let selectedIndices = SortedSet[int32]()
            if let selIds = props.SelectedIds {
                for index in 0 ... selIds.Count {
                    let id = selIds[index]
                    if idLookup.TryGetValue(id, out var itemIndex) {
                        selectedIndices.Add(itemIndex)
                        selectedSet.Add(id)
                    }
                }
            }
            if selectedIndices.Count > 0 {
                let labels = List[string]()
                for itemIndex in selectedIndices {
                    let item = items[itemIndex]
                    labels.Add(item.Label ?? item.Id)
                }
                multipleLabel = String.Join(", ", labels)
            }
        }

        if !isOpen {
            wasOpen = false
        } else if !wasOpen {
            let initial = props.SelectedId ?? ""
            activeId = enabledRowIndex(initial, items) >= 0 ? initial : firstEnabledId
            wasOpen = true
            revealPending = true
        }
        if enabledRowIndex(activeId, items) < 0 {
            activeId = firstEnabledId
        }

        let hasSelection = props.Multiple ? multipleLabel != nil : selectedItem != nil
        let displayValue = if props.Multiple {
            multipleLabel ?? placeholder
        } else if let chosen = selectedItem {
            chosen.Label ?? chosen.Id
        } else {
            placeholder
        }

        let effectiveTriggerHandle = props.Handle ?? internalTriggerHandle
        let showClear = props.Clearable && !props.Disabled && hasSelection
        let anchorHandle = showClear ? anchorRowHandle : effectiveTriggerHandle
        bindAnchor(anchorHandle)

        let h = tokens.ControlHeightFor(props.Density)
        let pad = tokens.ControlPaddingFor(props.Density)
        let chevronEndPad = Math.Max(5.0, (h - tokens.BorderWidth * 2.0 - 16.0) * 0.5)

        let triggerDefault = Style{
            BasedOn: tokens.ComboTriggerDefault(focused || isOpen, hasError, props.Disabled),
            Height: h,
            Padding: 0.0,
            PaddingStart: pad,
            PaddingEnd: chevronEndPad,
        }
        let triggerButton = Button{
            Key: "trigger",
            Handle: effectiveTriggerHandle,
            DefaultStyle: triggerDefault,
            BasedOn: props.TriggerStyle,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            Cursor: props.Disabled ? Cursor.Default : Cursor.Pointer,
            OnClick: props.Disabled ? Callback.Empty : Callback(() -> setOpen(!isOpen)),
            OnFocus: (_ FocusEvent) -> onTriggerFocus(),
            OnBlur: (_ FocusEvent) -> onTriggerBlur(),
            OnKeyDown: (e KeyEvent) -> handleTriggerKey(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.ComboBox,
                Name: accessibilityName,
                Value: displayValue,
                Expanded: isOpen,
                HasPopup: true,
                Invalid: hasError,
                Required: props.Required,
                Relationships: AccessibilityRelationships{Controls: []ElementHandle{listHandle}},
            },
        }
        if !props.Multiple {
            if let chosen = selectedItem {
                if let leading = chosen.Leading {
                    triggerButton.Add(leading)
                }
            }
        }
        triggerButton.Add(
            Text{
                Key: "value",
                Content: displayValue,
                FlexGrow: 1.0,
                FlexShrink: 1.0,
                MinWidth: 0.0,
                Color: props.Disabled ? tokens.DisabledText : (hasSelection ? tokens.Text : tokens.MutedText),
                TextWrap: TextWrap.NoWrap,
                TextTrimming: TextTrimming.Ellipsis,
            }
        )

        let triggerArea Blob = if showClear {
            triggerButton.DefaultStyle = Style{
                Width: Length.Auto,
                Height: Length.Percent(100.0),
                FlexGrow: 1.0,
                FlexBasis: 0.0,
                MinWidth: 0.0,
                Padding: 0.0,
                PaddingStart: pad,
                PaddingEnd: 4.0,
                Gap: tokens.ControlGap,
                BorderWidth: 0.0,
                BorderRadius: 0.0,
                BackgroundColor: Color.Transparent,
                Color: props.Disabled ? tokens.DisabledText : tokens.Text,
                FontSize: tokens.FontSize,
                LineHeight: tokens.LineHeight,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Start,
                BoxShadows: []BoxShadow{},
                HoverStyle: Style{BackgroundColor: Color.Transparent},
                ActiveStyle: Style{BackgroundColor: Color.Transparent},
                FocusStyle: Style{},
            }
            if let ts = props.TriggerStyle {
                triggerButton.BasedOn = ts
            }
            Row{
                Key: "trigger-row",
                Handle: anchorRowHandle,
                DefaultStyle: tokens.FieldFrameDefault(focused || isOpen, hasError, props.Disabled),
                Height: h,
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                AlignItems: AlignItems.Center,
                Gap: 0.0,
                triggerButton,
                Button{
                    Key: "clear",
                    DefaultStyle: tokens.TabCloseButtonDefault,
                    Class: "ghost",
                    BasedOn: tokens.TabCloseButtonLayout,
                    FlexShrink: 0.0,
                    TabStop: false,
                    Cursor: Cursor.Pointer,
                    OnClick: () -> clearSelection(),
                    Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Clear"},
                    ControlGlyphs.Icon(ControlGlyphs.Close, 13.0),
                },
                Container{
                    Key: "chevron",
                    Height: Length.Percent(100.0),
                    PaddingStart: 4.0,
                    PaddingEnd: chevronEndPad,
                    FlexShrink: 0.0,
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    Cursor: props.Disabled ? Cursor.Default : Cursor.Pointer,
                    OnClick: props.Disabled ? Callback.Empty : Callback(() -> setOpen(!isOpen)),
                    Accessibility: Accessibility{Hidden: true},
                    ControlGlyphs.Icon(
                        ControlGlyphs.ChevronDown,
                        16.0,
                        props.Disabled ? tokens.DisabledText : tokens.MutedText
                    ),
                },
            }
        } else {
            triggerButton.Add(
                ControlGlyphs.Icon(
                    ControlGlyphs.ChevronDown,
                    16.0,
                    props.Disabled ? tokens.DisabledText : tokens.MutedText
                )
            )
            triggerButton
        }

        let searchHeight = hasSearch ? tokens.ControlHeightFor(props.Density) + tokens.BorderWidth : 0.0
        let listContentHeight = Math.Max(
            tokens.ControlHeightFor(props.Density),
            float64(filteredRows.Length) * rowHeight
        )
        let naturalHeight = tokens.BorderWidth * 2.0 + tokens.Spacing * 2.0 + searchHeight + listContentHeight
        let resolvedPopupHeight = Math.Min(props.PopupHeight ?? 320.0, naturalHeight)

        let popupContent = buildPopupContent(
            props,
            tokens,
            items,
            selectedSet,
            hasSearch,
            query,
            rowHeight,
            resolvedPopupHeight,
            accessibilityName
        )

        let popover = Popover{
            Key: "popup",
            Open: isOpen,
            Anchor: anchorHandle,
            Placement: props.Placement ?? PortalPlacement.BottomStart,
            InitialFocus: hasSearch ? searchHandle : listHandle,
            OnDismiss: Callback[PopupDismissReason]((_ PopupDismissReason) -> setOpen(false)),
            AccessibilityName: accessibilityName,
            Style: props.PopupStyle ?? tokens.ComboPopupDefault,
            Content: popupContent,
        }.Build()

        if props.Label != nil || props.Description != nil || props.Error != nil {
            return FormField{
                Label: props.Label,
                Description: props.Description,
                Error: props.Error,
                Required: props.Required,
                Invalid: hasError,
                LabelFor: effectiveTriggerHandle,
                Class: props.Class,
                Style: props.Style,
                Content: Column{Width: Length.Percent(100.0), MinWidth: 0.0, triggerArea, popover},
            }.Build()
        }

        return Column{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Class: props.Class,
            BasedOn: props.Style,
            triggerArea,
            popover,
        }
    }

    private func buildPopupContent(
        props ComboBox,
        tokens WidgetTokens,
        items IReadOnlyList[SelectionItem],
        selectedSet HashSet[string],
        hasSearch bool,
        query string,
        rowHeight float64,
        popupHeight float64,
        accessibilityName string
    ) Blob {
        let activeHandle ElementHandle? = activeId == "" ? nil : handleFor(activeId)
        let relationships = AccessibilityRelationships{ActiveDescendant: activeHandle}
        let content = Column{
            Height: Math.Max(tokens.ControlHeightFor(props.Density), popupHeight - tokens.BorderWidth * 2.0),
            MinHeight: 0.0,
            MinWidth: (props.MatchTriggerWidth ?? true) && triggerWidth > 0.0 ? triggerWidth : 180.0,
            Padding: Edges(tokens.Spacing, 0.0),
        }

        if hasSearch {
            let searchName = props.SearchPlaceholder ?? "Search options"
            content.Add(
                TextEntry{
                    Key: "search",
                    Handle: searchHandle,
                    Value: query,
                    Placeholder: searchName,
                    DefaultStyle: tokens.TextEntryDefault(false),
                    BasedOn: tokens.EmbeddedEntryReset(props.Density),
                    Width: Length.Percent(100.0),
                    Height: tokens.ControlHeightFor(props.Density),
                    FlexGrow: 0.0,
                    FlexShrink: 0.0,
                    Focusable: true,
                    OnChange: (next string) -> onQueryChanged(next),
                    OnKeyDown: (e KeyEvent) -> handleListKey(e),
                    OnFocus: (_ FocusEvent) -> revealActive(),
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.SearchBox,
                        Name: searchName,
                        Relationships: AccessibilityRelationships{ActiveDescendant: activeHandle},
                    },
                }
            )
            content.Add(
                Container{
                    Width: Length.Percent(100.0),
                    Height: tokens.BorderWidth,
                    FlexShrink: 0.0,
                    BackgroundColor: tokens.Border,
                }
            )
        }

        let list = Column{
            Key: "list",
            Handle: listHandle,
            Width: Length.Percent(100.0),
            FlexGrow: 1.0,
            FlexBasis: 0.0,
            MinHeight: 0.0,
            Focusable: !hasSearch,
            FocusTarget: activeHandle,
            OnKeyDown: (e KeyEvent) -> handleListKey(e),
            OnFocus: (_ FocusEvent) -> revealActive(),
            Accessibility: Accessibility{
                Role: AccessibilityRole.List,
                Name: accessibilityName,
                SizeOfSet: filteredRows.Length,
                Relationships: relationships,
            },
        }

        if filteredRows.Length == 0 {
            list.Add(
                Text{
                    Key: "empty",
                    Content: props.EmptyText ?? "No matches",
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                    Padding: tokens.ControlPadding,
                }
            )
        } else {
            let rowsSnapshot = filteredRows
            let positionsSnapshot = positions
            let createdSnapshot = createdItem
            let activeSnapshot = activeId
            let source = FixedRowVirtualSource(
                rowsSnapshot.Length,
                rowHeight,
                version,
                (i int32) -> rowsSnapshot[i] < 0 ? createdSnapshot.Id : items[rowsSnapshot[i]].Id,
                (i int32) -> buildRow(
                    rowsSnapshot[i] < 0 ? createdSnapshot : items[rowsSnapshot[i]],
                    rowsSnapshot[i] < 0,
                    selectedSet,
                    activeSnapshot,
                    rowHeight,
                    props,
                    tokens
                ),
                (k string) -> positionsSnapshot.TryGetValue(k, out var idx) ? idx : -1
            )
            list.Add(
                Virtual{
                    Source: source,
                    Key: "rows",
                    Handle: viewportHandle,
                    Width: Length.Percent(100.0),
                    FlexGrow: 1.0,
                    FlexBasis: 0.0,
                    MinHeight: 0.0,
                    OverflowX: Overflow.Hidden,
                    OverflowY: Overflow.Scroll,
                    Accessibility: Accessibility{Role: AccessibilityRole.None},
                }
            )
        }

        content.Add(list)
        return content
    }

    private func buildRow(
        item SelectionItem,
        isCreate bool,
        selectedSet HashSet[string],
        activeSnapshot string,
        rowHeight float64,
        props ComboBox,
        tokens WidgetTokens
    ) Blob {
        let id = item.Id
        let isMultipleOption = props.Multiple && !isCreate
        let isSelected = !isCreate && (props.Multiple ? selectedSet.Contains(id) : props.SelectedId == id)
        let isActive = id == activeSnapshot
        let rowDisabled = props.Disabled || item.Disabled

        let actions = rowDisabled ? []AccessibilityAction{} : []AccessibilityAction{AccessibilityAction.Select}
        let onAction((AccessibilityActionRequest) -> bool)? = if rowDisabled {
            nil
        } else {
            (req AccessibilityActionRequest) -> handleRowAction(id, req)
        }

        let row = Container{
            Key: id,
            Handle: handleFor(id),
            DefaultStyle: tokens.SearchListRowDefault(isSelected || isActive),
            Class: isSelected ? "row selected" : "row",
            BasedOn: tokens.SearchListRowLayout(props.Density),
            Disabled: rowDisabled,
            Focusable: false,
            Cursor: rowDisabled ? Cursor.Default : Cursor.Pointer,
            OnClick: rowDisabled ? Callback.Empty : Callback(() -> commit(id)),
            OnPointerEnter: (_ PointerEvent) -> onRowPointerEnter(id, rowDisabled),
            Accessibility: Accessibility{
                Role: isMultipleOption ? AccessibilityRole.Checkbox : AccessibilityRole.ListItem,
                Name: item.Label ?? id,
                Selected: isSelected,
                Checked: isMultipleOption
                ? (isSelected ? AccessibilityChecked.True : AccessibilityChecked.False)
                : AccessibilityChecked.Unspecified,
                Actions: actions,
                OnAction: onAction,
            },
        }
        if props.RowHeight != nil {
            row.Height = rowHeight
        }
        if let customRowStyle = props.RowStyle {
            row.BasedOn = customRowStyle
        }

        if isMultipleOption {
            let indicator = Container{
                DefaultStyle: tokens.CheckboxIndicatorDefault(isSelected, rowDisabled),
                HitTestSelf: false,
            }
            if isSelected {
                indicator.Add(
                    ControlGlyphs.Icon(
                        ControlGlyphs.Check,
                        tokens.Spacing * 3.5,
                        rowDisabled ? tokens.DisabledText : tokens.OnAccent
                    )
                )
            }
            row.Add(indicator)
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

        if let detail = item.Detail {
            if detail.Length > 0 {
                row.Add(
                    Text{
                        Content: detail,
                        DefaultStyle: tokens.MutedTextDefault,
                        Class: "muted",
                        TextWrap: TextWrap.NoWrap,
                    }
                )
            }
        }

        return row
    }

    private func handleFor(id string) ElementHandle {
        if !rowHandles.TryGetValue(id, out var handle) {
            handle = ElementHandle()
            rowHandles.Add(id, handle)
        }
        return handle
    }

    private func optionAt(index int32, items IReadOnlyList[SelectionItem]) SelectionItem ->
    filteredRows[index] < 0 ? createdItem : items[filteredRows[index]]

    private func enabledRowIndex(id string, items IReadOnlyList[SelectionItem]) int32 {
        if id == "" {
            return -1
        }
        if positions.TryGetValue(id, out var index) {
            if index >= 0 && index < filteredRows.Length && !optionAt(index, items).Disabled {
                return index
            }
        }
        return -1
    }

    private func revealActive() {
        if activeId == "" {
            revealPending = false
            return
        }
        if !viewportHandle.IsMounted {
            revealPending = true
            return
        }
        let handle = handleFor(activeId)
        revealPending = false
        if handle.IsMounted {
            let _ = handle.ScrollIntoView()
        } else {
            let _ = viewportHandle.ScrollToItem(activeId)
        }
    }

    private func setOpen(next bool) {
        if next && Props.Disabled {
            return
        }
        if Props.Open == nil {
            ownedOpen = next
        }
        if !next && Props.Query == nil {
            ownedQuery = ""
        }
        Props.OnOpenChange.Invoke(next)
        Rebuild()
    }

    private func onQueryChanged(next string) {
        if Props.Disabled {
            return
        }
        let value = next ?? ""
        if Props.Query == nil {
            ownedQuery = value
        }
        let _ = viewportHandle.JumpTo(0.0, 0.0)
        Props.OnQueryChange.Invoke(value)
        Rebuild()
    }

    private func commit(id string) {
        let items IReadOnlyList[SelectionItem] = Props.Items ?? []SelectionItem{}
        if Props.Disabled || enabledRowIndex(id, items) < 0 {
            return
        }
        if id == createId && createId != "" {
            let trimmed = (Props.Query ?? ownedQuery).Trim()
            Props.OnCreate.Invoke(trimmed)
            if !Props.Multiple {
                setOpen(false)
            } else {
                onQueryChanged("")
            }
            return
        }
        if Props.Multiple {
            let values = List[string]()
            if let existing = Props.SelectedIds {
                for index in 0 ... existing.Count {
                    values.Add(existing[index])
                }
            }
            if !values.Remove(id) {
                values.Add(id)
            }
            Props.OnSelectionChange.Invoke(values.ToArray())
            Rebuild()
            return
        }
        Props.OnSelect.Invoke(id)
        setOpen(false)
    }

    private func clearSelection() {
        if Props.Disabled {
            return
        }
        if Props.Multiple {
            Props.OnSelectionChange.Invoke([]string{})
        } else {
            Props.OnSelect.Invoke("")
            if !Props.OnSelectionChange.IsEmpty {
                Props.OnSelectionChange.Invoke([]string{})
            }
        }
        Rebuild()
    }

    private func onTriggerFocus() {
        if focused {
            SkipRebuild()
            return
        }
        focused = true
    }

    private func onTriggerBlur() {
        if !focused {
            SkipRebuild()
            return
        }
        focused = false
    }

    private func onRowPointerEnter(id string, rowDisabled bool) {
        if rowDisabled || activeId == id {
            return
        }
        activeId = id
        Rebuild()
    }

    private func handleRowAction(id string, req AccessibilityActionRequest) bool {
        if req.Action != AccessibilityAction.Select || Props.Disabled {
            return false
        }
        let items IReadOnlyList[SelectionItem] = Props.Items ?? []SelectionItem{}
        if enabledRowIndex(id, items) < 0 {
            return false
        }
        commit(id)
        return true
    }

    private func handleTriggerKey(e KeyEvent) bool {
        if Props.Disabled || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Down || e.Key == Key.Up || e.Key == Key.Home || e.Key == Key.End {
            e.PreventDefault()
            e.StopPropagation()
            setOpen(true)
            return true
        }
        return false
    }

    private func handleListKey(e KeyEvent) bool {
        if Props.Disabled {
            return false
        }
        if e.Key == Key.Enter {
            e.PreventDefault()
            e.StopPropagation()
            commit(activeId)
            return true
        }
        if e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key != Key.Down && e.Key != Key.Up && e.Key != Key.Home && e.Key != Key.End {
            return false
        }
        if filteredRows.Length == 0 {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        if e.Key == Key.Home {
            activeId = firstEnabledId
        } else if e.Key == Key.End {
            activeId = lastEnabledId
        } else {
            let items IReadOnlyList[SelectionItem] = Props.Items ?? []SelectionItem{}
            let direction = e.Key == Key.Down ? 1 : -1
            let start = enabledRowIndex(activeId, items)
            let count = filteredRows.Length
            for step in 1 ... count + 1 {
                let index = ((Math.Max(0, start) + direction * step) % count + count) % count
                let option = optionAt(index, items)
                if !option.Disabled {
                    activeId = option.Id
                    break
                }
            }
        }
        revealActive()
        Rebuild()
        return true
    }

    private func bindAnchor(next ElementHandle?) {
        if subscribedAnchor == next {
            return
        }
        if let previous = subscribedAnchor {
            previous.MetricsChanged -= onAnchorMetrics
        }
        subscribedAnchor = next
        if let handle = next {
            if handle.IsMounted {
                triggerWidth = handle.BorderBox.Width
            }
            handle.MetricsChanged += onAnchorMetrics
        }
    }

    private func onAnchorMetrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted || triggerWidth == metrics.BorderBox.Width {
            return
        }
        triggerWidth = metrics.BorderBox.Width
        if Props.Open ?? ownedOpen {
            Rebuild()
        }
    }

    private func onListMetrics(metrics ElementMetrics) {
        if !disposed && metrics.IsMounted && revealPending {
            revealActive()
        }
    }
}
