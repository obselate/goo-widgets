package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Describes a named, collapsible section of navigation entries inside a NavigationRail.
public data struct NavigationGroup {
    private var id string = ""
    private var label string = ""
    private var items IReadOnlyList[NavigationItem]?

    /// Creates an empty navigation group.
    public init() { }

    /// Creates a navigation group with a stable identifier, visible heading label, and items.
    public init(id string, label string, items IReadOnlyList[NavigationItem]) {
        this.id = id
        this.label = label
        this.items = items
    }

    /// Gets the stable, nonempty group identifier unique within the rail.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the visible heading label for the group.
    public prop Label string {
        get -> label;
        init -> label = value
    }
    /// Gets the navigation items belonging to this group. Nil resolves to an empty group.
    public prop Items IReadOnlyList[NavigationItem]? {
        get -> items;
        init -> items = value
    }
}

/// Displays a vertical navigation rail supporting compact icon and expanded label modes, collapsible groups, and bottom-pinned items.
public data struct NavigationRail {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[NavigationItem]?
    private var groups IReadOnlyList[NavigationGroup]?
    private var bottomItems IReadOnlyList[NavigationItem]?
    private var selectedId string?
    private var expanded bool
    private var expandedGroupIds IReadOnlyList[string]?
    private var onSelect Callback[string]
    private var onExpandedGroupIdsChange Callback[IReadOnlyList[string]]
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Creates an empty navigation rail.
    public init() { }

    /// Creates a navigation rail with items, an optional selected identifier, selection callback, and expanded state.
    public init(
        items IReadOnlyList[NavigationItem],
        selectedId string? = nil,
        onSelect Callback[string] = default(Callback[string]),
        expanded bool = false
    ) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
        this.expanded = expanded
    }

    /// Gets the reconciliation key for the mounted navigation rail cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root column.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the primary navigation entries shown at the top of the rail.
    public prop Items IReadOnlyList[NavigationItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets the named collapsible navigation groups displayed after top-level Items.
    public prop Groups IReadOnlyList[NavigationGroup]? {
        get -> groups;
        init -> groups = value
    }
    /// Gets the navigation entries anchored to the bottom of the rail.
    public prop BottomItems IReadOnlyList[NavigationItem]? {
        get -> bottomItems;
        init -> bottomItems = value
    }
    /// Gets the controlled selected navigation item identifier.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets whether the rail displays expanded width with labels or compact icon-only width.
    public prop Expanded bool {
        get -> expanded;
        init -> expanded = value
    }
    /// Gets the controlled identifiers of expanded groups. Nil expands all groups by default.
    public prop ExpandedGroupIds IReadOnlyList[string]? {
        get -> expandedGroupIds;
        init -> expandedGroupIds = value
    }
    /// Gets the callback invoked with the identifier of an activated navigation item.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets the callback invoked with the updated list of expanded group identifiers. Empty enables local group collapsing.
    public prop OnExpandedGroupIdsChange Callback[IReadOnlyList[string]] {
        get -> onExpandedGroupIdsChange;
        init -> onExpandedGroupIdsChange = value
    }
    /// Gets the spacing and target-size density applied to rail items.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether all navigation items and group toggles reject user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible name for the navigation rail group. Nil uses "Navigation".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root column.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root column.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on each navigation item button.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful navigation rail cell for these props.
    public func Build() Blob -> Cell.Mount[NavigationRail, NavigationRailCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget NavigationRail) Blob -> widget.Build()
}

internal class NavigationRailCell : Cell[NavigationRail] {
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private let collapsedGroups HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private let visibleItems List[NavigationItem] = List[NavigationItem]()
    private var focusedId string?
    private var hasFocus bool

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props

        let topItems IReadOnlyList[NavigationItem] = props.Items ?? []NavigationItem{}
        let groups IReadOnlyList[NavigationGroup] = props.Groups ?? []NavigationGroup{}
        let bottomItems IReadOnlyList[NavigationItem] = props.BottomItems ?? []NavigationItem{}

        visibleItems.Clear()
        let seenItemIds = HashSet[string](StringComparer.Ordinal)
        let seenGroupIds = HashSet[string](StringComparer.Ordinal)

        for index in 0 ... topItems.Count {
            let item = topItems[index]
            registerItem(item, seenItemIds, true)
        }
        for gIdx in 0 ... groups.Count {
            let group = groups[gIdx]
            if String.IsNullOrEmpty(group.Id) || !seenGroupIds.Add(group.Id) {
                throw ArgumentException("NavigationRail group IDs must be nonempty and unique")
            }
            let groupExpanded = isGroupExpanded(group.Id, props)
            let groupItems IReadOnlyList[NavigationItem] = group.Items ?? []NavigationItem{}
            for index in 0 ... groupItems.Count {
                registerItem(groupItems[index], seenItemIds, groupExpanded)
            }
        }
        for index in 0 ... bottomItems.Count {
            let item = bottomItems[index]
            registerItem(item, seenItemIds, true)
        }

        if handles.Count > seenItemIds.Count {
            var stale List[string]?
            for entry in handles {
                if !seenItemIds.Contains(entry.Key) {
                    if stale == nil {
                        stale = List[string]()
                    }
                    stale.Add(entry.Key)
                }
            }
            if let removed = stale {
                for id in removed {
                    handles.Remove(id)
                }
            }
        }

        var firstEnabled string?
        var selectedEnabled string?
        var focusedEnabled string?
        for index in 0 ... visibleItems.Count {
            let item = visibleItems[index]
            if !props.Disabled && !item.Disabled {
                if firstEnabled == nil {
                    firstEnabled = item.Id
                }
                if selectedEnabled == nil && item.Id == props.SelectedId {
                    selectedEnabled = item.Id
                }
                if hasFocus && item.Id == focusedId {
                    focusedEnabled = item.Id
                }
            }
        }
        let tabStop = focusedEnabled ?? selectedEnabled ?? firstEnabled

        let root = Column{
            Handle: props.Handle,
            DefaultStyle: tokens.NavRailRootDefault(props.Expanded),
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            OverflowX: Overflow.Hidden,
            OverflowY: Overflow.Scroll,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: props.AccessibilityName ?? "Navigation",},
        }

        for index in 0 ... topItems.Count {
            root.Add(buildItemButton(topItems[index], tabStop, props, tokens))
        }

        let collapsedChevron = tokens.RightToLeft ? ControlGlyphs.ChevronLeft : ControlGlyphs.ChevronRight
        for gIdx in 0 ... groups.Count {
            let group = groups[gIdx]
            let groupId = group.Id
            let groupExpanded = isGroupExpanded(groupId, props)
            let header = Button{
                Key: "group:" + groupId,
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                Height: Math.Max(24.0, tokens.ControlHeightFor(props.Density) - tokens.Spacing),
                Padding: props.Expanded ? Edges(0.0, tokens.ControlPaddingFor(props.Density) * 0.75) : Edges(0.0),
                Gap: tokens.Spacing,
                BorderWidth: 0.0,
                BorderRadius: tokens.ControlRadius * 0.75,
                BackgroundColor: Color.Transparent,
                Color: tokens.MutedText,
                FontSize: tokens.CaptionFontSize,
                FontWeight: float64(tokens.LabelFontWeight),
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                JustifyContent: props.Expanded ? JustifyContent.Start : JustifyContent.Center,
                BoxShadows: []BoxShadow{},
                HoverStyle: Style{BackgroundColor: tokens.Hover, Color: tokens.Text},
                ActiveStyle: Style{BackgroundColor: tokens.Pressed, Color: tokens.Text},
                FocusStyle: tokens.FocusStyle,
                DisabledStyle: Style{BackgroundColor: Color.Transparent, Color: tokens.DisabledText},
                Class: "ghost",
                Disabled: props.Disabled,
                Cursor: props.Disabled ? Cursor.Default : Cursor.Pointer,
                OnClick: props.Disabled ? Callback.Empty : Callback(() -> toggleGroup(groupId)),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Button,
                    Name: group.Label,
                    Expanded: groupExpanded,
                },
                ControlGlyphs.Icon(groupExpanded ? ControlGlyphs.ChevronDown : collapsedChevron, 14.0),
            }
            if props.Expanded {
                header.Add(
                    Text{
                        Content: group.Label,
                        TextWrap: TextWrap.NoWrap,
                        TextTrimming: TextTrimming.Ellipsis,
                        MinWidth: 0.0,
                        FlexShrink: 1.0,
                    }
                )
            }
            root.Add(header)
            if groupExpanded {
                let groupItems IReadOnlyList[NavigationItem] = group.Items ?? []NavigationItem{}
                for index in 0 ... groupItems.Count {
                    root.Add(buildItemButton(groupItems[index], tabStop, props, tokens))
                }
            }
        }

        if bottomItems.Count > 0 {
            root.Add(Container{Key: "spacer", FlexGrow: 1.0, MinHeight: tokens.Spacing})
            for index in 0 ... bottomItems.Count {
                root.Add(buildItemButton(bottomItems[index], tabStop, props, tokens))
            }
        }

        return root
    }

    private func registerItem(item NavigationItem, seen HashSet[string], isVisible bool) {
        let id = item.Id
        if String.IsNullOrEmpty(id) || !seen.Add(id) {
            throw ArgumentException("NavigationRail item IDs must be nonempty and unique")
        }
        if !handles.ContainsKey(id) {
            handles.Add(id, ElementHandle())
        }
        if isVisible {
            visibleItems.Add(item)
        }
    }

    private func buildItemButton(item NavigationItem, tabStop string?, props NavigationRail, tokens WidgetTokens) Blob {
        let id = item.Id
        let label = item.Label ?? id
        let selected = id == props.SelectedId
        let itemDisabled = props.Disabled || item.Disabled

        let btn = Button{
            Key: id,
            Handle: handles[id],
            Position: PositionType.Relative,
            DefaultStyle: tokens.NavRailItemDefault(selected),
            Class: WidgetStyles.MergeClass("ghost", selected ? "selected" : nil),
            BasedOn: tokens.NavRailItemLayout(props.Expanded, props.Density),
            Disabled: itemDisabled,
            Focusable: !itemDisabled,
            TabStop: id == tabStop,
            Cursor: itemDisabled ? Cursor.Default : Cursor.Pointer,
            OnClick: itemDisabled ? Callback.Empty : Callback(() -> selectItem(id)),
            OnFocus: (_ FocusEvent) -> onItemFocus(id),
            OnBlur: (_ FocusEvent) -> onItemBlur(id),
            OnKeyDown: (e KeyEvent) -> handleItemKey(id, e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Tab,
                Name: item.AccessibilityName ?? label,
                Selected: selected,
            },
        }
        if let istyle = props.ItemStyle {
            btn.BasedOn = istyle
        }

        if props.Expanded {
            if let icon = item.Icon {
                btn.Add(icon)
            }
            btn.Add(
                Text{
                    Content: label,
                    FlexGrow: 1.0,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                }
            )
            if let badgeText = item.Badge && !String.IsNullOrEmpty(badgeText) {
                btn.Add(Badge(badgeText).Build())
            }
        } else {
            if let icon = item.Icon {
                btn.Add(icon)
            } else {
                btn.Add(
                    Text{
                        Content: label.Length > 0 ? label.Substring(0, 1) : "",
                        FontWeight: float64(tokens.LabelFontWeight),
                        TextWrap: TextWrap.NoWrap,
                    }
                )
            }
            if let badgeText = item.Badge && !String.IsNullOrEmpty(badgeText) {
                btn.Add(
                    Container{
                        Key: "badge",
                        Position: PositionType.Absolute,
                        Top: 2.0,
                        End: 2.0,
                        HitTestSelf: false,
                        Badge(badgeText).Build(),
                    }
                )
            }
        }

        return btn
    }

    private func isGroupExpanded(groupId string, props NavigationRail) bool {
        if let controlled = props.ExpandedGroupIds {
            for index in 0 ... controlled.Count {
                if controlled[index] == groupId {
                    return true
                }
            }
            return false
        }
        return !collapsedGroups.Contains(groupId)
    }

    private func toggleGroup(groupId string) {
        if Props.Disabled {
            SkipRebuild()
            return
        }
        if Props.OnExpandedGroupIdsChange.IsEmpty {
            if Props.ExpandedGroupIds != nil {
                SkipRebuild()
                return
            }
            if collapsedGroups.Contains(groupId) {
                collapsedGroups.Remove(groupId)
            } else {
                collapsedGroups.Add(groupId)
            }
            return
        }
        let groups IReadOnlyList[NavigationGroup] = Props.Groups ?? []NavigationGroup{}
        let next = List[string]()
        for index in 0 ... groups.Count {
            let gid = groups[index].Id
            let wasExpanded = isGroupExpanded(gid, Props)
            let nowExpanded = gid == groupId ? !wasExpanded : wasExpanded
            if nowExpanded {
                next.Add(gid)
            }
        }
        Props.OnExpandedGroupIdsChange.Invoke(next.ToArray())
    }

    private func selectItem(id string) {
        if Props.Disabled {
            return
        }
        for index in 0 ... visibleItems.Count {
            if visibleItems[index].Id == id {
                if !visibleItems[index].Disabled {
                    Props.OnSelect.Invoke(id)
                }
                return
            }
        }
    }

    private func handleItemKey(id string, e KeyEvent) bool {
        if Props.Disabled || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        var current = -1
        for index in 0 ... visibleItems.Count {
            if visibleItems[index].Id == id {
                if visibleItems[index].Disabled {
                    return false
                }
                current = index
                break
            }
        }
        if current < 0 {
            return false
        }
        let next = RovingFocus.Next[NavigationItem](
            visibleItems,
            current,
            e.Key,
            AccessibilityOrientation.Vertical,
            true,
            (item NavigationItem) -> item.Disabled
        )
        if next < 0 {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        let nextId = visibleItems[next].Id
        if handles.TryGetValue(nextId, out var handle) {
            let _ = handle.Focus()
            let _ = handle.ScrollIntoView()
        }
        return true
    }

    private func onItemFocus(id string) {
        if hasFocus && focusedId == id {
            SkipRebuild()
            return
        }
        focusedId = id
        hasFocus = true
    }

    private func onItemBlur(id string) {
        if !hasFocus || focusedId != id {
            SkipRebuild()
            return
        }
        hasFocus = false
    }
}
