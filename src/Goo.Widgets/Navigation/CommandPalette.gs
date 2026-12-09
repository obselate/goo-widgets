package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Describes one actionable command entry in a CommandPalette.
public data struct CommandItem {
    private var id string = ""
    private var label string = ""
    private var detail string?
    private var groupId string?
    private var shortcut string?
    private var leading Blob?
    private var disabled bool

    /// Creates an empty command item.
    public init() { }

    /// Creates a command item with a stable identifier, visible label, and optional shortcut, detail, and group.
    public init(id string, label string, shortcut string? = nil, detail string? = nil, groupId string? = nil) {
        this.id = id
        this.label = label
        this.shortcut = shortcut
        this.detail = detail
        this.groupId = groupId
    }

    /// Gets the stable, nonempty identifier unique within the command palette.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the visible command label used for fuzzy matching and accessibility.
    public prop Label string {
        get -> label;
        init -> label = value
    }
    /// Gets optional secondary description text shown alongside the label and included in search matching.
    public prop Detail string? {
        get -> detail;
        init -> detail = value
    }
    /// Gets the optional group identifier placing this command under a named CommandGroup when the query is empty.
    public prop GroupId string? {
        get -> groupId;
        init -> groupId = value
    }
    /// Gets an optional display-only keyboard shortcut string formatted with Kbd.
    public prop Shortcut string? {
        get -> shortcut;
        init -> shortcut = value
    }
    /// Gets optional leading icon or visual content rendered before the label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets whether this command rejects activation and renders in a disabled state.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
}

/// Describes a named command section displayed when the CommandPalette query is empty.
public data struct CommandGroup {
    private var id string = ""
    private var label string = ""

    /// Creates an empty command group.
    public init() { }

    /// Creates a command group with a stable identifier and visible heading label.
    public init(id string, label string) {
        this.id = id
        this.label = label
    }

    /// Gets the stable, nonempty group identifier unique within the palette.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the visible section heading label.
    public prop Label string {
        get -> label;
        init -> label = value
    }
}

/// Displays a modal fuzzy-searchable command palette with grouped empty-query sections and keyboard navigation.
public data struct CommandPalette {
    private var key string?
    private var isOpen bool
    private var items IReadOnlyList[CommandItem]?
    private var groups IReadOnlyList[CommandGroup]?
    private var recentIds IReadOnlyList[string]?
    private var query string?
    private var placeholder string?
    private var emptyText string?
    private var onQueryChange Callback[string]
    private var onSelect Callback[string]
    private var onOpenChange Callback[bool]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Creates a closed, empty command palette.
    public init() { }

    /// Creates a command palette with open state, command items, and optional selection and open-change callbacks.
    public init(
        isOpen bool,
        items IReadOnlyList[CommandItem],
        onSelect Callback[string] = default(Callback[string]),
        onOpenChange Callback[bool] = default(Callback[bool])
    ) {
        this.isOpen = isOpen
        this.items = items
        this.onSelect = onSelect
        this.onOpenChange = onOpenChange
    }

    /// Gets the reconciliation key for the mounted command palette cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets whether the command palette modal overlay is open.
    public prop Open bool {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets the available commands with unique, nonempty identifiers.
    public prop Items IReadOnlyList[CommandItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets named sections shown when the query is empty.
    public prop Groups IReadOnlyList[CommandGroup]? {
        get -> groups;
        init -> groups = value
    }
    /// Gets recently executed command identifiers shown first when the query is empty.
    public prop RecentIds IReadOnlyList[string]? {
        get -> recentIds;
        init -> recentIds = value
    }
    /// Gets the controlled filter query. When nil and OnQueryChange is empty, the palette manages query state locally.
    public prop Query string? {
        get -> query;
        init -> query = value
    }
    /// Gets the search input placeholder text. Nil uses "Type a command...".
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
    }
    /// Gets the message shown when no commands match the current query. Nil uses "No matching commands".
    public prop EmptyText string? {
        get -> emptyText;
        init -> emptyText = value
    }
    /// Gets the callback invoked when the user edits the filter query.
    public prop OnQueryChange Callback[string] {
        get -> onQueryChange;
        init -> onQueryChange = value
    }
    /// Gets the callback invoked with the activated command identifier.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets the callback invoked when the palette requests opening or closing.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets the accessible name override for the dialog and results list.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the dialog surface.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the dialog surface.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on each command result button.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful command palette cell for these props.
    public func Build() Blob -> Cell.Mount[CommandPalette, CommandPaletteCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget CommandPalette) Blob -> widget.Build()
}

internal data struct CommandPaletteRow {
    internal var Key string
    internal var Heading string?
    internal var Command CommandItem
    internal var IsHeading bool
}

internal class CommandPaletteCell : Cell[CommandPalette] {
    private let entryHandle ElementHandle = ElementHandle()
    private let listHandle ElementHandle = ElementHandle()
    private let commandById Dictionary[string, CommandItem] = Dictionary[string, CommandItem](StringComparer.Ordinal)
    private var localQuery string = ""
    private var activeId string?
    private var priorQuery string?
    private var wasOpen bool
    private var rows[]CommandPaletteRow = []CommandPaletteRow{}
    private var rowPositions Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var version int64

    public init() { }

    protected override func Build() Blob {
        let props = Props
        if !props.Open {
            localQuery = ""
            activeId = nil
            priorQuery = nil
            wasOpen = false
            rows = []CommandPaletteRow{}
            rowPositions.Clear()
            commandById.Clear()
            return Container{Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }

        let tokens = WidgetStyles.Read()
        let isControlledQuery = props.Query != nil || !props.OnQueryChange.IsEmpty
        let query = isControlledQuery ? (props.Query ?? "") : localQuery
        let items IReadOnlyList[CommandItem] = props.Items ?? []CommandItem{}

        commandById.Clear()
        for index in 0 ... items.Count {
            let item = items[index]
            if String.IsNullOrEmpty(item.Id) || !commandById.TryAdd(item.Id, item) {
                throw ArgumentException("Command IDs must be nonempty and unique")
            }
        }

        let rowList = List[CommandPaletteRow]()
        if query.Length == 0 {
            let seen = HashSet[string](StringComparer.Ordinal)
            if let recents = props.RecentIds {
                let recentCommands = List[CommandItem]()
                for index in 0 ... recents.Count {
                    let recentId = recents[index]
                    if commandById.TryGetValue(recentId, out var recentCmd) && seen.Add(recentId) {
                        recentCommands.Add(recentCmd)
                    }
                }
                if recentCommands.Count > 0 {
                    rowList.Add(CommandPaletteRow{Key: "hdr:recent", Heading: "Recent", IsHeading: true})
                    for index in 0 ... recentCommands.Count {
                        let cmd = recentCommands[index]
                        rowList.Add(CommandPaletteRow{Key: "cmd:" + cmd.Id, Command: cmd})
                    }
                }
            }

            if let groups = props.Groups {
                let seenGroups = HashSet[string](StringComparer.Ordinal)
                for gIdx in 0 ... groups.Count {
                    let group = groups[gIdx]
                    if String.IsNullOrEmpty(group.Id) || !seenGroups.Add(group.Id) {
                        throw ArgumentException("Command group IDs must be nonempty and unique")
                    }
                    let groupCommands = List[CommandItem]()
                    for index in 0 ... items.Count {
                        let item = items[index]
                        if item.GroupId == group.Id && seen.Add(item.Id) {
                            groupCommands.Add(item)
                        }
                    }
                    if groupCommands.Count > 0 {
                        rowList.Add(
                            CommandPaletteRow{Key: "hdr:group:" + group.Id, Heading: group.Label, IsHeading: true}
                        )
                        for index in 0 ... groupCommands.Count {
                            let cmd = groupCommands[index]
                            rowList.Add(CommandPaletteRow{Key: "cmd:" + cmd.Id, Command: cmd})
                        }
                    }
                }
            }

            let ungrouped = List[CommandItem]()
            for index in 0 ... items.Count {
                let item = items[index]
                if seen.Add(item.Id) {
                    ungrouped.Add(item)
                }
            }
            if ungrouped.Count > 0 {
                rowList.Add(CommandPaletteRow{Key: "hdr:commands", Heading: "Commands", IsHeading: true})
                for index in 0 ... ungrouped.Count {
                    let cmd = ungrouped[index]
                    rowList.Add(CommandPaletteRow{Key: "cmd:" + cmd.Id, Command: cmd})
                }
            }
        } else {
            let ranked = FuzzyMatch.Rank[CommandItem](
                items,
                query,
                (item CommandItem) -> item.Label + " " + (item.Detail ?? "")
            )
            for index in 0 ... ranked.Length {
                let cmd = ranked[index].Item
                rowList.Add(CommandPaletteRow{Key: "cmd:" + cmd.Id, Command: cmd})
            }
        }

        rows = rowList.ToArray()
        let nextPositions = Dictionary[string, int32](StringComparer.Ordinal)
        var currentActiveIdx = -1
        for index in 0 ... rows.Length {
            let row = rows[index]
            nextPositions[row.Key] = index
            if !row.IsHeading && !row.Command.Disabled && row.Command.Id == activeId {
                currentActiveIdx = index
            }
        }
        rowPositions = nextPositions
        version++

        if !wasOpen || priorQuery != query || currentActiveIdx < 0 {
            let firstIdx = RovingFocus.Next[CommandPaletteRow](
                rows,
                -1,
                Key.Home,
                AccessibilityOrientation.Vertical,
                false,
                (r CommandPaletteRow) -> r.IsHeading || r.Command.Disabled
            )
            activeId = firstIdx >= 0 ? rows[firstIdx].Command.Id : nil
        }
        priorQuery = query
        wasOpen = true

        let placeholder = props.Placeholder ?? "Type a command..."
        let searchEntry = TextEntry{
            Key: "search",
            Handle: entryHandle,
            Value: query,
            Placeholder: placeholder,
            DefaultStyle: tokens.TextEntryDefault(false),
            BasedOn: tokens.EmbeddedEntryReset(Density.Standard),
            FlexGrow: 1.0,
            MinWidth: 0.0,
            OnChange: Callback[string]((next string) -> onQueryInput(next)),
            OnKeyDown: (e KeyEvent) -> handleSearchKey(e),
            Accessibility: Accessibility{Role: AccessibilityRole.SearchBox, Name: placeholder},
        }
        let searchRow = Row{
            Key: "search-row",
            AlignItems: AlignItems.Center,
            Gap: tokens.ControlGap,
            Padding: Edges(tokens.Spacing, tokens.ControlPadding),
            BorderWidth: Edges(0.0, 0.0, tokens.BorderWidth, 0.0),
            BorderColor: tokens.Border,
            FlexShrink: 0.0,
            ControlGlyphs.Icon(ControlGlyphs.Search, 16.0, tokens.MutedText),
            searchEntry,
        }

        let rowHeight = tokens.ControlHeight + tokens.Spacing
        let resultsBlob Blob = if rows.Length > 0 {
            let rowsSnapshot = rows
            let positionsSnapshot = rowPositions
            let activeSnapshot = activeId
            let source = FixedRowVirtualSource(
                rowsSnapshot.Length,
                rowHeight,
                version,
                (i int32) -> rowsSnapshot[i].Key,
                (i int32) -> buildRow(
                    rowsSnapshot[i],
                    !rowsSnapshot[i].IsHeading && rowsSnapshot[i].Command.Id == activeSnapshot,
                    rowHeight,
                    props,
                    tokens
                ),
                (k string) -> positionsSnapshot.TryGetValue(k, out var idx) ? idx : -1
            )
            Virtual{
                Source: source,
                Handle: listHandle,
                Key: "results",
                FlexGrow: 1.0,
                FlexBasis: 0.0,
                MinHeight: 0.0,
                Height: Math.Min(340.0, float64(rowsSnapshot.Length) * rowHeight),
                OverflowX: Overflow.Hidden,
                OverflowY: Overflow.Scroll,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.List,
                    Name: props.AccessibilityName ?? "Commands",
                },
            }
        } else {
            Container{
                Key: "empty",
                Padding: tokens.PanelPadding,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Text{
                    Content: props.EmptyText ?? "No matching commands",
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                },
            }
        }

        let panel = Column{
            Key: "panel",
            DefaultStyle: tokens.CommandPaletteSurfaceDefault,
            Class: WidgetStyles.MergeClass("overlay", props.Class),
            BasedOn: props.Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Dialog,
                Modal: true,
                Name: props.AccessibilityName ?? "Command palette",
            },
            searchRow,
            resultsBlob,
        }

        return Portal{
            Key: "portal",
            DefaultStyle: tokens.ModalPortalDefault,
            ZIndex: 45,
            JustifyContent: JustifyContent.Start,
            Padding: Edges(80.0, tokens.PanelPadding, tokens.PanelPadding),
            FocusScope: FocusScopeOptions(true, true, entryHandle),
            OnDismiss: (_ PopupDismissReason) -> Props.OnOpenChange.Invoke(false),
            panel,
        }
    }

    private func buildRow(
        row CommandPaletteRow,
        active bool,
        rowHeight float64,
        props CommandPalette,
        tokens WidgetTokens
    ) Blob {
        if row.IsHeading {
            return Container{
                DefaultStyle: tokens.CommandGroupHeaderDefault,
                Height: rowHeight,
                JustifyContent: JustifyContent.Center,
                Accessibility: Accessibility{Role: AccessibilityRole.Heading, Name: row.Heading ?? ""},
                Text{Content: row.Heading ?? "", TextWrap: TextWrap.NoWrap, TextTrimming: TextTrimming.Ellipsis,},
            }
        }

        let item = row.Command
        let id = item.Id
        let btn = Button{
            DefaultStyle: tokens.CommandRowDefault(active),
            Class: active ? "row selected" : "row",
            BasedOn: tokens.CommandRowLayout(Density.Standard),
            Height: rowHeight,
            Disabled: item.Disabled,
            Focusable: false,
            TabStop: false,
            Cursor: item.Disabled ? Cursor.Default : Cursor.Pointer,
            OnClick: item.Disabled ? Callback.Empty : Callback(() -> activateCommand(id)),
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: item.Label, Selected: active,},
        }
        if let istyle = props.ItemStyle {
            btn.BasedOn = istyle
        }
        if let leading = item.Leading {
            btn.Add(leading)
        }

        let textGroup = Row{
            FlexGrow: 1.0,
            FlexShrink: 1.0,
            MinWidth: 0.0,
            AlignItems: AlignItems.Center,
            Gap: tokens.ControlGap,
            Text{
                Content: item.Label,
                TextWrap: TextWrap.NoWrap,
                TextTrimming: TextTrimming.Ellipsis,
                MinWidth: 0.0,
                FlexShrink: 1.0,
            },
        }
        if let detail = item.Detail && !String.IsNullOrEmpty(detail) {
            textGroup.Add(
                Text{
                    Content: detail,
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                    MinWidth: 0.0,
                    FlexShrink: 1.0,
                }
            )
        }
        btn.Add(textGroup)

        if let shortcut = item.Shortcut && !String.IsNullOrEmpty(shortcut) {
            btn.Add(Kbd{Shortcut: shortcut, Style: Style{FlexShrink: 0.0}}.Build())
        }

        return btn
    }

    private func onQueryInput(next string) {
        let value = next ?? ""
        let isControlledQuery = Props.Query != nil || !Props.OnQueryChange.IsEmpty
        if !isControlledQuery {
            localQuery = value
            Rebuild()
        } else {
            Props.OnQueryChange.Invoke(value)
        }
    }

    private func activateCommand(id string) {
        if commandById.TryGetValue(id, out var cmd) && !cmd.Disabled {
            Props.OnSelect.Invoke(id)
            Props.OnOpenChange.Invoke(false)
        }
    }

    private func handleSearchKey(e KeyEvent) bool {
        if e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            e.PreventDefault()
            e.StopPropagation()
            if !e.Repeat {
                if let id = activeId {
                    activateCommand(id)
                }
            }
            return true
        }
        if e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key != Key.Up && e.Key != Key.Down && e.Key != Key.Home && e.Key != Key.End {
            return false
        }
        var current = -1
        for index in 0 ... rows.Length {
            let row = rows[index]
            if !row.IsHeading && row.Command.Id == activeId {
                current = index
                break
            }
        }
        let next = RovingFocus.Next[CommandPaletteRow](
            rows,
            current,
            e.Key,
            AccessibilityOrientation.Vertical,
            true,
            (r CommandPaletteRow) -> r.IsHeading || r.Command.Disabled
        )
        e.PreventDefault()
        e.StopPropagation()
        if next >= 0 {
            let nextId = rows[next].Command.Id
            activeId = nextId
            let _ = listHandle.ScrollToItem("cmd:" + nextId, ScrollAlignment.Nearest, true)
            Rebuild()
        }
        return true
    }
}
