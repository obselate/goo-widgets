package Goo.Widgets.Data

import Goo
import Goo.Widgets
import Goo.Widgets.Icons
import Goo.Widgets.Inputs
import System
import System.Collections.Generic

/// A host-owned tree node. IDs are unique across the entire hierarchy, including collapsed descendants.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
/// Root configuration targets the returned outermost layout element.
public data struct TreeNode {
    /// Required stable identity.
    var Id string?
    /// Visible and accessible label. Nil resolves to Id.
    var Label string?
    /// Optional arbitrary content in place of the default label.
    var Content Blob?
    /// Disables this node and its descendants.
    var Disabled bool
    /// Child nodes in display order.
    var Children[]?TreeNode
    /// Whether this branch has children that the host has not loaded yet.
    var HasChildren bool
    /// Optional check state. Unspecified omits the checkbox; parents may be Mixed.
    var CheckState AccessibilityChecked
}

/// Resolved visible-node context for customization factories.
public data struct TreeViewRow {
    /// Host node.
    var Node TreeNode
    /// Parent identity, or nil for a root node.
    var ParentId string?
    /// Zero-based depth.
    var Depth int32
    /// Controlled expansion state.
    var Expanded bool
    /// Controlled row selection state.
    var Selected bool
    /// Whether this row is the tree's active keyboard descendant.
    var Active bool
    /// Includes disabled ancestors and the root disabled state.
    var Disabled bool
    /// Whether this is the nonselectable loading placeholder.
    var Loading bool
    internal var PositionInSet int32
    internal var SizeOfSet int32
}

/// Controlled hierarchy, selection, and appearance for a mounted tree.
public data struct TreeViewInput {
    /// Root nodes. Nil resolves to an empty tree.
    var Nodes[]?TreeNode
    /// Controlled expanded identities; unknown/stale IDs are ignored.
    var ExpandedIds[]?string
    /// Requests expansion changes. The host updates ExpandedIds and rebuilds.
    var OnExpandedChange Action[string, bool]?
    /// Controlled single row selection. External changes activate and reveal the row without taking focus.
    /// Also drives reveal when SelectedIds owns selection. Expand its ancestors in the same update.
    var SelectedId string?
    /// Requests single row selection.
    var OnSelect Action[string]?
    /// Controlled selection. When supplied, this takes precedence over SelectedId.
    var SelectedIds[]?string
    /// Enables set selection instead of single selection. False limits selection to one item.
    var Multiple bool
    /// Receives a new array of selected IDs after user input. An empty array clears selection. Nil ignores the request.
    var OnSelectionChange Action[[]string]?
    /// Called when an unloaded branch opens. The host supplies Children and LoadingIds.
    var OnLoadChildren Action[string]?
    /// IDs whose children are being loaded by the host. Nil marks no nodes as loading.
    var LoadingIds[]?string
    /// Requests editing of the active row. The host owns the editor and new label.
    var OnRename Action[string]?
    /// Receives dragged node IDs, target node ID, and insertion position after a drop. Nil disables host drop requests.
    var OnDrop Action[[]string, string, TreeDropPosition]?
    /// Runs before built-in keyboard handling. Return true to handle the event and skip the default action.
    var OnKeyDown Func[KeyEvent, bool]?
    /// Row click, Enter, and accessibility activation also request branch expansion. Defaults to false.
    /// Checkbox clicks and Space retain the host's check policy.
    var ExpandOnActivate bool
    /// Requests a check change without applying any descendant or ancestor cascade. Mixed requests True.
    var OnCheckChange Action[string, AccessibilityChecked]?
    /// Legacy accessibility flag for host-owned check selection.
    var MultiSelectable bool
    /// Disables the whole tree.
    var Disabled bool
    /// Whether to virtualize flattened visible rows. Nil resolves to true.
    var Virtualize bool?
    /// Viewport width. Nil resolves to 100%.
    var Width Length?
    /// Root layout height. Nil uses 280 and grows or shrinks to fill the free space of the parent.
    var Height Length?
    /// Optional vertical scrollbar appearance for the active scroller.
    var ScrollbarY Scrollbar?
    /// Fixed visual row height. Nil uses the theme's control height.
    var RowHeight float64?
    /// Indentation per depth level. Nil uses the theme spacing.
    var Indent float64?
    /// Accessible tree name. Nil resolves to Tree.
    var AccessibilityName string?
    /// Root fill. Nil uses the nearest theme.
    var BackgroundColor Color?
    /// Label color. Nil uses the nearest theme.
    var TextColor Color?
    /// Selected row fill. Nil uses the nearest theme.
    var SelectedColor Color?
    /// Customizes content in the standard row slots.
    /// Hosts must not change state in this callback.
    /// Return a fresh element or the supplied default.
    var CreateContent Func[TreeViewInput, TreeViewRow, Blob, Blob]?
    /// Configures the fresh expander before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Hidden, Disabled, Focusable, Key, OnClick, TabStop.
    var ConfigureExpander Action[TreeViewInput, TreeViewRow, Button]?
    /// Configures the fresh check before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Hidden, Disabled, Focusable, Key, OnClick, TabStop.
    var ConfigureCheck Action[TreeViewInput, TreeViewRow, Button]?
    /// Configures the fresh row before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Disabled, Focusable, Handle, Key, OnClick, OnFocus, OnPointerDown, TabStop.
    var ConfigureRow Action[TreeViewInput, TreeViewRow, Container]?
    /// Configures the fresh root before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.MultiSelectable, Accessibility.Name, Accessibility.Relationships.ActiveDescendant, Accessibility.Role, Disabled, FocusTarget, Focusable, Handle, OnBlur, OnFocus, OnKeyDown, OnPointerDown.
    var ConfigureRoot Action[TreeViewInput, Container]?
}

internal data struct TreeWalk {
    var Node TreeNode
    var ParentId string?
    var Depth int32
    var Visible bool
    var Disabled bool
    var PositionInSet int32
    var SizeOfSet int32
}

/// The destination relative to a tree row.
public enum TreeDropPosition {
    /// Inserts dropped nodes before the target sibling.
    Before;
    /// Inserts dropped nodes after the target sibling.
    After;
    /// Inserts dropped nodes as children of the target.
    Into
}

internal class TreeDrag(Owner TreeView, Ids[]string) { }

/// A controlled tree using one stable focus target and an accessible active descendant, including virtual rows.
public open class TreeView : Cell[TreeViewInput] {
    private let rootHandle ElementHandle = ElementHandle()
    private let viewport ElementHandle = ElementHandle()
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private var nodes Dictionary[string, TreeViewRow] = Dictionary[string, TreeViewRow](StringComparer.Ordinal)
    private var indices Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var rows List[TreeViewRow] = List[TreeViewRow]()
    private let typeAhead TypeAhead = TypeAhead()
    private var input TreeViewInput
    private var theme WidgetTheme
    private var pointerFocus bool
    private var activeId string?
    private var anchorId string?
    private var requestedSelection string?
    private var clickModifiers KeyModifiers
    private var clickFromChild bool
    private var selected HashSet[string] = HashSet[string](StringComparer.Ordinal)

    protected override func Build(value TreeViewInput) Blob {
        let revealSelection = rootHandle.IsMounted &&
            value.SelectedId != input.SelectedId &&
            value.SelectedId != requestedSelection
        requestedSelection = nil
        theme = WidgetTheme.Read()
        let defaultHeight Length = 280
        input = value with{
            Virtualize = value.Virtualize ?? true,
            Width = value.Width ?? Percent(100),
            Height = value.Height ?? defaultHeight,
            RowHeight = value.RowHeight ?? theme.ControlHeight,
            Indent = value.Indent ?? theme.Spacing * 5.0,
            AccessibilityName = value.AccessibilityName ?? theme.Text("Tree"),
            BackgroundColor = value.BackgroundColor ?? theme.PanelColor,
            TextColor = value.TextColor ?? theme.TextColor,
            SelectedColor = value.SelectedColor ?? theme.SelectedFill(theme.ActiveColor),
            ScrollbarY = value.ScrollbarY ?? theme.Scrollbar,
        }
        if !Double.IsFinite(input.RowHeight!!) || input.RowHeight!!<= 0.0 || !Double.IsFinite(input.Indent!!) ||
            input.Indent!!< 0.0 {
            throw ArgumentOutOfRangeException("Tree row height/indent")
        }
        let previous = nodes
        nodes = Dictionary[string, TreeViewRow](StringComparer.Ordinal)
        indices = Dictionary[string, int32](StringComparer.Ordinal)
        rows = List[TreeViewRow]()
        let searchable = List[string]()
        let expanded = HashSet[string](input.ExpandedIds ?? []string{}, StringComparer.Ordinal)
        selected = HashSet[string](
            input.SelectedIds ?? (input.SelectedId == nil ? []string{}: []string{input.SelectedId!!}),
            StringComparer.Ordinal
        )
        let loading = HashSet[string](input.LoadingIds ?? []string{}, StringComparer.Ordinal)
        let stack = Stack[TreeWalk]()
        Push(stack, input.Nodes ?? []TreeNode{}, nil, 0, true, input.Disabled)
        while stack.Count > 0 {
            let walk = stack.Pop()
            let node = walk.Node
            if String.IsNullOrEmpty(node.Id) || nodes.ContainsKey(node.Id!!) {
                throw ArgumentException(
                    "Tree node IDs must be nonempty and unique; cyclic/shared nodes are not supported."
                )
            }
            if node.CheckState != AccessibilityChecked.Unspecified &&
                node.CheckState != AccessibilityChecked.False &&
                node.CheckState != AccessibilityChecked.True &&
                node.CheckState != AccessibilityChecked.Mixed {
                throw ArgumentOutOfRangeException("Tree check state")
            }
            let children = node.Children ?? []TreeNode{}
            let row = TreeViewRow{
                Node: node,
                ParentId: walk.ParentId,
                Depth: walk.Depth,
                PositionInSet: walk.PositionInSet,
                SizeOfSet: walk.SizeOfSet,
                Expanded: (children.Length > 0 || node.HasChildren) && expanded.Contains(node.Id!!),
                Selected: selected.Contains(node.Id!!),
                Disabled: walk.Disabled || node.Disabled
            }
            nodes.Add(node.Id!!, row)
            if walk.Visible {
                indices.Add(node.Id!!, rows.Count)
                rows.Add(row)
                if !row.Disabled {
                    searchable.Add(node.Id!!)
                }
                if row.Expanded && loading.Contains(node.Id!!) {
                    rows.Add(
                        TreeViewRow{
                            Node: TreeNode{Id: node.Id + "\0loading", Label: theme.Text("Loading…")},
                            ParentId: node.Id,
                            Depth: row.Depth + 1,
                            Disabled: true,
                            Loading: true
                        }
                    )
                }
            }
            Push(stack, children, node.Id, walk.Depth + 1, walk.Visible && row.Expanded, row.Disabled)
        }
        if revealSelection && Index(input.SelectedId) >= 0 {
            activeId = input.SelectedId
            let selectedId = activeId
            WidgetTheme
                .Key
                .Window
                .Post(
                () -> {
                    if activeId == selectedId && input.SelectedId == selectedId {
                        RevealActive(true)
                    }
                }
            )
        }
        if Index(activeId) < 0 {
            var ancestor = activeId
            while ancestor != nil && previous.ContainsKey(ancestor) {
                ancestor = previous[ancestor].ParentId
                if Index(ancestor) >= 0 {
                    break
                }
            }
            activeId = Index(ancestor) >= 0 ? ancestor: Index(input.SelectedId) >= 0 ? input.SelectedId: First()
        }
        for index in 0 ... rows.Count {
            rows[index] = rows[index]with{Active = rows[index].Node.Id == activeId}
        }
        typeAhead.Items = searchable
        typeAhead.TextForId = (id string) -> nodes[id].Node.Label ?? id
        typeAhead.OnMatch = Activate
        let removed = List[string]()
        for pair in handles {
            if !nodes.ContainsKey(pair.Key) {
                removed.Add(pair.Key)
            }
        }
        for id in removed {
            handles.Remove(id)
        }

        let snapshot = input
        let key((TreeViewRow) -> string) = (row TreeViewRow) -> row.Node.Id!!
        let build((TreeViewRow) -> Blob) = (row TreeViewRow) -> BuildRow(snapshot, row)
        let content Virtual = Virtual{
            Source: VirtualRowsSource[TreeViewRow](
                rows,
                virtualItemExtent(input.RowHeight!!, "estimatedItemHeight"),
                key,
                build,
                nil
            )
        }
        content.Key = "rows"
        content.Handle = viewport
        let fullHeight Length = float64(rows.Count) * input.RowHeight!!
        content.Height = input.Virtualize!!? Percent(100): fullHeight
        content.FlexShrink = 0
        content.MinWidth = 0
        content.MinHeight = 0
        content.OverflowX = Overflow.Hidden
        content.OverflowY = input.Virtualize!!? Overflow.Scroll: Overflow.Hidden
        content.ScrollbarY = if input.Virtualize!! {
            input.ScrollbarY
        } else {
            nil
        }
        let scroll = Container{
            FlexGrow: 1,
            FlexBasis: 0,
            MinWidth: 0,
            MinHeight: 0,
            OverflowX: Overflow.Hidden,
            OverflowY: input.Virtualize!!? Overflow.Hidden: Overflow.Scroll,
            ScrollbarY: if input.Virtualize!! {
                nil
            } else {
                input.ScrollbarY
            },
            content
        }
        var root = Container{
            LineHeight: theme.LineHeight,
            Handle: rootHandle,
            Width: input.Width!!,
            Height: input.Height!!,
            MinWidth: 0,
            MinHeight: 0,
            BackgroundColor: input.BackgroundColor!!,
            BorderRadius: theme.PanelRadius!!,
            Padding: Edges{Right: theme.RowInset, Left: theme.RowInset},
        }
        if value.Height == nil {
            root.FlexGrow = 1
            root.FlexShrink = 1
        }
        root.Children.Clear()
        root.Children.Add(scroll)
        if let configure = input.ConfigureRoot {
            let originalAccessibilityMultiSelectable = root.Accessibility?.MultiSelectable
            let originalAccessibilityName = (root.Accessibility?.Name ?? "")
            let originalAccessibilityRole = (root.Accessibility?.Role ?? AccessibilityRole(0))
            let originalDisabled = root.Disabled
            let originalFocusTarget = root.FocusTarget
            let originalFocusable = root.Focusable
            let originalHandle = root.Handle
            let originalOnBlur = root.OnBlur
            let originalOnFocus = root.OnFocus
            let originalOnKeyDown = root.OnKeyDown
            let originalOnPointerDown = root.OnPointerDown
            configure.Invoke(input, root)
            if root.Accessibility?.MultiSelectable != originalAccessibilityMultiSelectable {
                throw InvalidOperationException("TreeView owns Accessibility.MultiSelectable; set TreeViewInput.MultiSelectable instead of changing it in ConfigureRoot")
            }
            if (root.Accessibility?.Name ?? "") != originalAccessibilityName {
                throw InvalidOperationException("TreeView owns Accessibility.Name; set TreeViewInput.AccessibilityName instead of changing it in ConfigureRoot")
            }
            if (root.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                throw InvalidOperationException("TreeView owns Accessibility.Role; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
            if root.Disabled != originalDisabled {
                throw InvalidOperationException("TreeView owns Disabled; set TreeViewInput.Disabled instead of changing it in ConfigureRoot")
            }
            if root.FocusTarget != originalFocusTarget {
                throw InvalidOperationException("TreeView owns FocusTarget; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
            if root.Focusable != originalFocusable {
                throw InvalidOperationException("TreeView owns Focusable; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
            if root.Handle != originalHandle {
                throw InvalidOperationException("TreeView owns Handle; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
            if root.OnBlur != originalOnBlur {
                throw InvalidOperationException("TreeView owns OnBlur; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
            if root.OnFocus != originalOnFocus {
                throw InvalidOperationException("TreeView owns OnFocus; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
            if root.OnKeyDown != originalOnKeyDown {
                throw InvalidOperationException("TreeView owns OnKeyDown; set TreeViewInput.OnKeyDown instead of changing it in ConfigureRoot")
            }
            if root.OnPointerDown != originalOnPointerDown {
                throw InvalidOperationException("TreeView owns OnPointerDown; configure TreeViewInput instead of changing it in ConfigureRoot")
            }
        }
        root.Handle = rootHandle
        root.Direction = theme.Direction
        root.Focusable = !input.Disabled
        root.Disabled = input.Disabled
        root.OnPointerDown = (e PointerEvent) -> pointerFocus = true
        root.OnKeyDown = (e KeyEvent) -> {
            pointerFocus = false
            if InvokeInputCallback(input.OnKeyDown, e, false) {
                e.PreventDefault()
                e.StopPropagation()
                return
            }
            KeyDown(e)
        }
        root.OnFocus = (e FocusEvent) -> {
            if !pointerFocus {
                RevealActive()
            }
        }
        root.OnBlur = (e FocusEvent) -> {
            pointerFocus = false
            typeAhead.Reset()
        }
        let activeHandle ElementHandle? = activeId == nil ? nil: Handle(activeId!!)
        root.FocusTarget = activeHandle
        let rootAccessibility = if let configured = root.Accessibility { Accessibility{...configured} } else { Accessibility{} }
        rootAccessibility.Role = AccessibilityRole.Tree
        rootAccessibility.Name = input.AccessibilityName!!
        rootAccessibility.MultiSelectable = input.Multiple || input.MultiSelectable
        let rootRelationships = if let configured = rootAccessibility.Relationships { AccessibilityRelationships{...configured} } else { AccessibilityRelationships{} }
        rootRelationships.ActiveDescendant = activeHandle
        rootAccessibility.Relationships = rootRelationships
        root.Accessibility = rootAccessibility
        return root
    }

    private func Push(
        stack Stack[TreeWalk],
        children[]TreeNode,
        parent string?,
        depth int32,
        visible bool,
        disabled bool
    ) {
        for var index = children.Length; index > 0; index-- {
            stack.Push(
                TreeWalk{
                    Node: children[index - 1],
                    ParentId: parent,
                    Depth: depth,
                    Visible: visible,
                    Disabled: disabled,
                    PositionInSet: index - 1,
                    SizeOfSet: children.Length,
                }
            )
        }
    }

    private func Handle(id string) ElementHandle {
        if !handles.ContainsKey(id) {
            handles.Add(id, ElementHandle())
        }
        return handles[id]
    }

    private func Index(id string?) int32 {
        if id == nil || !indices.ContainsKey(id) {
            return -1
        }
        let index = indices[id]
        return rows[index].Disabled ? -1: index
    }

    private func First() string? {
        let index = RovingFocus.Next[TreeViewRow](
            rows,
            -1,
            Key.Home,
            AccessibilityOrientation.Vertical,
            false,
            (row TreeViewRow) -> row.Disabled
        )
        return index < 0 ? nil: rows[index].Node.Id
    }

    private func Activate(id string) {
        if Index(id) < 0 {
            return
        }
        activeId = id
        rootHandle.Focus()
        rootHandle.SetFocusTarget(Handle(id))
        RevealActive()
    }

    private func RevealActive(nearest bool = false) {
        let index = Index(activeId)
        if index < 0 {
            return
        }
        let handle = Handle(activeId!!)
        if handle.IsMounted {
            handle.ScrollIntoView()
        } else if input.Virtualize ?? true {
            if nearest {
                let top = float64(index) * input.RowHeight!!
                let offset = viewport.ScrollOffset
                let height = viewport.ContentBox.Height
                if top < offset.Y {
                    viewport.JumpTo(offset.X, top)
                } else if top + input.RowHeight!!> offset.Y + height {
                    viewport.JumpTo(offset.X, top + input.RowHeight!!- height)
                }
            } else {
                viewport.ScrollToItem(activeId!!)
            }
        }
    }

    private func Select(id string, toggle bool = false, extend bool = false) {
        if Index(id) < 0 {
            return
        }
        let previous = activeId
        Activate(id)
        requestedSelection = id
        if input.OnSelectionChange == nil {
            InvokeInputCallback(input.OnSelect, id)
            return
        }
        let next = HashSet[string](StringComparer.Ordinal)
        if input.Multiple && toggle {
            next.UnionWith(selected)
        }
        if input.Multiple && extend {
            let anchor = Index(anchorId) >= 0 ? Index(anchorId): Index(previous)
            let target = Index(id)
            for index in Math.Min(Math.Max(0, anchor), target) ... Math.Max(anchor, target) + 1 {
                if !rows[index].Disabled {
                    next.Add(rows[index].Node.Id!!)
                }
            }
        } else {
            if !next.Add(id) {
                next.Remove(id)
            }
            anchorId = id
        }
        let values = List[string]()
        for row in rows {
            if !row.Disabled && next.Contains(row.Node.Id!!) {
                values.Add(row.Node.Id!!)
            }
        }
        if let callback = input.OnSelectionChange {
            InvokeInputCallback(callback, values.ToArray())
        }
    }

    private func ActivateRow(id string) {
        if Index(id) < 0 {
            return
        }
        let row = rows[Index(id)]
        Select(id)
        if input.ExpandOnActivate && ((row.Node.Children ?? []TreeNode{}).Length > 0 || row.Node.HasChildren) {
            Expand(id, !row.Expanded)
        }
    }

    private func Expand(id string, expanded bool) {
        if Index(id) < 0 {
            return
        }
        Activate(id)
        InvokeInputCallback(input.OnExpandedChange, id, expanded)
        let node = rows[Index(id)].Node
        if expanded && node.HasChildren && node.Children == nil && !(input.LoadingIds ?? []string{}).Contains(id) {
            InvokeInputCallback(input.OnLoadChildren, id)
        }
    }

    private func Check(id string) {
        if Index(id) < 0 {
            return
        }
        let row = rows[Index(id)]
        if row.Node.CheckState == AccessibilityChecked.Unspecified {
            return
        }
        Activate(id)
        InvokeInputCallback(input.OnCheckChange,
            id,
            row.Node.CheckState == AccessibilityChecked.True ? AccessibilityChecked.False: AccessibilityChecked.True
        )
    }

    private func BuildRow(snapshot TreeViewInput, row TreeViewRow) Blob {
        let id = row.Node.Id!!
        let children = List[Blob]()
        if row.Loading {
            return Container{
                Key: id,
                Height: snapshot.RowHeight!!,
                PaddingStart: theme.ControlPadding + float64(row.Depth) * snapshot.Indent!!,
                Accessibility: Accessibility{Role: AccessibilityRole.Status, Name: theme.Text("Loading children"), Busy: true},
                Text{Content: theme.Text("Loading…"), Color: theme.MutedTextColor}
            }
        }
        let branch = (row.Node.Children ?? []TreeNode{}).Length > 0 || row.Node.HasChildren
        if branch {
            var expander = Button{
                Width: theme.ControlHeight,
                Height: Math.Min(theme.ControlHeight, snapshot.RowHeight!!),
                BackgroundColor: Color.Transparent,
                Padding: theme.Spacing / 2.0,
                ControlIcons.Create(row.Expanded ? ControlIcon.ExpandMore: theme.RightToLeft ? ControlIcon.ChevronLeft: ControlIcon.ChevronRight, 16,
                    row.Disabled || snapshot.Disabled ? theme.DisabledTextColor: snapshot.TextColor)
            }
            if let configure = snapshot.ConfigureExpander {
                let originalAccessibilityHidden = (expander.Accessibility?.Hidden ?? false)
                let originalDisabled = expander.Disabled
                let originalFocusable = expander.Focusable
                let originalKey = expander.Key
                let originalOnClick = expander.OnClick
                let originalTabStop = expander.TabStop
                configure.Invoke(snapshot, row, expander)
                if (expander.Accessibility?.Hidden ?? false) != originalAccessibilityHidden {
                    throw InvalidOperationException("TreeView owns Accessibility.Hidden; configure TreeViewInput instead of changing it in ConfigureExpander")
                }
                if expander.Disabled != originalDisabled {
                    throw InvalidOperationException("TreeView owns Disabled; set TreeViewInput.Disabled instead of changing it in ConfigureExpander")
                }
                if expander.Focusable != originalFocusable {
                    throw InvalidOperationException("TreeView owns Focusable; configure TreeViewInput instead of changing it in ConfigureExpander")
                }
                if expander.Key != originalKey {
                    throw InvalidOperationException("TreeView owns Key; configure TreeViewInput instead of changing it in ConfigureExpander")
                }
                if expander.OnClick != originalOnClick {
                    throw InvalidOperationException("TreeView owns OnClick; configure TreeViewInput instead of changing it in ConfigureExpander")
                }
                if expander.TabStop != originalTabStop {
                    throw InvalidOperationException("TreeView owns TabStop; configure TreeViewInput instead of changing it in ConfigureExpander")
                }
            }
            expander.Key = "expander"
            expander.Focusable = false
            expander.TabStop = false
            expander.Disabled = row.Disabled || snapshot.OnExpandedChange == nil
            expander.OnClick = () -> Expand(id, !row.Expanded)
            let expanderAccessibility = if let configured = expander.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            expanderAccessibility.Hidden = true
            expander.Accessibility = expanderAccessibility
            children.Add(expander)
        } else {
            children.Add(
                Container{
                    Key: "expander",
                    Width: theme.ControlHeight,
                    FlexShrink: 0,
                    Accessibility: Accessibility{Hidden: true}
                }
            )
        }
        if row.Node.CheckState != AccessibilityChecked.Unspecified {
            var check = (
                Checkbox{
                    Value: row.Node.CheckState,
                    Disabled: row.Disabled || snapshot.OnCheckChange == nil,
                    OnChange: (state AccessibilityChecked) -> Check(id)
                }.Build() as Button
            )!!
            if let configure = snapshot.ConfigureCheck {
                let originalAccessibilityHidden = (check.Accessibility?.Hidden ?? false)
                let originalDisabled = check.Disabled
                let originalFocusable = check.Focusable
                let originalKey = check.Key
                let originalOnClick = check.OnClick
                let originalTabStop = check.TabStop
                configure.Invoke(snapshot, row, check)
                if (check.Accessibility?.Hidden ?? false) != originalAccessibilityHidden {
                    throw InvalidOperationException("TreeView owns Accessibility.Hidden; configure TreeViewInput instead of changing it in ConfigureCheck")
                }
                if check.Disabled != originalDisabled {
                    throw InvalidOperationException("TreeView owns Disabled; set TreeViewInput.Disabled instead of changing it in ConfigureCheck")
                }
                if check.Focusable != originalFocusable {
                    throw InvalidOperationException("TreeView owns Focusable; configure TreeViewInput instead of changing it in ConfigureCheck")
                }
                if check.Key != originalKey {
                    throw InvalidOperationException("TreeView owns Key; configure TreeViewInput instead of changing it in ConfigureCheck")
                }
                if check.OnClick != originalOnClick {
                    throw InvalidOperationException("TreeView owns OnClick; configure TreeViewInput instead of changing it in ConfigureCheck")
                }
                if check.TabStop != originalTabStop {
                    throw InvalidOperationException("TreeView owns TabStop; configure TreeViewInput instead of changing it in ConfigureCheck")
                }
            }
            check.Key = "check"
            check.Focusable = false
            check.TabStop = false
            check.Disabled = row.Disabled || snapshot.OnCheckChange == nil
            check.OnClick = () -> Check(id)
            let checkAccessibility = if let configured = check.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            checkAccessibility.Hidden = true
            check.Accessibility = checkAccessibility
            children.Add(check)
        }
        var label Blob = row
            .Node
            .Content ??
            Text{
            Content: row.Node.Label ?? id,
            Color: row.Disabled || snapshot.Disabled ? theme.DisabledTextColor:
                row.Selected ? theme.SelectedText(snapshot.TextColor!!, snapshot.SelectedColor): snapshot.TextColor!!,
            TextWrap: TextWrap.NoWrap,
            TextTrimming: TextTrimming.Ellipsis,
            FontFamily: theme.FontFamily,
            FontSize: theme.FontSize,
            FontWeight: theme.FontWeight,
        }
        if let create = snapshot.CreateContent {
            label = create(snapshot, row, label)
        }
        children.Add(Container{
            Key: "content",
            FlexGrow: 1,
            FlexShrink: 1,
            MinWidth: 0,
            row.Node.Content != nil || snapshot.CreateContent != nil ? theme.DisabledSlot(label, theme.TextColor, row.Disabled || snapshot.Disabled, true): label
        })
        var root = Container{
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            Gap: theme.ControlGap,
            Padding: Edges{Right: theme.ControlPadding, Left: theme.ControlPadding},
            PaddingStart: theme.ControlPadding + float64(row.Depth) * snapshot.Indent!!,
            BackgroundColor: row.Selected ? snapshot.SelectedColor!!: Color.Transparent,
            BorderRadius: theme.RowInset > 0.0 ? theme.ControlRadius!!: 0.0,
            HoverStyle: row.Selected ? Style{BackgroundColor: snapshot.SelectedColor!!}: nil,
            ActiveStyle: row.Selected ? Style{BackgroundColor: snapshot.SelectedColor!!}: nil,
            TransitionMs: theme.TransitionMs,
            TransitionEasing: Easing.EaseOut,
            TransitionProperties: theme.InteractionTransitions,
            Overflow: Overflow.Hidden
        }
        for child in children {
            root.Children.Add(child)
        }
        if row.Selected && theme.Selection == SelectionStyle.Indicator {
            root.Children.Add(theme.SelectionBar())
        }
        if let configure = snapshot.ConfigureRow {
            let originalDisabled = root.Disabled
            let originalFocusable = root.Focusable
            let originalHandle = root.Handle
            let originalKey = root.Key
            let originalOnClick = root.OnClick
            let originalOnFocus = root.OnFocus
            let originalOnPointerDown = root.OnPointerDown
            let originalTabStop = root.TabStop
            configure.Invoke(snapshot, row, root)
            if root.Disabled != originalDisabled {
                throw InvalidOperationException("TreeView owns Disabled; set TreeViewInput.Disabled instead of changing it in ConfigureRow")
            }
            if root.Focusable != originalFocusable {
                throw InvalidOperationException("TreeView owns Focusable; configure TreeViewInput instead of changing it in ConfigureRow")
            }
            if root.Handle != originalHandle {
                throw InvalidOperationException("TreeView owns Handle; configure TreeViewInput instead of changing it in ConfigureRow")
            }
            if root.Key != originalKey {
                throw InvalidOperationException("TreeView owns Key; configure TreeViewInput instead of changing it in ConfigureRow")
            }
            if root.OnClick != originalOnClick {
                throw InvalidOperationException("TreeView owns OnClick; configure TreeViewInput instead of changing it in ConfigureRow")
            }
            if root.OnFocus != originalOnFocus {
                throw InvalidOperationException("TreeView owns OnFocus; configure TreeViewInput instead of changing it in ConfigureRow")
            }
            if root.OnPointerDown != originalOnPointerDown {
                throw InvalidOperationException("TreeView owns OnPointerDown; configure TreeViewInput instead of changing it in ConfigureRow")
            }
            if root.TabStop != originalTabStop {
                throw InvalidOperationException("TreeView owns TabStop; configure TreeViewInput instead of changing it in ConfigureRow")
            }
        }
        theme.ApplyInteraction(root, InteractionFamily.Row, row.Selected)
        root.Key = id
        root.Handle = Handle(id)
        root.FlexDirection = FlexDirection.Row
        root.AlignItems = AlignItems.Center
        root.MinWidth = 0
        root.Height = snapshot.RowHeight!!
        root.FlexShrink = 0
        root.Disabled = row.Disabled
        root.Focusable = false
        root.TabStop = false
        root.OnPointerDown = (e PointerEvent) -> {
            clickModifiers = e.Modifiers
            clickFromChild = e.IsFromInteractiveChild
        }
        root.OnClick = () -> {
            if !clickFromChild {
                if snapshot.OnSelectionChange != nil {
                    Select(id, clickModifiers.HasPrimary, clickModifiers.Shift)
                    if snapshot.ExpandOnActivate && branch {
                        Expand(id, !row.Expanded)
                    }
                } else {
                    ActivateRow(id)
                }
            }
        }
        if snapshot.OnDrop != nil && !row.Disabled {
            root.DragSource = DragSource(
                (e DragStartEvent) -> {
                    let ids = List[string]()
                    if selected.Contains(id) {
                        for item in rows {
                            if !item.Disabled && selected.Contains(item.Node.Id!!) {
                                ids.Add(item.Node.Id!!)
                            }
                        }
                    } else {
                        ids.Add(id)
                    }
                    return DragData(TreeDrag(this, ids.ToArray()), DragEffect.Move)
                }
            )
            root.DropTarget = DropTarget(
                (e DragEvent) -> CanDrop(e, id) ? DragEffect.Move: DragEffect.None,
                (e DragEvent) -> {
                    if e.Kind == DragEventKind.Drop && CanDrop(e, id) {
                        let payload = (e.Data.Value as TreeDrag)!!
                        let position = e.Position.Y < snapshot.RowHeight!!/ 4.0 ? TreeDropPosition.Before:
                        e.Position.Y > snapshot.RowHeight!!* .75 ? TreeDropPosition.After: TreeDropPosition.Into
                        if let callback = snapshot.OnDrop {
                            InvokeInputCallback(() -> callback(payload.Ids, id, position))
                        }
                    }
                }
            )
        }
        root.OnFocus = (e FocusEvent) -> {
            activeId = id
        }
        let actions = List[AccessibilityAction]()
        if !row.Disabled {
            actions.Add(AccessibilityAction.Focus)
            if snapshot.OnSelect != nil || snapshot.OnSelectionChange != nil {
                actions.Add(AccessibilityAction.Select)
            }
            actions.Add(AccessibilityAction.Activate)
            if branch && snapshot.OnExpandedChange != nil {
                actions.Add(row.Expanded ? AccessibilityAction.Collapse: AccessibilityAction.Expand)
            }
        }
        let semantics = Accessibility{
            Role: AccessibilityRole.TreeItem,
            Name: row.Node.Label ?? id,
            Level: row.Depth + 1,
            PositionInSet: row.PositionInSet,
            SizeOfSet: row.SizeOfSet,
            Selected: row.Selected,
            Checked: row.Node.CheckState,
            Expanded: branch ? row.Expanded: nil,
            Actions: actions.ToArray()
        }
        if actions.Count > 0 {
            semantics.OnAction = (request AccessibilityActionRequest) -> AccessibilityAction(id, request)
        }
        root.Accessibility = semantics
        return root
    }

    private func AccessibilityAction(id string, request AccessibilityActionRequest) bool {
        if Index(id) < 0 {
            return false
        }
        let row = rows[Index(id)]
        if request.Action == Goo.AccessibilityAction.Focus {
            Activate(id)
            return true
        }
        if request.Action == Goo
            .AccessibilityAction
            .Select &&
            (input.OnSelect != nil || input.OnSelectionChange != nil) {
            Select(id)
            return true
        }
        if request.Action == Goo.AccessibilityAction.Activate {
            if input.ExpandOnActivate && ((row.Node.Children ?? []TreeNode{}).Length > 0 || row.Node.HasChildren) {
                ActivateRow(id)
                return true
            }
            if row.Node.CheckState != AccessibilityChecked.Unspecified && input.OnCheckChange != nil {
                Check(id)
                return true
            }
            if input.OnSelect != nil || input.OnSelectionChange != nil {
                Select(id)
                return true
            }
            Activate(id)
            return true
        }
        if (request.Action == Goo.AccessibilityAction.Expand || request.Action == Goo.AccessibilityAction.Collapse)
        && input.OnExpandedChange != nil && ((row.Node.Children ?? []TreeNode{}).Length > 0 || row.Node.HasChildren) {
            Expand(id, request.Action == Goo.AccessibilityAction.Expand)
            return true
        }
        return false
    }

    private func CanDrop(e DragEvent, id string) bool {
        let payload = e.Data.Value as TreeDrag
        if payload == nil || payload.Owner != this || Index(id) < 0 {
            return false
        }
        var ancestor string? = id
        while ancestor != nil {
            for source in payload.Ids {
                if ancestor == source {
                    return false
                }
            }
            ancestor = nodes[ancestor].ParentId
        }
        return true
    }

    private func KeyDown(e KeyEvent) {
        if input.Disabled {
            return
        }
        let index = Index(activeId)
        if index < 0 {
            return
        }
        if input.Multiple && e.Modifiers.HasPrimary && e.Key == Key.A {
            let ids = List[string]()
            for item in rows {
                if !item.Disabled {
                    ids.Add(item.Node.Id!!)
                }
            }
            if let callback = input.OnSelectionChange {
                InvokeInputCallback(callback, ids.ToArray())
            }
            e.PreventDefault()
            e.StopPropagation()
            return
        }
        typeAhead.ActiveId = activeId
        if typeAhead.HandleKey(e) {
            return
        }
        let row = rows[index]
        var next = index
        if e.Key == Key.Up || e.Key == Key.Down || e.Key == Key.Home || e.Key == Key.End {
            next = RovingFocus.Next[TreeViewRow](
                rows,
                index,
                e.Key,
                AccessibilityOrientation.Vertical,
                false,
                (item TreeViewRow) -> item.Disabled
            )
        } else if e.Key == (theme.RightToLeft ? Key.Right: Key.Left) {
            if row.Expanded {
                Expand(row.Node.Id!!, false)
            } else {
                next = Index(row.ParentId)
            }
        } else if e.Key == (theme.RightToLeft ? Key.Left: Key.Right) {
            if (row.Node.Children ?? []TreeNode{}).Length > 0 || row.Node.HasChildren {
                if !row.Expanded {
                    Expand(row.Node.Id!!, true)
                } else {
                    for child in index + 1 ... rows.Count {
                        if rows[child].Depth <= row.Depth {
                            break
                        }
                        if rows[child].ParentId == row.Node.Id && !rows[child].Disabled {
                            next = child
                            break
                        }
                    }
                }
            }
        } else if e.Key == Key.Enter {
            ActivateRow(row.Node.Id!!)
        } else if e.Key == Key.Space {
            if row.Node.CheckState != AccessibilityChecked.Unspecified {
                Check(row.Node.Id!!)
            } else {
                Select(row.Node.Id!!, e.Modifiers.HasPrimary, e.Modifiers.Shift)
            }
        } else if e.Key == Key.F2 {
            InvokeInputCallback(input.OnRename, row.Node.Id!!)
        } else {
            return
        }
        e.PreventDefault()
        e.StopPropagation()
        if next >= 0 && next < rows.Count {
            let id = rows[next].Node.Id!!
            if next != index &&
                input.OnSelectionChange != nil &&
                (e.Key == Key.Up || e.Key == Key.Down || e.Key == Key.Home || e.Key == Key.End) &&
                (!e.Modifiers.HasPrimary || e.Modifiers.Shift) {
                Select(id, e.Modifiers.HasPrimary, e.Modifiers.Shift)
            } else {
                Activate(id)
            }
        }
    }
}
