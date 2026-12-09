package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Describes one status bar entry anchored to the start or end region.
public data struct StatusBarItem {
    private var id string = ""
    private var icon Blob?
    private var text string?
    private var tooltip string?
    private var busy bool
    private var priority int32
    private var disabled bool
    private var onClick Callback
    private var menuItems IReadOnlyList[MenuItem]?
    private var onMenuSelect Callback[string]

    /// Initializes an empty status bar item.
    public init() { }

    /// Initializes a status bar item with an identifier, text, optional click callback, and overflow priority.
    public init(id string, text string, onClick Callback = default(Callback), priority int32 = 0) {
        this.id = id
        this.text = text
        this.onClick = onClick
        this.priority = priority
    }

    /// Gets or initializes the nonempty item identifier, unique across Start and End regions.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets or initializes optional leading icon content.
    public prop Icon Blob? {
        get -> icon;
        init -> icon = value
    }
    /// Gets or initializes visible status text.
    public prop Text string? {
        get -> text;
        init -> text = value
    }
    /// Gets or initializes optional hover tooltip text for this item.
    public prop Tooltip string? {
        get -> tooltip;
        init -> tooltip = value
    }
    /// Gets or initializes whether a compact spinner is shown before the icon and text.
    public prop Busy bool {
        get -> busy;
        init -> busy = value
    }
    /// Gets or initializes relative visibility priority when space is limited. Higher values remain visible longer.
    public prop Priority int32 {
        get -> priority;
        init -> priority = value
    }
    /// Gets or initializes whether interactive actions on this item reject input.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the callback invoked when a clickable status item is activated.
    public prop OnClick Callback {
        get -> onClick;
        init -> onClick = value
    }
    /// Gets or initializes menu items shown when this item opens a popup menu.
    public prop MenuItems IReadOnlyList[MenuItem]? {
        get -> menuItems;
        init -> menuItems = value
    }
    /// Gets or initializes the callback invoked with the activated menu item identifier.
    public prop OnMenuSelect Callback[string] {
        get -> onMenuSelect;
        init -> onMenuSelect = value
    }
}

/// A horizontal status bar with start and end regions that hides lowest-priority items when width overflows.
public data struct StatusBar {
    private var key string?
    private var handle ElementHandle?
    private var start IReadOnlyList[StatusBarItem]?
    private var end IReadOnlyList[StatusBarItem]?
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Initializes an empty status bar.
    public init() { }

    /// Initializes a status bar with start items and optional end items.
    public init(start IReadOnlyList[StatusBarItem]?, end IReadOnlyList[StatusBarItem]? = nil) {
        this.start = start
        this.end = end
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the mounted element handle for the root bar.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes items placed at the leading edge of the status bar.
    public prop Start IReadOnlyList[StatusBarItem]? {
        get -> start;
        init -> start = value
    }
    /// Gets or initializes items placed at the trailing edge of the status bar.
    public prop End IReadOnlyList[StatusBarItem]? {
        get -> end;
        init -> end = value
    }
    /// Gets or initializes the accessible name override for the status bar.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names for the root bar.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied to the root bar.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes the style override applied to status items.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful status bar cell for these props.
    public func Build() Blob -> Cell.Mount[StatusBar, StatusBarCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget StatusBar) Blob -> widget.Build()
}

internal class StatusBarCell : Cell[StatusBar], IDisposable {
    private let internalHandle ElementHandle = ElementHandle()
    private var subscribedRoot ElementHandle?
    private let itemHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](
        StringComparer.Ordinal
    )
    private let itemHandlers Dictionary[string, Action[ElementMetrics]] = Dictionary[string, Action[ElementMetrics]](
        StringComparer.Ordinal
    )
    private let widths Dictionary[string, float64] = Dictionary[string, float64](StringComparer.Ordinal)
    private let previous Dictionary[string, StatusBarItem] = Dictionary[string, StatusBarItem](StringComparer.Ordinal)
    private var rootWidth float64
    private var openMenuId string?
    private var disposed bool

    public init() { }

    protected override func Unmounting() {
        Dispose()
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        if let root = subscribedRoot {
            root.MetricsChanged -= onRootMetrics
            subscribedRoot = nil
        }
        for entry in itemHandlers {
            if itemHandles.TryGetValue(entry.Key, out var h) {
                h.MetricsChanged -= entry.Value
            }
        }
        itemHandlers.Clear()
        itemHandles.Clear()
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let effectiveHandle = props.Handle ?? internalHandle
        bindRootHandle(effectiveHandle)

        let startItems IReadOnlyList[StatusBarItem] = props.Start ?? []StatusBarItem{}
        let endItems IReadOnlyList[StatusBarItem] = props.End ?? []StatusBarItem{}
        let allItems = List[StatusBarItem](startItems.Count + endItems.Count)
        for index in 0 ... startItems.Count {
            allItems.Add(startItems[index])
        }
        for index in 0 ... endItems.Count {
            allItems.Add(endItems[index])
        }

        let ids = HashSet[string](StringComparer.Ordinal)
        for index in 0 ... allItems.Count {
            let item = allItems[index]
            if String.IsNullOrEmpty(item.Id) || !ids.Add(item.Id) {
                throw ArgumentException("StatusBar item IDs must be nonempty and unique.")
            }
            let hasMenu = (item.MenuItems?.Count ?? 0) > 0
            if previous.TryGetValue(item.Id, out var old) {
                let oldHasMenu = (old.MenuItems?.Count ?? 0) > 0
                if old.Text != item.Text
                || old.Busy != item.Busy
                || !Object.ReferenceEquals(old.Icon, item.Icon)
                || oldHasMenu != hasMenu {
                    widths.Remove(item.Id)
                }
            }
            previous[item.Id] = item
        }

        pruneRemovedItems(ids)

        let hidden = computeHiddenItems(allItems, startItems.Count, tokens)
        if let openId = openMenuId && (!ids.Contains(openId) || hidden.Contains(openId)) {
            openMenuId = nil
        }

        let startRow = Row{Key: "start", AlignItems: AlignItems.Center, Gap: tokens.Spacing, FlexShrink: 0.0}
        let endRow = Row{Key: "end", AlignItems: AlignItems.Center, Gap: tokens.Spacing, FlexShrink: 0.0}

        for index in 0 ... allItems.Count {
            let item = allItems[index]
            if hidden.Contains(item.Id) {
                continue
            }
            let built = buildItem(item, tokens)
            if index < startItems.Count {
                startRow.Add(built)
            } else {
                endRow.Add(built)
            }
        }

        return Row{
            Handle: effectiveHandle,
            DefaultStyle: tokens.StatusBarDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Status,
                Name: props.AccessibilityName ?? "Status bar",
            },
            startRow,
            Container{Key: "spacer", FlexGrow: 1.0, MinWidth: 0.0},
            endRow,
        }
    }

    private func bindRootHandle(handle ElementHandle) {
        if disposed || Object.ReferenceEquals(subscribedRoot, handle) {
            return
        }
        if let prev = subscribedRoot {
            prev.MetricsChanged -= onRootMetrics
        }
        subscribedRoot = handle
        handle.MetricsChanged += onRootMetrics
    }

    private func pruneRemovedItems(ids HashSet[string]) {
        var removed List[string]?
        for entry in itemHandles {
            if !ids.Contains(entry.Key) {
                if removed == nil {
                    removed = List[string]()
                }
                removed.Add(entry.Key)
            }
        }
        if let stale = removed {
            for id in stale {
                if itemHandles.TryGetValue(id, out var h) && itemHandlers.TryGetValue(id, out var handler) {
                    h.MetricsChanged -= handler
                }
                itemHandles.Remove(id)
                itemHandlers.Remove(id)
                widths.Remove(id)
                previous.Remove(id)
            }
        }
    }

    private func computeHiddenItems(allItems List[StatusBarItem], startCount int32, tokens WidgetTokens) HashSet[
        string
    ] {
        let hidden = HashSet[string](StringComparer.Ordinal)
        if rootWidth <= 0.0 || allItems.Count == 0 {
            return hidden
        }

        var total = 0.0
        var measuredStart = 0
        var measuredEnd = 0
        for index in 0 ... allItems.Count {
            if widths.TryGetValue(allItems[index].Id, out var measured) {
                total += measured
                if index < startCount {
                    measuredStart++
                } else {
                    measuredEnd++
                }
            }
        }
        if measuredStart > 1 {
            total += float64(measuredStart - 1) * tokens.Spacing
        }
        if measuredEnd > 1 {
            total += float64(measuredEnd - 1) * tokens.Spacing
        }
        if measuredStart > 0 && measuredEnd > 0 {
            total += tokens.ControlGap * 2.0
        }

        let available = rootWidth - tokens.ControlGap * 2.0
        if total <= available {
            return hidden
        }

        let order = List[int32](allItems.Count)
        for index in 0 ... allItems.Count {
            order.Add(index)
        }
        order.Sort(
            (a int32, b int32) -> {
                let cmp = allItems[a].Priority.CompareTo(allItems[b].Priority)
                return cmp != 0 ? cmp : a.CompareTo(b)
            }
        )

        for pos in 0 ... order.Count {
            if total <= available {
                break
            }
            let idx = order[pos]
            let item = allItems[idx]
            if widths.TryGetValue(item.Id, out var measured) {
                total -= measured
                if idx < startCount {
                    if measuredStart > 1 {
                        total -= tokens.Spacing
                    }
                    measuredStart--
                } else {
                    if measuredEnd > 1 {
                        total -= tokens.Spacing
                    }
                    measuredEnd--
                }
                hidden.Add(item.Id)
            }
        }

        return hidden
    }

    private func buildItem(item StatusBarItem, tokens WidgetTokens) Blob {
        let itemId = item.Id
        var built Blob
        if let menuItems = item.MenuItems && menuItems.Count > 0 {
            var leading Blob?
            if item.Busy {
                if let icon = item.Icon {
                    leading = Row{
                        Gap: tokens.Spacing,
                        AlignItems: AlignItems.Center,
                        Spinner{Key: "busy", Size: 12.0, Label: item.Text}.Build(),
                        icon,
                    }
                } else {
                    leading = Spinner{Key: "busy", Size: 12.0, Label: item.Text}.Build()
                }
            } else {
                leading = item.Icon
            }
            built = MenuButton{
                Key: "menu:" + itemId,
                Content: item.Text,
                Leading: leading,
                Trailing: ControlGlyphs.Icon(ControlGlyphs.ChevronDown, 12.0),
                Variant: ButtonVariant.Ghost,
                Density: Density.Compact,
                Disabled: item.Disabled,
                Placement: PortalPlacement.TopStart,
                Items: menuItems,
                Open: openMenuId == itemId,
                OnOpenChange: Callback[bool]((next bool) -> onMenuOpenChange(itemId, next)),
                OnSelect: item.OnMenuSelect,
                AccessibilityName: item.Text ?? itemId,
                Style: Props.ItemStyle ?? tokens.StatusBarItemDefault,
            }.Build()
        } else if !item.OnClick.IsEmpty {
            let button = Button{
                Key: "btn:" + itemId,
                DefaultStyle: tokens.StatusBarItemDefault,
                Class: "ghost",
                BasedOn: tokens.StatusBarItemLayout,
                Disabled: item.Disabled,
                Cursor: item.Disabled ? Cursor.Default : Cursor.Pointer,
                OnClick: item.Disabled ? Callback.Empty : item.OnClick,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Button,
                    Name: item.Text ?? itemId,
                    Busy: item.Busy,
                },
            }
            if let itemStyle = Props.ItemStyle {
                button.BasedOn = itemStyle
            }
            addItemContent(button.Children, item)
            built = button
        } else {
            let row = Row{
                Key: "static:" + itemId,
                DefaultStyle: tokens.StatusBarItemDefault,
                BasedOn: Props.ItemStyle,
                Accessibility: Accessibility{Role: AccessibilityRole.Text, Name: item.Text ?? itemId, Busy: item.Busy,},
            }
            addItemContent(row.Children, item)
            built = row
        }

        if let tip = item.Tooltip && !String.IsNullOrWhiteSpace(tip) {
            built = Tooltip{Key: "tip:" + itemId, Text: tip, Target: built}.Build()
        }

        if !itemHandles.TryGetValue(itemId, out var itemHandle) {
            itemHandle = ElementHandle()
            let handler Action[ElementMetrics] = (metrics ElementMetrics) -> {
                if disposed || !metrics.IsMounted {
                    return
                }
                let measured = metrics.BorderBox.Width
                if !widths.TryGetValue(itemId, out var prev) || Math.Abs(measured - prev) > 0.5 {
                    widths[itemId] = measured
                    Rebuild()
                }
            }
            itemHandle.MetricsChanged += handler
            itemHandles[itemId] = itemHandle
            itemHandlers[itemId] = handler
        }

        return Container{Key: itemId, Handle: itemHandle, FlexShrink: 0.0, AlignItems: AlignItems.Center, built}
    }

    private func addItemContent(target IList[Blob], item StatusBarItem) {
        if item.Busy {
            target.Add(Spinner{Key: "busy", Size: 12.0, Label: item.Text}.Build())
        }
        if let icon = item.Icon {
            target.Add(icon)
        }
        if let text = item.Text && !String.IsNullOrEmpty(text) {
            target.Add(Text{Content: text, TextWrap: TextWrap.NoWrap})
        }
    }

    private func onMenuOpenChange(id string, next bool) {
        let updated string? = next ? id : (openMenuId == id ? nil : openMenuId)
        if openMenuId != updated {
            openMenuId = updated
            Rebuild()
        }
    }

    private func onRootMetrics(metrics ElementMetrics) {
        if !disposed && metrics.IsMounted && Math.Abs(metrics.BorderBox.Width - rootWidth) > 0.5 {
            rootWidth = metrics.BorderBox.Width
            Rebuild()
        }
    }
}
