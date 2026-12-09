package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Selects whether arrow-key focus immediately activates a tab or waits for explicit activation.
public enum TabActivation {
    /// Selects a tab as keyboard focus moves to it.
    Automatic;
    /// Moves focus without selecting until the user explicitly activates the tab.
    Manual
}

/// Selects the edge of the content area where tabs are placed.
public enum TabPlacement {
    /// Places horizontal tabs above the associated content.
    Top;
    /// Places horizontal tabs below the associated content.
    Bottom;
    /// Places vertical tabs along the start edge of the associated content.
    Start;
    /// Places vertical tabs along the end edge of the associated content.
    End
}

/// Describes a keyboard-requested tab reorder target.
public data struct TabReorder {
    private var id string = ""
    private var index int32

    /// Creates an empty tab reorder event payload.
    public init() { }

    /// Creates a tab reorder payload with the moved tab identifier and target index.
    public init(id string, index int32) {
        this.id = id
        this.index = index
    }

    /// Gets the identifier of the tab being moved.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the requested zero-based destination index in the tab list.
    public prop Index int32 {
        get -> index;
        init -> index = value
    }
}

/// Displays a controlled peer-navigation tab strip with roving focus, optional close and add actions, and overflow menu support.
public data struct TabBar {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[NavigationItem]?
    private var selectedId string?
    private var onSelect Callback[string]
    private var activation TabActivation
    private var placement TabPlacement
    private var pinnedIds IReadOnlyList[string]?
    private var dirtyIds IReadOnlyList[string]?
    private var previewId string?
    private var overflowMenu bool
    private var density Density
    private var disabled bool
    private var onClose Callback[string]
    private var onAdd Callback
    private var onReorder Callback[TabReorder]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var tabStyle Style?

    /// Creates an empty tab bar.
    public init() { }

    /// Creates a tab bar with items, a selected identifier, and an optional selection callback.
    public init(
        items IReadOnlyList[NavigationItem],
        selectedId string?,
        onSelect Callback[string] = default(Callback[string])
    ) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
    }

    /// Gets the reconciliation key for the mounted tab bar cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root tab list container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the ordered tabs with unique, nonempty identifiers. Nil resolves to an empty list.
    public prop Items IReadOnlyList[NavigationItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets the controlled selected tab identifier.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets the callback invoked with the identifier of an activated tab.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets whether arrow-key navigation selects tabs automatically or requires explicit activation.
    public prop Activation TabActivation {
        get -> activation;
        init -> activation = value
    }
    /// Gets the edge placement and orientation of the tab strip.
    public prop Placement TabPlacement {
        get -> placement;
        init -> placement = value
    }
    /// Gets tab identifiers that are pinned and omit close actions.
    public prop PinnedIds IReadOnlyList[string]? {
        get -> pinnedIds;
        init -> pinnedIds = value
    }
    /// Gets tab identifiers that display an unsaved dirty indicator dot.
    public prop DirtyIds IReadOnlyList[string]? {
        get -> dirtyIds;
        init -> dirtyIds = value
    }
    /// Gets the identifier of the temporary preview tab rendered in italic text.
    public prop PreviewId string? {
        get -> previewId;
        init -> previewId = value
    }
    /// Gets whether horizontal tabs show only whole tabs with a trailing overflow menu button.
    public prop OverflowMenu bool {
        get -> overflowMenu;
        init -> overflowMenu = value
    }
    /// Gets the spacing and target-size density applied to tab controls.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether all tabs and chrome actions reject user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the callback invoked when an unpinned tab close action is triggered. Empty hides close buttons.
    public prop OnClose Callback[string] {
        get -> onClose;
        init -> onClose = value
    }
    /// Gets the callback invoked when the add-tab button is activated. Empty hides the add button.
    public prop OnAdd Callback {
        get -> onAdd;
        init -> onAdd = value
    }
    /// Gets the callback invoked when Ctrl+Shift+Arrow requests moving a tab to a new index.
    public prop OnReorder Callback[TabReorder] {
        get -> onReorder;
        init -> onReorder = value
    }
    /// Gets the accessible name for the tab list. Nil uses "Tabs".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on each tab button.
    public prop TabStyle Style? {
        get -> tabStyle;
        init -> tabStyle = value
    }

    /// Mounts a stateful tab bar cell for these props.
    public func Build() Blob -> Cell.Mount[TabBar, TabBarCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget TabBar) Blob -> widget.Build()
}

internal class TabBarCell : Cell[TabBar] {
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private var focusedId string?
    private var hasFocus bool
    private var rightToLeft bool

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        let items IReadOnlyList[NavigationItem] = props.Items ?? []NavigationItem{}
        let vertical = props.Placement == TabPlacement.Start || props.Placement == TabPlacement.End
        let seen = HashSet[string](StringComparer.Ordinal)
        var firstEnabled string?
        var selectedEnabled string?
        var focusedEnabled string?

        for index in 0 ... items.Count {
            let item = items[index]
            let id = item.Id
            if String.IsNullOrEmpty(id) || !seen.Add(id) {
                throw ArgumentException("Tab IDs must be nonempty and unique")
            }
            if !handles.ContainsKey(id) {
                handles.Add(id, ElementHandle())
            }
            if !props.Disabled && !item.Disabled {
                if firstEnabled == nil {
                    firstEnabled = id
                }
                if selectedEnabled == nil && id == props.SelectedId {
                    selectedEnabled = id
                }
                if hasFocus && id == focusedId {
                    focusedEnabled = id
                }
            }
        }

        if handles.Count > seen.Count {
            var stale List[string]?
            for entry in handles {
                if !seen.Contains(entry.Key) {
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

        let tabStop = focusedEnabled ?? selectedEnabled ?? firstEnabled
        let showOverflow = props.OverflowMenu && !vertical
        let hasTrailingControls = showOverflow || !props.OnAdd.IsEmpty
        let placementIndex = int32(props.Placement)

        let tabStrip = Container{
            Key: hasTrailingControls ? "strip" : nil,
            FlexDirection: vertical ? FlexDirection.Column : FlexDirection.Row,
            AlignItems: vertical ? AlignItems.Stretch : AlignItems.Center,
            Gap: tokens.Spacing * 0.5,
            MinWidth: 0.0,
            MinHeight: 0.0,
            OverflowX: vertical || showOverflow ? Overflow.Hidden : Overflow.Scroll,
            OverflowY: vertical ? Overflow.Scroll : Overflow.Hidden,
        }

        var visibleIndex int32 = -1
        let activeForLayout = focusedEnabled ?? props.SelectedId
        for index in 0 ... items.Count {
            let item = items[index]
            let id = item.Id
            if id == activeForLayout {
                visibleIndex = index
            }
            let label = item.Label ?? id
            let selected = id == props.SelectedId
            let pinned = containsId(props.PinnedIds, id)
            let dirty = containsId(props.DirtyIds, id)
            let tabDisabled = props.Disabled || item.Disabled
            let showClose = !props.OnClose.IsEmpty && !pinned && !tabDisabled
            let h = tokens.ControlHeightFor(props.Density)
            let pad = tokens.ControlPaddingFor(props.Density)
            let closeInset = Math.Max(4.0, pad - 6.0)
            let endPad = showClose ? (closeInset + 20.0 + 6.0) : pad

            let btn = Button{
                Key: "tab",
                Handle: handles[id],
                DefaultStyle: Style{
                    Gap: tokens.ControlGap,
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Start,
                    FocusStyle: Style{
                        OutlineWidth: Math.Max(1.0, tokens.FocusRingWidth),
                        OutlineColor: tokens.Focus,
                        OutlineOffset: -tokens.FocusRingWidth,
                    },
                },
                Class: "ghost",
                BasedOn: Style{
                    Width: vertical ? Length.Percent(100.0) : Length.Auto,
                    Height: Length.Percent(100.0),
                    MinWidth: 0.0,
                    Padding: 0.0,
                    PaddingStart: pad,
                    PaddingEnd: endPad,
                    BorderWidth: 0.0,
                    BorderRadius: 0.0,
                    BackgroundColor: Color.Transparent,
                    BoxShadows: []BoxShadow{},
                    HoverStyle: Style{BackgroundColor: Color.Transparent},
                    ActiveStyle: Style{BackgroundColor: Color.Transparent},
                },
                FlexGrow: vertical ? 1.0 : 0.0,
                FlexShrink: vertical ? 1.0 : 0.0,
                Disabled: tabDisabled,
                Focusable: !tabDisabled,
                TabStop: id == tabStop,
                Cursor: tabDisabled ? Cursor.Default : Cursor.Pointer,
                OnClick: tabDisabled ? Callback.Empty : Callback(() -> selectTab(id)),
                OnFocus: (_ FocusEvent) -> onTabFocus(id),
                OnBlur: (_ FocusEvent) -> onTabBlur(id),
                OnKeyDown: (e KeyEvent) -> handleTabKey(id, e),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Tab,
                    Name: item.AccessibilityName ?? item.Label ?? id,
                    Selected: selected,
                },
            }
            if let icon = item.Icon {
                btn.Add(icon)
            }
            btn.Add(
                Text{
                    Content: label,
                    FontStyle: id == props.PreviewId ? FontStyle.Italic : FontStyle.Normal,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                    MinWidth: 0.0,
                    FlexShrink: 1.0,
                }
            )
            if dirty {
                btn.Add(
                    Container{
                        Key: "dirty",
                        Width: 6.0,
                        Height: 6.0,
                        BorderRadius: 3.0,
                        BackgroundColor: tokens.Accent,
                        FlexShrink: 0.0,
                        Accessibility: Accessibility{Hidden: true},
                    }
                )
            }
            if let badgeText = item.Badge && !String.IsNullOrEmpty(badgeText) {
                btn.Add(Badge(badgeText).Build())
            }

            let wrapper = Row{
                Key: id,
                Position: PositionType.Relative,
                AlignItems: AlignItems.Center,
                FlexShrink: 0.0,
                Width: vertical ? Length.Percent(100.0) : Length.Auto,
                MinWidth: 0.0,
                DefaultStyle: tokens.TabItemDefault(selected, placementIndex),
                Class: WidgetStyles.MergeClass("ghost", selected ? "selected" : nil),
                BasedOn: tokens.TabItemLayout(vertical, props.Density),
                btn,
            }
            if let ts = props.TabStyle {
                wrapper.BasedOn = ts
            }
            if tabDisabled {
                wrapper.Color = tokens.DisabledText
                wrapper.HoverStyle = Style{
                    BackgroundColor: selected ? tokens.Active : Color.Transparent,
                    Color: tokens.DisabledText,
                }
            }
            if showClose {
                wrapper.Add(
                    Button{
                        Key: "close",
                        Position: PositionType.Absolute,
                        End: closeInset,
                        Top: Math.Max(0.0, (h - 20.0) * 0.5),
                        DefaultStyle: tokens.TabCloseButtonDefault,
                        Class: "ghost",
                        BasedOn: tokens.TabCloseButtonLayout,
                        TabStop: false,
                        Cursor: Cursor.Pointer,
                        OnClick: Callback(() -> Props.OnClose.Invoke(id)),
                        Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Close ${label}"},
                        ControlGlyphs.Icon(ControlGlyphs.Close, 12.0),
                    }
                )
            }
            if selected {
                let marker = Container{
                    Key: "indicator",
                    Position: PositionType.Absolute,
                    BackgroundColor: tokens.Accent,
                    HitTestSelf: false,
                    Accessibility: Accessibility{Hidden: true},
                }
                if vertical {
                    marker.Width = 2.0
                    marker.Top = 0.0
                    marker.Bottom = 0.0
                    if props.Placement == TabPlacement.Start {
                        marker.End = 0.0
                    } else {
                        marker.Start = 0.0
                    }
                } else {
                    marker.Height = 2.0
                    marker.Left = 0.0
                    marker.Right = 0.0
                    if props.Placement == TabPlacement.Bottom {
                        marker.Top = 0.0
                    } else {
                        marker.Bottom = 0.0
                    }
                }
                wrapper.Add(marker)
            }
            tabStrip.Add(wrapper)
        }

        let rootAccessibility = Accessibility{
            Role: AccessibilityRole.TabList,
            Name: props.AccessibilityName ?? "Tabs",
            Orientation: vertical ? AccessibilityOrientation.Vertical : AccessibilityOrientation.Horizontal,
        }

        if !hasTrailingControls {
            tabStrip.Handle = props.Handle
            tabStrip.DefaultStyle = tokens.TabBarRootDefault(vertical)
            tabStrip.Class = props.Class
            if let s = props.Style {
                tabStrip.BasedOn = s
            }
            tabStrip.Accessibility = rootAccessibility
            return tabStrip
        }

        tabStrip.FlexGrow = 1.0
        tabStrip.FlexShrink = 1.0
        tabStrip.FlexBasis = 0.0
        if showOverflow {
            tabStrip.Layout = WholeTabsLayout(visibleIndex, tokens.Spacing * 0.5, rightToLeft)
        }

        let root = Container{
            Handle: props.Handle,
            DefaultStyle: tokens.TabBarRootDefault(vertical),
            Class: props.Class,
            BasedOn: props.Style,
            FlexDirection: vertical ? FlexDirection.Column : FlexDirection.Row,
            AlignItems: vertical ? AlignItems.Stretch : AlignItems.Center,
            Accessibility: rootAccessibility,
            tabStrip,
        }

        if !props.OnAdd.IsEmpty {
            root.Add(
                IconButton{
                    Key: "add",
                    Icon: ControlGlyphs.Icon(ControlGlyphs.Plus, 16.0),
                    Variant: ButtonVariant.Ghost,
                    Density: props.Density,
                    Disabled: props.Disabled,
                    AccessibilityName: "Add tab",
                    OnClick: props.OnAdd,
                }.Build()
            )
        }

        if showOverflow {
            let overflowEntries = [items.Count]MenuItem
            for index in 0 ... items.Count {
                let item = items[index]
                overflowEntries[index] = MenuItem{
                    Id: item.Id,
                    Label: item.Label ?? item.Id,
                    Leading: item.Icon,
                    Checked: item.Id == props.SelectedId ? true : nil,
                    Disabled: props.Disabled || item.Disabled,
                }
            }
            let overflowSize = tokens.ControlHeightFor(props.Density)
            root.Add(
                MenuButton{
                    Key: "overflow",
                    Trigger: ControlGlyphs.Icon(ControlGlyphs.MoreHorizontal, 16.0),
                    Class: "ghost",
                    Style: Style{
                        BasedOn: tokens.IconButtonDefault(int32(ButtonVariant.Ghost), false),
                        Width: overflowSize,
                        Height: overflowSize,
                    },
                    Density: props.Density,
                    Disabled: props.Disabled || items.Count == 0,
                    Items: overflowEntries,
                    OnSelect: Callback[string]((id string) -> selectTab(id)),
                    AccessibilityName: "More tabs",
                }.Build()
            )
        }

        return root
    }

    private func isEnabled(id string) bool {
        if Props.Disabled {
            return false
        }
        guard let items = Props.Items else {
            return false
        }
        for index in 0 ... items.Count {
            if items[index].Id == id {
                return !items[index].Disabled
            }
        }
        return false
    }

    private func selectTab(id string) {
        if !isEnabled(id) {
            return
        }
        if handles.TryGetValue(id, out var handle) {
            let _ = handle.ScrollIntoView()
        }
        Props.OnSelect.Invoke(id)
    }

    private func handleTabKey(id string, e KeyEvent) bool {
        if !isEnabled(id) {
            return false
        }
        if e.Key == Key.Delete || (e.Key == Key.W && e.Modifiers.HasPrimary) {
            if !Props.OnClose.IsEmpty && !containsId(Props.PinnedIds, id) {
                e.PreventDefault()
                e.StopPropagation()
                if !e.Repeat {
                    Props.OnClose.Invoke(id)
                }
                return true
            }
            return false
        }
        guard let items = Props.Items else {
            return false
        }
        var current = -1
        for index in 0 ... items.Count {
            if items[index].Id == id {
                current = index
                break
            }
        }
        if current < 0 {
            return false
        }
        let vertical = Props.Placement == TabPlacement.Start || Props.Placement == TabPlacement.End
        let next = RovingFocus.Next[NavigationItem](
            items,
            current,
            e.Key,
            vertical ? AccessibilityOrientation.Vertical : AccessibilityOrientation.Horizontal,
            true,
            (item NavigationItem) -> item.Disabled,
            rightToLeft
        )
        if next < 0 {
            return false
        }
        if e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            if e.Modifiers.HasCtrl && e.Modifiers.HasShift && !e.Modifiers.HasAlt && !e.Modifiers.HasSuper
            && !Props.OnReorder.IsEmpty {
                e.PreventDefault()
                e.StopPropagation()
                if !e.Repeat {
                    Props.OnReorder.Invoke(TabReorder(id, next))
                }
                return true
            }
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        let nextId = items[next].Id
        if handles.TryGetValue(nextId, out var handle) {
            let _ = handle.Focus()
            let _ = handle.ScrollIntoView()
        }
        if Props.Activation == TabActivation.Automatic {
            selectTab(nextId)
        }
        return true
    }

    private func onTabFocus(id string) {
        if hasFocus && focusedId == id {
            SkipRebuild()
            return
        }
        focusedId = id
        hasFocus = true
    }

    private func onTabBlur(id string) {
        if !hasFocus || focusedId != id {
            SkipRebuild()
            return
        }
        hasFocus = false
    }

    shared {
        private func containsId(ids IReadOnlyList[string]?, target string) bool {
            guard let list = ids else {
                return false
            }
            for index in 0 ... list.Count {
                if list[index] == target {
                    return true
                }
            }
            return false
        }
    }
}

internal class WholeTabsLayout : LayoutAlgorithm {
    private let visible int32
    private let gap float64
    private let rightToLeft bool

    internal init(visible int32, gap float64, rightToLeft bool) {
        this.visible = visible
        this.gap = gap
        this.rightToLeft = rightToLeft
    }

    public func Measure(context LayoutContext, available LayoutSize) LayoutSize {
        var width = 0.0
        var height = 0.0
        for index in 0 ... context.ChildCount {
            let size = context.MeasureChild(index, LayoutSize(Double.PositiveInfinity, available.Height))
            width += size.Width + (index > 0 ? gap : 0.0)
            height = Math.Max(height, size.Height)
        }
        let measuredWidth = Double.IsFinite(available.Width) ? Math.Min(available.Width, width) : width
        return LayoutSize(measuredWidth, height)
    }

    public func Arrange(context LayoutContext, finalSize LayoutSize) {
        let count = context.ChildCount
        let widths = [count]float64
        for index in 0 ... count {
            widths[index] = context.MeasureChild(index, LayoutSize(Double.PositiveInfinity, finalSize.Height)).Width
        }
        var start int32 = 0
        var end = findEnd(widths, start, finalSize.Width)
        while visible >= end && start < visible {
            start++
            end = findEnd(widths, start, finalSize.Width)
        }
        var x = 0.0
        for index in 0 ... count {
            if index >= start && index < end {
                let x0 = rightToLeft ? finalSize.Width - x - widths[index] : x
                context.ArrangeChild(index, ElementRect{X: x0, Y: 0.0, Width: widths[index], Height: finalSize.Height})
                x += widths[index] + gap
            } else {
                let offX = rightToLeft ? -widths[index] - gap : finalSize.Width + gap
                context.ArrangeChild(
                    index,
                    ElementRect{X: offX, Y: 0.0, Width: widths[index], Height: finalSize.Height}
                )
            }
        }
    }

    private func findEnd(widths[]float64, start int32, width float64) int32 {
        var x = 0.0
        var index = start
        while index < widths.Length && (index == start || x + widths[index] <= width) {
            x += widths[index] + gap
            index++
        }
        return index
    }
}
