package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Describes one entry or divider inside a menu or submenu.
public data struct MenuItem {
    private var id string = ""
    private var label string?
    private var leading Blob?
    private var shortcut string?
    private var isChecked bool?
    private var separator bool
    private var disabled bool
    private var children IReadOnlyList[MenuItem]?
    private var onClick Callback

    /// Initializes an empty menu item.
    public init() { }

    /// Initializes a menu item with an identifier, visible label, optional activation callback, and optional shortcut hint.
    public init(id string, label string, onClick Callback = default(Callback), shortcut string? = nil) {
        this.id = id
        this.label = label
        this.onClick = onClick
        this.shortcut = shortcut
    }

    /// Gets or initializes the nonempty item identifier, unique across all menu levels.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets or initializes the visible and accessible item label. Nil falls back to Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes optional leading content placed before the label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes a display-only keyboard shortcut hint shown after the label.
    public prop Shortcut string? {
        get -> shortcut;
        init -> shortcut = value
    }
    /// Gets or initializes the optional checked state for checkable menu items.
    public prop Checked bool? {
        get -> isChecked;
        init -> isChecked = value
    }
    /// Gets or initializes whether this entry renders as a noninteractive separator line.
    public prop Separator bool {
        get -> separator;
        init -> separator = value
    }
    /// Gets or initializes whether this item rejects input and renders disabled styling.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes nested submenu items in display order.
    public prop Children IReadOnlyList[MenuItem]? {
        get -> children;
        init -> children = value
    }
    /// Gets or initializes the item-specific callback invoked on activation.
    public prop OnClick Callback {
        get -> onClick;
        init -> onClick = value
    }

    shared {
        /// Creates a noninteractive menu separator with the specified unique identifier.
        public func Divider(id string = "---") MenuItem -> MenuItem{Id: id, Separator: true}
    }
}

/// A controlled anchored or context menu with roving focus, type-ahead search, and nested submenus.
public data struct Menu {
    private var key string?
    private var isOpen bool
    private var anchor ElementHandle?
    private var windowPoint Point?
    private var placement PortalPlacement?
    private var submenuPlacement PortalPlacement?
    private var initialFocusId string?
    private var dismissOnActivate bool?
    private var items IReadOnlyList[MenuItem]?
    private var onSelect Callback[string]
    private var onOpenChange Callback[bool]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Initializes an empty menu.
    public init() { }

    /// Initializes a menu with controlled open state, anchor handle, items, and optional callbacks.
    public init(
        isOpen bool,
        anchor ElementHandle?,
        items IReadOnlyList[MenuItem],
        onSelect Callback[string] = default(Callback[string]),
        onOpenChange Callback[bool] = default(Callback[bool])
    ) {
        this.isOpen = isOpen
        this.anchor = anchor
        this.items = items
        this.onSelect = onSelect
        this.onOpenChange = onOpenChange
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes whether the menu popup is open.
    public prop Open bool {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets or initializes the anchor element handle for anchored menus.
    public prop Anchor ElementHandle? {
        get -> anchor;
        init -> anchor = value
    }
    /// Gets or initializes the window-space anchor point for context menus.
    public prop WindowPoint Point? {
        get -> windowPoint;
        init -> windowPoint = value
    }
    /// Gets or initializes the preferred placement for the root menu panel.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
    }
    /// Gets or initializes the preferred placement for submenu panels.
    public prop SubmenuPlacement PortalPlacement? {
        get -> submenuPlacement;
        init -> submenuPlacement = value
    }
    /// Gets or initializes the enabled root item identifier focused when the menu opens.
    public prop InitialFocusId string? {
        get -> initialFocusId;
        init -> initialFocusId = value
    }
    /// Gets or initializes whether activating a leaf item requests closing the menu. Nil defaults to true.
    public prop DismissOnActivate bool? {
        get -> dismissOnActivate;
        init -> dismissOnActivate = value
    }
    /// Gets or initializes root menu items in display order.
    public prop Items IReadOnlyList[MenuItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets or initializes the callback invoked with the activated leaf item identifier.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets or initializes the callback invoked when the menu requests an open-state change.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets or initializes the accessible name for the root menu.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names for menu panels.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied to menu panels.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes the style override applied to menu item buttons.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful menu cell for these props.
    public func Build() Blob -> Cell.Mount[Menu, MenuCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Menu) Blob -> widget.Build()
}

internal class MenuCell : Cell[Menu] {
    private let itemsById Dictionary[string, MenuItem] = Dictionary[string, MenuItem](StringComparer.Ordinal)
    private let openPath List[string] = List[string]()
    private let activeIds Dictionary[int32, string] = Dictionary[int32, string]()
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private let typeAheads Dictionary[int32, TypeAhead] = Dictionary[int32, TypeAhead]()
    private var wasOpen bool
    private var rightToLeft bool
    private var submenuFocusDepth int32 = -1

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        let rootItems IReadOnlyList[MenuItem] = props.Items ?? []MenuItem{}
        validate(rootItems)

        if !props.Open {
            openPath.Clear()
            activeIds.Clear()
            typeAheads.Clear()
            submenuFocusDepth = -1
            wasOpen = false
            return Container{Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }
        if !wasOpen {
            openPath.Clear()
            activeIds.Clear()
            typeAheads.Clear()
            submenuFocusDepth = -1
            wasOpen = true
        }

        let rootName = props.AccessibilityName ?? "Menu"
        let rootSelected = resolveActiveId(rootItems, 0)
        let rootPanel = buildPanel(rootItems, 0, rootSelected, rootName, tokens)

        let overlays = List[Blob]()
        var levelItems = rootItems
        var depth = 0
        while depth < openPath.Count {
            let parentId = openPath[depth]
            if !isEligible(levelItems, parentId) || !itemsById.TryGetValue(parentId, out var parentItem) {
                truncateOpenPath(depth)
                break
            }
            guard let children = parentItem.Children && children.Count > 0 else {
                truncateOpenPath(depth)
                break
            }
            let nextDepth = depth + 1
            let subSelected = resolveActiveId(children, nextDepth)
            let subName = parentItem.Label ?? parentItem.Id
            let subPanel = buildPanel(children, nextDepth, subSelected, subName, tokens)
            let subInitialFocus ElementHandle? = subSelected != "" && handles.TryGetValue(
                subSelected,
                out var subHandle
            )
            ? subHandle
            : nil
            let capturedDepth = nextDepth
            let takeFocus = submenuFocusDepth == nextDepth
            overlays.Add(
                Popover{
                    Key: "submenu-" + nextDepth.ToString(),
                    Open: true,
                    Anchor: handles[parentId],
                    Placement: resolveSubmenuPlacement(),
                    DismissOnOutsideClick: false,
                    TakeFocus: takeFocus,
                    InitialFocus: subInitialFocus,
                    Role: AccessibilityRole.Menu,
                    AccessibilityName: subName,
                    Content: subPanel,
                    Style: transparentPopoverStyle(),
                    OnOpenChange: Callback[bool](
                        (next bool) -> {
                            if !next {
                                closeLevel(capturedDepth)
                            }
                        }
                    ),
                }.Build()
            )
            levelItems = children
            depth = nextDepth
        }

        let rootInitialFocus ElementHandle? = rootSelected != "" && handles.TryGetValue(
            rootSelected,
            out var rootHandle
        )
        ? rootHandle
        : nil

        let menuOverlays IReadOnlyList[Blob]? = overlays.Count > 0 ? overlays : nil

        return Popover{
            Key: "menu-root",
            Open: true,
            Anchor: props.Anchor,
            WindowPoint: props.WindowPoint,
            Placement: props.Placement ?? PortalPlacement.BottomStart,
            DismissOnOutsideClick: true,
            TakeFocus: true,
            InitialFocus: rootInitialFocus,
            Role: AccessibilityRole.Menu,
            AccessibilityName: rootName,
            Content: rootPanel,
            Overlays: menuOverlays,
            Style: transparentPopoverStyle(),
            OnOpenChange: Callback[bool](
                (next bool) -> {
                    if !next {
                        closeLevel(0)
                    }
                }
            ),
        }.Build()
    }

    private func validate(rootItems IReadOnlyList[MenuItem]) {
        itemsById.Clear()
        validateLevel(rootItems, 0)

        if handles.Count > 0 {
            var removed List[string]?
            for entry in handles {
                if !itemsById.ContainsKey(entry.Key) {
                    if removed == nil {
                        removed = List[string]()
                    }
                    removed.Add(entry.Key)
                }
            }
            if let stale = removed {
                for id in stale {
                    handles.Remove(id)
                }
            }
        }
    }

    private func validateLevel(levelItems IReadOnlyList[MenuItem], depth int32) {
        if depth > 64 {
            throw ArgumentException("Menus support at most 64 submenu levels.")
        }
        for index in 0 ... levelItems.Count {
            let item = levelItems[index]
            if String.IsNullOrEmpty(item.Id) || !itemsById.TryAdd(item.Id, item) {
                throw ArgumentException("Menu item IDs must be nonempty and unique across all levels.")
            }
            if let children = item.Children && children.Count > 0 {
                if item.Separator {
                    throw ArgumentException("Menu separators cannot have children.")
                }
                validateLevel(children, depth + 1)
            }
            if !handles.ContainsKey(item.Id) {
                handles.Add(item.Id, ElementHandle())
            }
        }
    }

    private func resolveActiveId(levelItems IReadOnlyList[MenuItem], depth int32) string {
        var selected = activeIds.TryGetValue(depth, out var prior) ? prior : ""
        if !isEligible(levelItems, selected) {
            if depth == 0 {
                if let initId = Props.InitialFocusId && isEligible(levelItems, initId) {
                    selected = initId
                } else {
                    selected = firstEnabledId(levelItems)
                }
            } else {
                selected = firstEnabledId(levelItems)
            }
        }
        activeIds[depth] = selected
        return selected
    }

    private func buildPanel(
        levelItems IReadOnlyList[MenuItem],
        depth int32,
        selected string,
        name string,
        tokens WidgetTokens
    ) Blob {
        configureTypeAhead(levelItems, depth)

        let panel = Column{
            Key: "panel-" + depth.ToString(),
            DefaultStyle: tokens.MenuPanelDefault,
            Class: Props.Class,
            BasedOn: Props.Style,
            Accessibility: Accessibility{Role: AccessibilityRole.Menu, Name: name},
        }

        let opensToLeft = opensLeft()
        for index in 0 ... levelItems.Count {
            let item = levelItems[index]
            if item.Separator {
                panel.Add(
                    Container{
                        Key: item.Id,
                        DefaultStyle: tokens.MenuSeparatorDefault,
                        Focusable: false,
                        TabStop: false,
                        Accessibility: Accessibility{Role: AccessibilityRole.Separator},
                    }
                )
                continue
            }

            let hasChildren = (item.Children?.Count ?? 0) > 0
            let isSubOpen = hasChildren && openPath.Count > depth && openPath[depth] == item.Id
            let isActive = selected == item.Id
            let itemId = item.Id

            let btn = Button{
                Key: itemId,
                Handle: handles[itemId],
                DefaultStyle: tokens.MenuItemDefault(isActive),
                Class: WidgetStyles.MergeClass("row", isActive ? "selected" : nil),
                BasedOn: tokens.MenuItemLayout(Density.Standard),
                Disabled: item.Disabled,
                Focusable: !item.Disabled,
                TabStop: false,
                Cursor: item.Disabled ? Cursor.Default : Cursor.Pointer,
                OnClick: item.Disabled ? Callback.Empty : Callback(() -> activate(item, depth)),
                OnFocus: item.Disabled
                ? Callback[FocusEvent].Empty
                : Callback[FocusEvent]((e FocusEvent) -> onItemFocus(itemId, depth, e)),
                OnPointerEnter: (_ PointerEvent) -> onHover(item, depth),
                OnKeyDown: (e KeyEvent) -> handleKey(levelItems, item, depth, e),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.MenuItem,
                    Name: item.Label ?? itemId,
                    HasPopup: hasChildren ? true : nil,
                    Expanded: hasChildren ? isSubOpen : nil,
                    Checked: item.Checked == nil
                    ? AccessibilityChecked.Unspecified
                    : (item.Checked == true ? AccessibilityChecked.True : AccessibilityChecked.False),
                },
            }
            if let isStyle = Props.ItemStyle {
                btn.BasedOn = isStyle
            }

            if item.Checked == true {
                btn.Add(ControlGlyphs.Icon(ControlGlyphs.Check, 14.0))
            } else if item.Checked == false {
                btn.Add(
                    Container{Width: 14.0, Height: 14.0, FlexShrink: 0.0, Accessibility: Accessibility{Hidden: true},}
                )
            }

            if let leading = item.Leading {
                btn.Add(leading)
            }

            btn.Add(
                Text{
                    Content: item.Label ?? itemId,
                    FlexGrow: 1.0,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                }
            )

            if let shortcut = item.Shortcut && !String.IsNullOrEmpty(shortcut) {
                btn.Add(Kbd{Shortcut: shortcut}.Build())
            }

            if hasChildren {
                let chevron = opensToLeft ? ControlGlyphs.ChevronLeft : ControlGlyphs.ChevronRight
                btn.Add(ControlGlyphs.Icon(chevron, 14.0, item.Disabled ? tokens.DisabledText : tokens.MutedText))
            }

            panel.Add(btn)
        }

        return panel
    }

    private func configureTypeAhead(levelItems IReadOnlyList[MenuItem], depth int32) {
        if !typeAheads.TryGetValue(depth, out var search) {
            search = TypeAhead()
            typeAheads.Add(depth, search)
        }
        let searchable = List[string]()
        for index in 0 ... levelItems.Count {
            let item = levelItems[index]
            if !item.Separator && !item.Disabled {
                searchable.Add(item.Id)
            }
        }
        search.Items = searchable
        search.TextForId = (id string) -> itemsById.TryGetValue(id, out var found) ? (found.Label ?? id) : id
        search.OnMatch = (id string) -> focusItem(depth, id)
    }

    private func isEligible(levelItems IReadOnlyList[MenuItem], id string) bool {
        if String.IsNullOrEmpty(id) {
            return false
        }
        for index in 0 ... levelItems.Count {
            let item = levelItems[index]
            if item.Id == id {
                return !item.Separator && !item.Disabled
            }
        }
        return false
    }

    private func firstEnabledId(levelItems IReadOnlyList[MenuItem]) string {
        for index in 0 ... levelItems.Count {
            let item = levelItems[index]
            if !item.Separator && !item.Disabled {
                return item.Id
            }
        }
        return ""
    }

    private func resolveSubmenuPlacement() PortalPlacement ->
    Props.SubmenuPlacement ?? (rightToLeft ? PortalPlacement.LeftStart : PortalPlacement.RightStart)

    private func opensLeft() bool {
        let p = resolveSubmenuPlacement()
        return p == PortalPlacement.LeftStart || p == PortalPlacement.Left || p == PortalPlacement.LeftEnd
    }

    private func focusItem(depth int32, id string) {
        if String.IsNullOrEmpty(id) || !handles.TryGetValue(id, out var handle) {
            return
        }
        activeIds[depth] = id
        let _ = handle.Focus()
        let _ = handle.ScrollIntoView()
        Rebuild()
    }

    private func onItemFocus(id string, depth int32, e FocusEvent) {
        e.StopPropagation()
        if activeIds.TryGetValue(depth, out var prior) && prior == id {
            SkipRebuild()
            return
        }
        activeIds[depth] = id
    }

    private func truncateOpenPath(depth int32) {
        if openPath.Count > depth {
            openPath.RemoveRange(depth, openPath.Count - depth)
        }
        if submenuFocusDepth > depth {
            submenuFocusDepth = -1
        }
        var stale List[int32]?
        for entry in activeIds {
            if entry.Key > depth {
                if stale == nil {
                    stale = List[int32]()
                }
                stale.Add(entry.Key)
            }
        }
        if let keys = stale {
            for key in keys {
                activeIds.Remove(key)
            }
        }
    }

    private func openSubmenu(depth int32, id string, focusFirst bool) {
        if !itemsById.TryGetValue(id, out var item) || item.Disabled || item.Separator {
            return
        }
        guard let children = item.Children && children.Count > 0 else {
            return
        }
        let firstChild = firstEnabledId(children)
        if openPath.Count > depth && openPath[depth] == id {
            if focusFirst && firstChild != "" {
                submenuFocusDepth = depth + 1
                focusItem(depth + 1, firstChild)
            }
            return
        }
        truncateOpenPath(depth)
        openPath.Add(id)
        if firstChild != "" {
            activeIds[depth + 1] = firstChild
        }
        submenuFocusDepth = focusFirst ? depth + 1 : -1
        Rebuild()
    }

    private func onHover(item MenuItem, depth int32) {
        if item.Disabled || item.Separator {
            return
        }
        let hasChildren = (item.Children?.Count ?? 0) > 0
        let alreadyActive = activeIds.TryGetValue(depth, out var prior) && prior == item.Id
        let alreadySubOpen = hasChildren && openPath.Count > depth && openPath[depth] == item.Id
        let needsClose = !hasChildren && openPath.Count > depth

        activeIds[depth] = item.Id
        if handles.TryGetValue(item.Id, out var handle) {
            let _ = handle.Focus()
            let _ = handle.ScrollIntoView()
        }
        if hasChildren {
            if !alreadySubOpen {
                openSubmenu(depth, item.Id, false)
            } else if !alreadyActive {
                Rebuild()
            }
        } else if needsClose {
            truncateOpenPath(depth)
            Rebuild()
        } else if !alreadyActive {
            Rebuild()
        }
    }

    private func activate(item MenuItem, depth int32) {
        if item.Disabled || item.Separator {
            return
        }
        if let children = item.Children && children.Count > 0 {
            openSubmenu(depth, item.Id, true)
            return
        }
        item.OnClick.Invoke()
        Props.OnSelect.Invoke(item.Id)
        if Props.DismissOnActivate ?? true {
            Props.OnOpenChange.Invoke(false)
        }
    }

    private func closeLevel(depth int32) {
        if depth == 0 {
            Props.OnOpenChange.Invoke(false)
            return
        }
        let parentId = openPath.Count >= depth ? openPath[depth - 1] : ""
        truncateOpenPath(depth - 1)
        if parentId != "" {
            focusItem(depth - 1, parentId)
        } else {
            Rebuild()
        }
    }

    private func handleKey(levelItems IReadOnlyList[MenuItem], item MenuItem, depth int32, e KeyEvent) bool {
        if item.Disabled || item.Separator {
            return false
        }
        if typeAheads.TryGetValue(depth, out var search) {
            search.ActiveId = item.Id
            if search.HandleKey(e) {
                return true
            }
        }
        if e.Key == Key.Up || e.Key == Key.Down || e.Key == Key.Home || e.Key == Key.End {
            var current = -1
            for index in 0 ... levelItems.Count {
                if levelItems[index].Id == item.Id {
                    current = index
                    break
                }
            }
            let next = RovingFocus.Next[MenuItem](
                levelItems,
                current,
                e.Key,
                AccessibilityOrientation.Vertical,
                true,
                (x MenuItem) -> x.Separator || x.Disabled,
                rightToLeft
            )
            if next >= 0 {
                e.PreventDefault()
                e.StopPropagation()
                focusItem(depth, levelItems[next].Id)
                return true
            }
            return false
        }
        let openKey = opensLeft() ? Key.Left : Key.Right
        let closeKey = opensLeft() ? Key.Right : Key.Left
        if e.Key == openKey {
            if let children = item.Children && children.Count > 0 {
                e.PreventDefault()
                e.StopPropagation()
                openSubmenu(depth, item.Id, true)
                return true
            }
            return false
        }
        if depth > 0 && (e.Key == closeKey || e.Key == Key.Escape) {
            e.PreventDefault()
            e.StopPropagation()
            closeLevel(depth)
            return true
        }
        return false
    }

    shared {
        private let transparentStyle Style = Style{Padding: 0.0, BackgroundColor: Color.Transparent, BorderWidth: 0.0,}

        private func transparentPopoverStyle() Style -> transparentStyle
    }
}
