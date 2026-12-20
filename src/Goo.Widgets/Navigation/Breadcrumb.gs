package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Describes one path segment in a Breadcrumb trail. The last segment is the current location.
public data struct BreadcrumbItem {
    private var id string = ""
    private var label string?
    private var icon Blob?

    /// Creates an empty breadcrumb item.
    public init() { }

    /// Creates a breadcrumb item with a stable identifier, visible label, and optional icon.
    public init(id string, label string, icon Blob? = nil) {
        this.id = id
        this.label = label
        this.icon = icon
    }

    /// Gets the stable, nonempty segment identifier unique within the breadcrumb trail.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the visible and accessible label text. Nil falls back to Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets optional leading icon content rendered before the label.
    public prop Icon Blob? {
        get -> icon;
        init -> icon = value
    }
}

/// Displays a keyboard-navigable path trail that collapses overflowing middle segments into a menu and supports optional sibling menus.
public data struct Breadcrumb {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[BreadcrumbItem]?
    private var onSelect Action[string]?
    private var keepStart int32?
    private var keepEnd int32?
    private var siblingItems Func[string, IReadOnlyList[BreadcrumbItem]]?
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Creates an empty breadcrumb trail.
    public init() { }

    /// Creates a breadcrumb trail with path items and an optional selection callback.
    public init(items IReadOnlyList[BreadcrumbItem], onSelect Action[string]? = nil) {
        this.items = items
        this.onSelect = onSelect
    }

    /// Gets the reconciliation key for the mounted breadcrumb cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root row container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the ordered path segments from root to current location. IDs must be nonempty and unique.
    public prop Items IReadOnlyList[BreadcrumbItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets the callback invoked with the identifier of a selected ancestor or sibling segment.
    public prop OnSelect Action[string]? {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets the number of leading segments kept visible when collapsing overflow. Nil uses 1.
    public prop KeepStart int32? {
        get -> keepStart;
        init -> keepStart = value
    }
    /// Gets the number of trailing segments kept visible when collapsing overflow. Nil uses 2.
    public prop KeepEnd int32? {
        get -> keepEnd;
        init -> keepEnd = value
    }
    /// Gets an optional callback returning sibling destinations for a segment identifier.
    public prop SiblingItems Func[string, IReadOnlyList[BreadcrumbItem]]? {
        get -> siblingItems;
        init -> siblingItems = value
    }
    /// Gets the accessible name for the breadcrumb group. Nil uses "Breadcrumb".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root row.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the root row.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through Element.Style on each interactive segment button.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful breadcrumb cell for these props.
    public func Build() Blob -> Cell.Mount[Breadcrumb, BreadcrumbCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Breadcrumb) Blob -> widget.Build()
}

internal class BreadcrumbCell : Cell[Breadcrumb], IDisposable {
    private let internalRootHandle ElementHandle = ElementHandle()
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private let widths Dictionary[string, float64] = Dictionary[string, float64](StringComparer.Ordinal)
    private let orderedIds List[string] = List[string]()
    private let visibleLinkIds List[string] = List[string]()
    private var attachedRootHandle ElementHandle?
    private var firstHidden int32 = -1
    private var lastHidden int32 = -1
    private var focusedId string?
    private var hasFocus bool
    private var rightToLeft bool
    private var cachedSpacing float64 = 4.0
    private var cachedFontSize float64 = 14.0
    private var cachedControlPadding float64 = 12.0

    public init() { }

    protected override func Unmounting() {
        Dispose()
    }

    public func Dispose() {
        if let prev = attachedRootHandle {
            prev.MetricsChanged -= onMetricsChanged
            attachedRootHandle = nil
        }
        for handle in handles.Values {
            handle.MetricsChanged -= onMetricsChanged
        }
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        let effectiveRoot = props.Handle ?? internalRootHandle
        attachRootHandle(effectiveRoot)

        let metricsChanged = tokens.FontSize != cachedFontSize
        || tokens.Spacing != cachedSpacing
        || tokens.ControlPadding != cachedControlPadding
        cachedFontSize = tokens.FontSize
        cachedSpacing = tokens.Spacing
        cachedControlPadding = tokens.ControlPadding

        let items IReadOnlyList[BreadcrumbItem] = props.Items ?? []BreadcrumbItem{}
        let idsChanged = haveIdsChanged(items)
        if idsChanged || metricsChanged {
            for handle in handles.Values {
                handle.MetricsChanged -= onMetricsChanged
            }
            handles.Clear()
            widths.Clear()
            orderedIds.Clear()
            let seen = HashSet[string](StringComparer.Ordinal)
            for index in 0 ... items.Count {
                let id = items[index].Id
                if String.IsNullOrEmpty(id) || !seen.Add(id) {
                    throw ArgumentException("Breadcrumb IDs must be nonempty and unique")
                }
                let handle = ElementHandle()
                handle.MetricsChanged += onMetricsChanged
                handles.Add(id, handle)
                orderedIds.Add(id)
            }
            firstHidden = -1
            lastHidden = -1
        }

        visibleLinkIds.Clear()
        for index in 0 ... Math.Max(0, items.Count - 1) {
            if firstHidden >= 0 && index >= firstHidden && index <= lastHidden {
                continue
            }
            visibleLinkIds.Add(items[index].Id)
        }

        var tabStop string?
        if let currentFocused = focusedId && hasFocus && visibleLinkIds.Contains(currentFocused) {
            tabStop = currentFocused
        } else if visibleLinkIds.Count > 0 {
            tabStop = visibleLinkIds[0]
        }

        let root = Row{
            Handle: effectiveRoot,
            DefaultStyle: tokens.BreadcrumbRootDefault,
            Class: props.Class,
            Style: props.Style,
            Overflow: Overflow.Hidden,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: props.AccessibilityName ?? "Breadcrumb",},
        }

        let chevronPath = tokens.RightToLeft ? ControlGlyphs.ChevronLeft : ControlGlyphs.ChevronRight

        for index in 0 ... items.Count {
            if index == firstHidden && lastHidden >= firstHidden {
                let hiddenEntries = List[MenuItem]()
                for hiddenIdx in firstHidden ... lastHidden + 1 {
                    let hiddenItem = items[hiddenIdx]
                    hiddenEntries.Add(
                        MenuItem{Id: hiddenItem.Id, Label: hiddenItem.Label ?? hiddenItem.Id, Leading: hiddenItem.Icon,}
                    )
                }
                root.Add(
                    MenuButton{
                        Key: "overflow",
                        Trigger: Text{Content: "…"},
                        Class: "ghost",
                        Items: hiddenEntries.ToArray(),
                        OnSelect: props.OnSelect != nil ? (selId string) -> Dispatch(Props.OnSelect, selId) : nil,
                        AccessibilityName: "Show hidden path",
                        Style: tokens.BreadcrumbLinkDefault,
                    }.Build()
                )
                root.Add(
                    Container{
                        Key: "overflow-sep",
                        FlexShrink: 0.0,
                        Color: tokens.MutedText,
                        Accessibility: Accessibility{Hidden: true},
                        ControlGlyphs.Icon(chevronPath, 14.0),
                    }
                )
            }
            if firstHidden >= 0 && index >= firstHidden && index <= lastHidden {
                continue
            }

            let item = items[index]
            let id = item.Id
            let label = item.Label ?? id
            let isCurrent = index == items.Count - 1

            if isCurrent {
                let currentRow = Row{
                    Key: id,
                    Handle: handles[id],
                    AlignItems: AlignItems.Center,
                    Gap: tokens.Spacing,
                    MinWidth: 0.0,
                    FlexShrink: 1.0,
                }
                if let icon = item.Icon {
                    currentRow.Add(icon)
                }
                currentRow.Add(
                    Text{
                        Content: label,
                        FontWeight: float64(tokens.LabelFontWeight),
                        TextWrap: TextWrap.NoWrap,
                        TextTrimming: TextTrimming.Ellipsis,
                        MinWidth: 0.0,
                        FlexShrink: 1.0,
                        Accessibility: Accessibility{
                            Role: AccessibilityRole.Text,
                            Name: label,
                            Description: "Current location",
                        },
                    }
                )
                root.Add(currentRow)
            } else {
                let link = Button{
                    Key: id,
                    Handle: handles[id],
                    DefaultStyle: tokens.BreadcrumbLinkDefault,
                    Class: "ghost",
                    Style: tokens.BreadcrumbLinkLayout,
                    FlexShrink: 0.0,
                    TabStop: id == tabStop,
                    Cursor: Cursor.Pointer,
                    OnClick: () -> Dispatch(Props.OnSelect, id),
                    OnFocus: (_ FocusEvent) -> onItemFocus(id),
                    OnBlur: (_ FocusEvent) -> onItemBlur(id),
                    OnKeyDown: (e KeyEvent) -> handleLinkKey(id, e),
                    Accessibility: Accessibility{Role: AccessibilityRole.Link, Name: label},
                }
                if let istyle = props.ItemStyle {
                    link.Style = istyle
                }
                if let icon = item.Icon {
                    link.Add(icon)
                }
                link.Add(
                    Text{
                        Content: label,
                        TextWrap: TextWrap.NoWrap,
                        TextTrimming: TextTrimming.Ellipsis,
                        MinWidth: 0.0,
                        FlexShrink: 1.0,
                    }
                )
                root.Add(link)

                var renderedSiblingMenu = false
                if let getSiblings = props.SiblingItems {
                    let rawSiblings IReadOnlyList[BreadcrumbItem] = getSiblings.Invoke(id) ?? []BreadcrumbItem{}
                    if rawSiblings.Count > 0 {
                        let siblingMenuItems = [rawSiblings.Count]MenuItem
                        for sIdx in 0 ... rawSiblings.Count {
                            let sib = rawSiblings[sIdx]
                            siblingMenuItems[sIdx] = MenuItem{
                                Id: sib.Id,
                                Label: sib.Label ?? sib.Id,
                                Leading: sib.Icon,
                            }
                        }
                        root.Add(
                            MenuButton{
                                Key: "sep:" + id,
                                Trigger: ControlGlyphs.Icon(chevronPath, 14.0),
                                Class: "ghost",
                                Items: siblingMenuItems,
                                OnSelect: props.OnSelect != nil ? (selId string) -> Dispatch(Props.OnSelect, selId) : nil,
                                AccessibilityName: "Locations in ${label}",
                                Style: Style{
                                    Width: 20.0,
                                    Height: 22.0,
                                    MinWidth: 20.0,
                                    Padding: 0.0,
                                    BorderWidth: 0.0,
                                    BorderRadius: 4.0,
                                    BackgroundColor: Color.Transparent,
                                    Color: tokens.MutedText,
                                    AlignItems: AlignItems.Center,
                                    JustifyContent: JustifyContent.Center,
                                    BoxShadows: []BoxShadow{},
                                    HoverStyle: Style{BackgroundColor: tokens.Hover, Color: tokens.Text},
                                    ActiveStyle: Style{BackgroundColor: tokens.Pressed, Color: tokens.Text},
                                    FocusStyle: tokens.FocusStyle,
                                },
                            }.Build()
                        )
                        renderedSiblingMenu = true
                    }
                }
                if !renderedSiblingMenu {
                    root.Add(
                        Container{
                            Key: "sep:" + id,
                            FlexShrink: 0.0,
                            Padding: Edges(0.0, 2.0),
                            Color: tokens.MutedText,
                            Accessibility: Accessibility{Hidden: true},
                            ControlGlyphs.Icon(chevronPath, 14.0),
                        }
                    )
                }
            }
        }

        return root
    }

    private func attachRootHandle(handle ElementHandle) {
        if Object.ReferenceEquals(attachedRootHandle, handle) {
            return
        }
        if let prev = attachedRootHandle {
            prev.MetricsChanged -= onMetricsChanged
        }
        attachedRootHandle = handle
        handle.MetricsChanged += onMetricsChanged
    }

    private func haveIdsChanged(items IReadOnlyList[BreadcrumbItem]) bool {
        if orderedIds.Count != items.Count {
            return true
        }
        for index in 0 ... items.Count {
            if orderedIds[index] != items[index].Id {
                return true
            }
        }
        return false
    }

    private func onMetricsChanged(metrics ElementMetrics) {
        let rootHandle = attachedRootHandle ?? internalRootHandle
        if !rootHandle.IsMounted || rootHandle.ContentBox.Width <= 0.0 {
            return
        }
        let items IReadOnlyList[BreadcrumbItem] = Props.Items ?? []BreadcrumbItem{}
        if items.Count == 0 {
            return
        }
        for index in 0 ... items.Count {
            let id = items[index].Id
            if handles.TryGetValue(id, out var handle) && handle.IsMounted && handle.BorderBox.Width > 0.0
            && !widths.ContainsKey(id) {
                widths.Add(id, handle.BorderBox.Width)
            }
        }
        if widths.Count != items.Count {
            return
        }

        let keepStart = Math.Max(1, Props.KeepStart ?? 1)
        let keepEnd = Math.Max(1, Props.KeepEnd ?? 2)
        let sepWidth = Props.SiblingItems != nil ? 28.0 : 14.0
        let gapPerSegment = cachedSpacing * 2.0 + sepWidth
        var total = float64(Math.Max(0, items.Count - 1)) * gapPerSegment
        for index in 0 ... items.Count {
            total += widths[items[index].Id]
        }

        let availableWidth = rootHandle.ContentBox.Width
        var nextStart = -1
        var nextEnd = -1
        if total > availableWidth && items.Count > keepStart + keepEnd {
            nextStart = Math.Clamp(keepStart, 1, items.Count - 2)
            nextEnd = items.Count - Math.Clamp(keepEnd, 1, items.Count - nextStart - 1) - 1
            let overflowWidth = cachedFontSize + cachedControlPadding * 2.0
            var shown = total + overflowWidth + gapPerSegment
            for index in nextStart ... nextEnd + 1 {
                shown -= widths[items[index].Id] + gapPerSegment
            }
            while shown > availableWidth && nextEnd < items.Count - 2 {
                nextEnd++
                shown -= widths[items[nextEnd].Id] + gapPerSegment
            }
            while shown > availableWidth && nextStart > 1 {
                nextStart--
                shown -= widths[items[nextStart].Id] + gapPerSegment
            }
        }

        if nextStart != firstHidden || nextEnd != lastHidden {
            firstHidden = nextStart
            lastHidden = nextEnd
            Rebuild()
        }
    }

    private func handleLinkKey(id string, e KeyEvent) bool {
        if e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        var current = -1
        for index in 0 ... visibleLinkIds.Count {
            if visibleLinkIds[index] == id {
                current = index
                break
            }
        }
        if current < 0 {
            return false
        }
        let next = RovingFocus.Next[string](
            visibleLinkIds,
            current,
            e.Key,
            AccessibilityOrientation.Horizontal,
            true,
            (_ string) -> false,
            rightToLeft
        )
        if next < 0 {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        let nextId = visibleLinkIds[next]
        focusedId = nextId
        hasFocus = true
        if handles.TryGetValue(nextId, out var handle) {
            let _ = handle.Focus()
        }
        Rebuild()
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
