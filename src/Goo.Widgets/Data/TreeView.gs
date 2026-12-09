package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Identifies the insertion position relative to a target tree row.
public enum TreeDropPosition {
    /// Inserts dropped nodes before the target sibling.
    Before;
    /// Inserts dropped nodes after the target sibling.
    After;
    /// Inserts dropped nodes as children of the target node.
    Into
}

/// Describes a completed drag-and-drop request inside a TreeView.
public data struct TreeDropRequest {
    private var sourceIds IReadOnlyList[string]?
    private var targetId string?
    private var position TreeDropPosition

    /// Creates an empty tree drop request.
    public init() { }

    /// Creates a tree drop request with dragged source identifiers, target identifier, and insertion position.
    public init(sourceIds IReadOnlyList[string], targetId string, position TreeDropPosition) {
        this.sourceIds = sourceIds
        this.targetId = targetId ?? ""
        this.position = position
    }

    /// Gets or initializes the identifiers of the dragged source nodes.
    public prop SourceIds IReadOnlyList[string]? {
        get -> sourceIds;
        init -> sourceIds = value
    }
    /// Gets or initializes the identifier of the destination node.
    public prop TargetId string {
        get -> targetId ?? "";
        init -> targetId = value ?? ""
    }
    /// Gets or initializes where the dragged nodes were dropped relative to TargetId.
    public prop Position TreeDropPosition {
        get -> position;
        init -> position = value
    }
}

/// Describes a requested check-state change for a tree node.
public data struct TreeCheckChange {
    private var id string?
    private var checkState AccessibilityChecked

    /// Creates an empty tree check change payload.
    public init() { }

    /// Creates a tree check change payload with the node identifier and requested check state.
    public init(id string, checkState AccessibilityChecked) {
        this.id = id ?? ""
        this.checkState = checkState
    }

    /// Gets or initializes the identifier of the node whose check state changed.
    public prop Id string {
        get -> id ?? "";
        init -> id = value ?? ""
    }
    /// Gets or initializes the requested next check state.
    public prop CheckState AccessibilityChecked {
        get -> checkState;
        init -> checkState = value
    }
}

/// Describes a hierarchical node rendered inside a TreeView.
public data struct TreeNode {
    private var id string?
    private var label string?
    private var leading Blob?
    private var trailing Blob?
    private var content Blob?
    private var children IReadOnlyList[TreeNode]?
    private var hasChildren bool
    private var checkState AccessibilityChecked
    private var disabled bool

    /// Creates an empty tree node.
    public init() { }

    /// Creates a tree node with a stable identifier, visible label, optional children, and lazy-branch flag.
    public init(id string, label string, children IReadOnlyList[TreeNode]? = nil, hasChildren bool = false) {
        this.id = id ?? ""
        this.label = label
        this.children = children
        this.hasChildren = hasChildren
    }

    /// Gets or initializes the stable, nonempty identifier unique across the entire tree.
    public prop Id string {
        get -> id ?? "";
        init -> id = value ?? ""
    }
    /// Gets or initializes the visible and accessible label. Nil falls back to Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes optional leading content rendered before the label or Content slot.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes optional trailing content rendered after the label or Content slot.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes optional custom content replacing the default label text.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets or initializes child nodes in display order.
    public prop Children IReadOnlyList[TreeNode]? {
        get -> children;
        init -> children = value
    }
    /// Gets or initializes whether this node is a branch whose children may load lazily.
    public prop HasChildren bool {
        get -> hasChildren;
        init -> hasChildren = value
    }
    /// Gets or initializes the optional check state. Unspecified omits the checkbox indicator.
    public prop CheckState AccessibilityChecked {
        get -> checkState;
        init -> checkState = value
    }
    /// Gets or initializes whether this node and all of its descendants reject interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
}

/// Displays a hierarchical tree with optional virtualization, keyboard navigation, checkboxes, lazy loading, and drag-and-drop.
public data struct TreeView {
    private var key string?
    private var handle ElementHandle?
    private var viewportHandle ElementHandle?
    private var nodes IReadOnlyList[TreeNode]?
    private var expandedIds IReadOnlyList[string]?
    private var onExpandedIdsChange Callback[IReadOnlyList[string]]
    private var selectionMode SelectionMode?
    private var selectedId string?
    private var selectedIds IReadOnlyList[string]?
    private var onSelect Callback[string]
    private var onSelectionChange Callback[IReadOnlyList[string]]
    private var onInvoke Callback[string]
    private var expandOnActivate bool
    private var onCheckChange Callback[TreeCheckChange]
    private var loadingIds IReadOnlyList[string]?
    private var onLoadChildren Callback[string]
    private var onRename Callback[string]
    private var onDrop Callback[TreeDropRequest]
    private var virtualize bool?
    private var rowHeight float64?
    private var indent float64?
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var rowStyle Style?

    /// Creates an empty tree view.
    public init() { }

    /// Creates a tree view with root nodes, an optional selected identifier, and an optional selection callback.
    public init(
        nodes IReadOnlyList[TreeNode],
        selectedId string? = nil,
        onSelect Callback[string] = default(Callback[string])
    ) {
        this.nodes = nodes
        this.selectedId = selectedId
        this.onSelect = onSelect
    }

    /// Gets or initializes the reconciliation key for the mounted tree view cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the tree root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the element handle bound to the scroll viewport.
    public prop ViewportHandle ElementHandle? {
        get -> viewportHandle;
        init -> viewportHandle = value
    }
    /// Gets or initializes the root tree nodes in display order. Node identifiers must be nonempty and unique across the hierarchy.
    public prop Nodes IReadOnlyList[TreeNode]? {
        get -> nodes;
        init -> nodes = value
    }
    /// Gets or initializes controlled expanded node identifiers. When nil and OnExpandedIdsChange is empty, expansion state is managed locally.
    public prop ExpandedIds IReadOnlyList[string]? {
        get -> expandedIds;
        init -> expandedIds = value
    }
    /// Gets or initializes the callback invoked with the updated ordered list of expanded node identifiers.
    public prop OnExpandedIdsChange Callback[IReadOnlyList[string]] {
        get -> onExpandedIdsChange;
        init -> onExpandedIdsChange = value
    }
    /// Gets or initializes the selection policy. Nil resolves to Multiple when SelectedIds or OnSelectionChange is set, else Single.
    public prop SelectionMode SelectionMode? {
        get -> selectionMode;
        init -> selectionMode = value
    }
    /// Gets or initializes the controlled selected node identifier in single-selection mode.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets or initializes the controlled selected node identifiers. Takes precedence over SelectedId when supplied.
    public prop SelectedIds IReadOnlyList[string]? {
        get -> selectedIds;
        init -> selectedIds = value
    }
    /// Gets or initializes the callback invoked with the newly selected node identifier.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets or initializes the callback invoked with the ordered list of selected node identifiers.
    public prop OnSelectionChange Callback[IReadOnlyList[string]] {
        get -> onSelectionChange;
        init -> onSelectionChange = value
    }
    /// Gets or initializes the callback invoked when a row is double-clicked or activated with Enter.
    public prop OnInvoke Callback[string] {
        get -> onInvoke;
        init -> onInvoke = value
    }
    /// Gets or initializes whether row activation also toggles branch expansion.
    public prop ExpandOnActivate bool {
        get -> expandOnActivate;
        init -> expandOnActivate = value
    }
    /// Gets or initializes the callback invoked when a node checkbox is toggled.
    public prop OnCheckChange Callback[TreeCheckChange] {
        get -> onCheckChange;
        init -> onCheckChange = value
    }
    /// Gets or initializes branch identifiers currently loading child nodes.
    public prop LoadingIds IReadOnlyList[string]? {
        get -> loadingIds;
        init -> loadingIds = value
    }
    /// Gets or initializes the callback invoked when expanding a branch with HasChildren and no loaded Children.
    public prop OnLoadChildren Callback[string] {
        get -> onLoadChildren;
        init -> onLoadChildren = value
    }
    /// Gets or initializes the callback invoked when F2 is pressed on the active node.
    public prop OnRename Callback[string] {
        get -> onRename;
        init -> onRename = value
    }
    /// Gets or initializes the callback invoked when dragged nodes are dropped onto a valid target row.
    public prop OnDrop Callback[TreeDropRequest] {
        get -> onDrop;
        init -> onDrop = value
    }
    /// Gets or initializes whether flattened visible rows are virtualized. Nil defaults to true.
    public prop Virtualize bool? {
        get -> virtualize;
        init -> virtualize = value
    }
    /// Gets or initializes the fixed row height in logical pixels. Nil uses the density control height.
    public prop RowHeight float64? {
        get -> rowHeight;
        init -> rowHeight = value
    }
    /// Gets or initializes indentation per depth level in logical pixels. Nil uses theme spacing.
    public prop Indent float64? {
        get -> indent;
        init -> indent = value
    }
    /// Gets or initializes the spacing density applied to rows.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether the entire tree rejects user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the accessible name override for the tree. Nil defaults to "Tree".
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
    /// Gets or initializes a style override applied through BasedOn on each tree row.
    public prop RowStyle Style? {
        get -> rowStyle;
        init -> rowStyle = value
    }

    /// Mounts a stateful tree view cell for these props.
    public func Build() Blob -> Cell.Mount[TreeView, TreeViewCell](this, key)

    /// Converts a tree view into a Goo element tree.
    public func operator implicit(widget TreeView) Blob -> widget.Build()
}

internal data struct TreeWalkFrame {
    internal var Node TreeNode
    internal var ParentId string?
    internal var Depth int32
    internal var Visible bool
    internal var Disabled bool
    internal var PositionInSet int32
    internal var SizeOfSet int32
}

internal data struct TreeViewRowEntry {
    internal var VirtualKey string
    internal var Node TreeNode
    internal var ParentId string?
    internal var Depth int32
    internal var PositionInSet int32
    internal var SizeOfSet int32
    internal var IsBranch bool
    internal var Expanded bool
    internal var Selected bool
    internal var Disabled bool
    internal var Loading bool
}

internal class TreeDragPayload {
    internal let Owner TreeViewCell
    internal let Ids[]string

    internal init(owner TreeViewCell, ids[]string) {
        Owner = owner
        Ids = ids
    }
}

internal class TreeViewCell : Cell[TreeView] {
    private let defaultRootHandle ElementHandle = ElementHandle()
    private let defaultViewportHandle ElementHandle = ElementHandle()
    private let rowHandles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private let localExpanded HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private let typeAhead TypeAhead = TypeAhead()
    private var allNodes Dictionary[string, TreeViewRowEntry] = Dictionary[string, TreeViewRowEntry](
        StringComparer.Ordinal
    )
    private var allNodeOrder List[string] = List[string]()
    private var visibleIndices Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var keyPositions Dictionary[string, int32] = Dictionary[string, int32](StringComparer.Ordinal)
    private var rows List[TreeViewRowEntry] = List[TreeViewRowEntry]()
    private var expandedSet HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var selectedSet HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var loadingSet HashSet[string] = HashSet[string](StringComparer.Ordinal)
    private var activeId string?
    private var anchorId string?
    private var dropTargetId string?
    private var lastSelectedId string?
    private var requestedSelection string?
    private var pointerFocus bool
    private var rightToLeft bool
    private var pointerModifiers KeyModifiers
    private var pointerFromChild bool
    private var pointerClickCount int32
    private var version int64

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        if let explicitHeight = props.RowHeight {
            if !Double.IsFinite(explicitHeight) || explicitHeight <= 0.0 {
                throw ArgumentOutOfRangeException("RowHeight", "Use a finite positive RowHeight.")
            }
        }
        if let explicitIndent = props.Indent {
            if !Double.IsFinite(explicitIndent) || explicitIndent < 0.0 {
                throw ArgumentOutOfRangeException("Indent", "Use a finite non-negative Indent.")
            }
        }

        let rowHeight = props.RowHeight ?? tokens.ControlHeightFor(props.Density)
        let indent = props.Indent ?? tokens.Spacing * 5.0
        let mode = resolveSelectionMode(props)
        let isControlledExpansion = props.ExpandedIds != nil || !props.OnExpandedIdsChange.IsEmpty

        let nextExpanded = HashSet[string](StringComparer.Ordinal)
        if isControlledExpansion {
            if let expIds = props.ExpandedIds {
                for i in 0 ... expIds.Count {
                    let id = expIds[i]
                    if !String.IsNullOrEmpty(id) {
                        let _ = nextExpanded.Add(id)
                    }
                }
            }
        } else {
            nextExpanded.UnionWith(localExpanded)
        }
        expandedSet = nextExpanded

        let nextSelected = HashSet[string](StringComparer.Ordinal)
        if mode != SelectionMode.None {
            if let selIds = props.SelectedIds {
                for i in 0 ... selIds.Count {
                    let id = selIds[i]
                    if !String.IsNullOrEmpty(id) {
                        let _ = nextSelected.Add(id)
                    }
                }
            } else if let selId = props.SelectedId {
                let _ = nextSelected.Add(selId)
            }
        }
        selectedSet = nextSelected

        let nextLoading = HashSet[string](StringComparer.Ordinal)
        if let loadIds = props.LoadingIds {
            for i in 0 ... loadIds.Count {
                let id = loadIds[i]
                if !String.IsNullOrEmpty(id) {
                    let _ = nextLoading.Add(id)
                }
            }
        }
        loadingSet = nextLoading

        let previousNodes = allNodes
        let nextAllNodes = Dictionary[string, TreeViewRowEntry](StringComparer.Ordinal)
        let nextOrder = List[string]()
        let nextVisibleIndices = Dictionary[string, int32](StringComparer.Ordinal)
        let nextKeyPositions = Dictionary[string, int32](StringComparer.Ordinal)
        let nextRows = List[TreeViewRowEntry]()
        let searchable = List[string]()

        let stack = Stack[TreeWalkFrame]()
        if let rootNodes = props.Nodes {
            pushChildren(stack, rootNodes, nil, 0, true, props.Disabled)
        }

        while stack.Count > 0 {
            let walk = stack.Pop()
            let node = walk.Node
            let id = node.Id
            if String.IsNullOrEmpty(id) || id.Contains('\0') || nextAllNodes.ContainsKey(id) {
                throw ArgumentException(
                    "Tree node IDs must be nonempty and unique; cyclic/shared nodes are not supported."
                )
            }
            if node.CheckState != AccessibilityChecked.Unspecified && node.CheckState != AccessibilityChecked.False
            && node.CheckState != AccessibilityChecked.True && node.CheckState != AccessibilityChecked.Mixed {
                throw ArgumentOutOfRangeException("CheckState", "Invalid AccessibilityChecked value.")
            }

            let children = node.Children
            let childCount = children?.Count ?? 0
            let isBranch = childCount > 0 || node.HasChildren
            let isExpanded = isBranch && expandedSet.Contains(id)
            let isDisabled = walk.Disabled || node.Disabled
            let virtualKey = "node:" + id
            let entry = TreeViewRowEntry{
                VirtualKey: virtualKey,
                Node: node,
                ParentId: walk.ParentId,
                Depth: walk.Depth,
                PositionInSet: walk.PositionInSet,
                SizeOfSet: walk.SizeOfSet,
                IsBranch: isBranch,
                Expanded: isExpanded,
                Selected: selectedSet.Contains(id),
                Disabled: isDisabled,
                Loading: false,
            }
            nextAllNodes.Add(id, entry)
            nextOrder.Add(id)

            if walk.Visible {
                nextVisibleIndices.Add(id, nextRows.Count)
                nextKeyPositions[virtualKey] = nextRows.Count
                nextRows.Add(entry)
                if !isDisabled {
                    searchable.Add(id)
                }
                if isExpanded && loadingSet.Contains(id) {
                    let loadKey = "loading:" + id
                    nextKeyPositions[loadKey] = nextRows.Count
                    nextRows.Add(
                        TreeViewRowEntry{
                            VirtualKey: loadKey,
                            Node: TreeNode{Id: id + "\0loading", Label: "Loading..."},
                            ParentId: id,
                            Depth: walk.Depth + 1,
                            Disabled: true,
                            Loading: true,
                        }
                    )
                }
            }

            if let childList = children {
                if childList.Count > 0 {
                    pushChildren(stack, childList, id, walk.Depth + 1, walk.Visible && isExpanded, isDisabled)
                }
            }
        }

        allNodes = nextAllNodes
        allNodeOrder = nextOrder
        visibleIndices = nextVisibleIndices
        keyPositions = nextKeyPositions
        rows = nextRows
        version++

        let stale = List[string]()
        for pair in rowHandles {
            if !allNodes.ContainsKey(pair.Key) {
                stale.Add(pair.Key)
            }
        }
        for i in 0 ... stale.Count {
            let _ = rowHandles.Remove(stale[i])
        }

        if props.SelectedId != lastSelectedId && props.SelectedId != requestedSelection {
            if enabledRowIndex(props.SelectedId) >= 0 {
                activeId = props.SelectedId
            }
        }
        lastSelectedId = props.SelectedId
        requestedSelection = nil

        if enabledRowIndex(activeId) < 0 {
            var ancestor = activeId
            while ancestor != nil {
                if previousNodes.TryGetValue(ancestor, out var prevRow) {
                    ancestor = prevRow.ParentId
                    if enabledRowIndex(ancestor) >= 0 {
                        break
                    }
                } else {
                    ancestor = nil
                }
            }
            if enabledRowIndex(ancestor) >= 0 {
                activeId = ancestor
            } else if enabledRowIndex(props.SelectedId) >= 0 {
                activeId = props.SelectedId
            } else if searchable.Count > 0 {
                activeId = searchable[0]
            } else {
                activeId = nil
            }
        }

        if let currentDrop = dropTargetId {
            if !visibleIndices.ContainsKey(currentDrop) {
                dropTargetId = nil
            }
        }

        typeAhead.Items = searchable
        typeAhead.TextForId = (id string) -> {
            if allNodes.TryGetValue(id, out var info) {
                return info.Node.Label ?? id
            }
            return id
        }
        typeAhead.OnMatch = (id string) -> activateItem(id)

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
            DefaultStyle: tokens.TreeViewRootDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            Focusable: !props.Disabled,
            Disabled: props.Disabled,
            FocusTarget: activeHandle,
            OnPointerDown: (_ PointerEvent) -> handleRootPointerDown(),
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            OnFocus: (_ FocusEvent) -> handleRootFocus(),
            OnBlur: (_ FocusEvent) -> handleRootBlur(),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Tree,
                Name: props.AccessibilityName ?? "Tree",
                MultiSelectable: mode == SelectionMode.Multiple,
                Relationships: relationships,
            },
        }

        let useVirtual = props.Virtualize ?? true
        if useVirtual {
            let rowsSnapshot = rows.ToArray()
            let positionsSnapshot = keyPositions
            let dropSnapshot = dropTargetId
            let source = FixedRowVirtualSource(
                rowsSnapshot.Length,
                rowHeight,
                version,
                (i int32) -> rowsSnapshot[i].VirtualKey,
                (i int32) -> buildRow(
                    rowsSnapshot[i],
                    rowHeight,
                    indent,
                    isControlledExpansion,
                    mode,
                    dropSnapshot,
                    props,
                    tokens,
                    false
                ),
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
        } else {
            let scroll = Column{
                Handle: viewportHandle,
                Key: "viewport",
                FlexGrow: 1.0,
                FlexBasis: 0.0,
                MinWidth: 0.0,
                MinHeight: 0.0,
                OverflowX: Overflow.Hidden,
                OverflowY: Overflow.Scroll,
            }
            for i in 0 ... rows.Count {
                scroll.Add(
                    buildRow(rows[i], rowHeight, indent, isControlledExpansion, mode, dropTargetId, props, tokens, true)
                )
            }
            root.Add(scroll)
        }

        return root
    }

    private func buildRow(
        entry TreeViewRowEntry,
        rowHeight float64,
        indent float64,
        isControlledExpansion bool,
        mode SelectionMode,
        dropSnapshot string?,
        props TreeView,
        tokens WidgetTokens,
        assignKey bool
    ) Blob {
        let basePad = tokens.ControlPaddingFor(props.Density)
        let padStart = basePad + float64(entry.Depth) * indent
        if entry.Loading {
            let loadingRow = Row{
                Height: rowHeight,
                MinWidth: 0.0,
                FlexShrink: 0.0,
                AlignItems: AlignItems.Center,
                PaddingStart: padStart,
                Accessibility: Accessibility{Role: AccessibilityRole.Status, Name: "Loading children", Busy: true},
                Text{
                    Content: "Loading...",
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                    TextWrap: TextWrap.NoWrap,
                },
            }
            if assignKey {
                loadingRow.Key = entry.VirtualKey
            }
            return loadingRow
        }

        let id = entry.Node.Id
        let labelText = entry.Node.Label ?? id
        let isDropTarget = dropSnapshot == id
        let canToggleExpand = !entry.Disabled && (!isControlledExpansion || !props.OnExpandedIdsChange.IsEmpty)

        let actions = List[AccessibilityAction]()
        if !entry.Disabled {
            actions.Add(AccessibilityAction.Focus)
            if mode != SelectionMode.None {
                actions.Add(AccessibilityAction.Select)
            }
            actions.Add(AccessibilityAction.Activate)
            if entry.IsBranch && canToggleExpand {
                actions.Add(entry.Expanded ? AccessibilityAction.Collapse : AccessibilityAction.Expand)
            }
        }
        let rowAccessibility = Accessibility{
            Role: AccessibilityRole.TreeItem,
            Name: labelText,
            Level: entry.Depth + 1,
            PositionInSet: entry.PositionInSet,
            SizeOfSet: entry.SizeOfSet,
            Selected: entry.Selected,
            Checked: entry.Node.CheckState,
            Expanded: entry.IsBranch ? entry.Expanded : nil,
        }
        if actions.Count > 0 {
            rowAccessibility.Actions = actions.ToArray()
            rowAccessibility.OnAction = (req AccessibilityActionRequest) -> handleRowAccessibilityAction(id, req)
        }

        let row = Row{
            Handle: rowHandle(id),
            DefaultStyle: tokens.TreeRowDefault(entry.Selected, isDropTarget),
            Class: entry.Selected ? "row selected" : "row",
            BasedOn: tokens.TreeRowLayout(props.Density),
            Height: rowHeight,
            FlexShrink: 0.0,
            Overflow: Overflow.Hidden,
            PaddingStart: padStart,
            Disabled: entry.Disabled,
            Focusable: false,
            TabStop: false,
            Cursor: entry.Disabled ? Cursor.Default : Cursor.Pointer,
            OnPointerDown: entry.Disabled
            ? Callback[PointerEvent].Empty
            : Callback[PointerEvent]((e PointerEvent) -> handleRowPointerDown(e)),
            OnClick: entry.Disabled ? Callback.Empty : Callback(() -> handleRowClick(id)),
            Accessibility: rowAccessibility,
        }
        if assignKey {
            row.Key = entry.VirtualKey
        }
        if let rs = props.RowStyle {
            row.BasedOn = rs
        }

        if !props.OnDrop.IsEmpty && !entry.Disabled {
            row.DragSource = DragSource((_ DragStartEvent) -> createDragData(id))
            row.DropTarget = DropTarget(
                (e DragEvent) -> canDrop(e, id) ? DragEffect.Move : DragEffect.None,
                (e DragEvent) -> handleDropEvent(e, id, rowHeight)
            )
        }

        let expanderSize = Math.Min(24.0, rowHeight)
        if entry.IsBranch {
            let chevron = entry.Expanded
            ? ControlGlyphs.ChevronDown
            : (tokens.RightToLeft ? ControlGlyphs.ChevronLeft : ControlGlyphs.ChevronRight)
            row.Add(
                Button{
                    Key: "expander",
                    Width: expanderSize,
                    Height: expanderSize,
                    MinWidth: 0.0,
                    Padding: 0.0,
                    BorderWidth: 0.0,
                    BackgroundColor: Color.Transparent,
                    BoxShadows: []BoxShadow{},
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    FlexShrink: 0.0,
                    Focusable: false,
                    TabStop: false,
                    Disabled: !canToggleExpand,
                    Cursor: canToggleExpand ? Cursor.Pointer : Cursor.Default,
                    OnClick: canToggleExpand ? Callback(() -> toggleExpand(id, !entry.Expanded)) : Callback.Empty,
                    Accessibility: Accessibility{Hidden: true},
                    ControlGlyphs.Icon(chevron, 16.0, entry.Disabled ? tokens.DisabledText : tokens.MutedText),
                }
            )
        } else {
            row.Add(
                Container{
                    Key: "expander",
                    Width: expanderSize,
                    Height: expanderSize,
                    FlexShrink: 0.0,
                    Accessibility: Accessibility{Hidden: true},
                }
            )
        }

        if entry.Node.CheckState != AccessibilityChecked.Unspecified {
            let state = entry.Node.CheckState
            let isCheckedOrMixed = state == AccessibilityChecked.True || state == AccessibilityChecked.Mixed
            let canCheck = !entry.Disabled && !props.OnCheckChange.IsEmpty
            let indicator = Container{
                DefaultStyle: tokens.CheckboxIndicatorDefault(isCheckedOrMixed, !canCheck),
                HitTestSelf: false,
            }
            if isCheckedOrMixed {
                indicator.Add(
                    ControlGlyphs.Icon(
                        state == AccessibilityChecked.Mixed ? ControlGlyphs.Minus : ControlGlyphs.Check,
                        tokens.Spacing * 3.5,
                        !canCheck ? tokens.DisabledText : tokens.OnAccent
                    )
                )
            }
            row.Add(
                Button{
                    Key: "check",
                    Width: expanderSize,
                    Height: expanderSize,
                    MinWidth: 0.0,
                    Padding: 0.0,
                    BorderWidth: 0.0,
                    BackgroundColor: Color.Transparent,
                    BoxShadows: []BoxShadow{},
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    FlexShrink: 0.0,
                    Focusable: false,
                    TabStop: false,
                    Disabled: !canCheck,
                    Cursor: canCheck ? Cursor.Pointer : Cursor.Default,
                    OnClick: canCheck ? Callback(() -> toggleCheck(id)) : Callback.Empty,
                    Accessibility: Accessibility{Hidden: true},
                    indicator,
                }
            )
        }

        if let leading = entry.Node.Leading {
            row.Add(leading)
        }

        if let custom = entry.Node.Content {
            row.Add(Container{Key: "content", FlexGrow: 1.0, FlexShrink: 1.0, MinWidth: 0.0, custom})
        } else {
            row.Add(
                Text{
                    Key: "content",
                    Content: labelText,
                    FlexGrow: 1.0,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                }
            )
        }

        if let trailing = entry.Node.Trailing {
            row.Add(trailing)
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

    private func enabledRowIndex(id string?) int32 {
        if let targetId = id {
            if visibleIndices.TryGetValue(targetId, out var idx) {
                if !rows[idx].Disabled {
                    return idx
                }
            }
        }
        return -1
    }

    private func activateItem(id string) {
        if Props.Disabled || enabledRowIndex(id) < 0 {
            return
        }
        let changed = activeId != id
        activeId = id
        let rootHandle = Props.Handle ?? defaultRootHandle
        let _ = rootHandle.Focus()
        let _ = rootHandle.SetFocusTarget(rowHandle(id))
        revealActive()
        if changed {
            Rebuild()
        }
    }

    private func revealActive() {
        let idx = enabledRowIndex(activeId)
        if idx < 0 {
            return
        }
        let id = rows[idx].Node.Id
        let handle = rowHandle(id)
        if !handle.ScrollIntoView() {
            if Props.Virtualize ?? true {
                let viewportHandle = Props.ViewportHandle ?? defaultViewportHandle
                let _ = viewportHandle.ScrollToItem("node:" + id, ScrollAlignment.Nearest, true)
            }
        }
    }

    private func selectItem(id string, toggle bool, extend bool) {
        let targetIdx = enabledRowIndex(id)
        if Props.Disabled || targetIdx < 0 {
            return
        }
        let previous = activeId
        activateItem(id)
        requestedSelection = id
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
            next.UnionWith(selectedSet)
        }
        if extend {
            let existingAnchor = enabledRowIndex(anchorId)
            let resolvedAnchor = existingAnchor >= 0 ? existingAnchor : Math.Max(0, enabledRowIndex(previous))
            let lo = Math.Min(resolvedAnchor, targetIdx)
            let hi = Math.Max(resolvedAnchor, targetIdx)
            for i in lo ... hi + 1 {
                if !rows[i].Disabled {
                    let _ = next.Add(rows[i].Node.Id)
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
        for i in 0 ... rows.Count {
            let item = rows[i]
            if !item.Disabled && next.Contains(item.Node.Id) {
                ordered.Add(item.Node.Id)
            }
        }
        if !Props.OnSelectionChange.IsEmpty {
            Props.OnSelectionChange.Invoke(ordered.ToArray())
        }
        if !Props.OnSelect.IsEmpty && next.Contains(id) {
            Props.OnSelect.Invoke(id)
        }
    }

    private func toggleExpand(id string, wantExpanded bool) {
        let idx = enabledRowIndex(id)
        if Props.Disabled || idx < 0 {
            return
        }
        let row = rows[idx]
        if !row.IsBranch {
            return
        }
        activateItem(id)

        let isControlled = Props.ExpandedIds != nil || !Props.OnExpandedIdsChange.IsEmpty
        if isControlled {
            let next = HashSet[string](expandedSet, StringComparer.Ordinal)
            if wantExpanded {
                let _ = next.Add(id)
            } else {
                let _ = next.Remove(id)
            }
            let ordered = List[string]()
            for i in 0 ... allNodeOrder.Count {
                let nodeId = allNodeOrder[i]
                if next.Contains(nodeId) {
                    ordered.Add(nodeId)
                }
            }
            if !Props.OnExpandedIdsChange.IsEmpty {
                Props.OnExpandedIdsChange.Invoke(ordered.ToArray())
            }
        } else {
            if wantExpanded {
                let _ = localExpanded.Add(id)
            } else {
                let _ = localExpanded.Remove(id)
            }
            Rebuild()
        }

        let hasLoadedChildren = (row.Node.Children?.Count ?? 0) > 0
        if wantExpanded && row.Node.HasChildren && !hasLoadedChildren && !loadingSet.Contains(id) {
            Props.OnLoadChildren.Invoke(id)
        }
    }

    private func toggleCheck(id string) {
        let idx = enabledRowIndex(id)
        if Props.Disabled || idx < 0 {
            return
        }
        let row = rows[idx]
        if row.Node.CheckState == AccessibilityChecked.Unspecified {
            return
        }
        activateItem(id)
        let nextState = row.Node.CheckState == AccessibilityChecked.True
        ? AccessibilityChecked.False
        : AccessibilityChecked.True
        Props.OnCheckChange.Invoke(TreeCheckChange(id, nextState))
    }

    private func createDragData(id string) DragData? {
        let ids = List[string]()
        if selectedSet.Contains(id) {
            for i in 0 ... rows.Count {
                let item = rows[i]
                if !item.Disabled && selectedSet.Contains(item.Node.Id) {
                    ids.Add(item.Node.Id)
                }
            }
        } else {
            ids.Add(id)
        }
        return DragData(TreeDragPayload(this, ids.ToArray()), DragEffect.Move)
    }

    private func canDrop(e DragEvent, targetId string) bool {
        guard let payload = e.Data.Value as TreeDragPayload else {
            return false
        }
        if !Object.ReferenceEquals(payload.Owner, this) || enabledRowIndex(targetId) < 0 {
            return false
        }
        var ancestor string? = targetId
        while ancestor != nil {
            let current = ancestor
            for i in 0 ... payload.Ids.Length {
                if current == payload.Ids[i] {
                    return false
                }
            }
            if allNodes.TryGetValue(current, out var info) {
                ancestor = info.ParentId
            } else {
                ancestor = nil
            }
        }
        return true
    }

    private func handleDropEvent(e DragEvent, targetId string, rowHeight float64) {
        if e.Kind == DragEventKind.Enter || e.Kind == DragEventKind.Move {
            if canDrop(e, targetId) {
                if dropTargetId != targetId {
                    dropTargetId = targetId
                    Rebuild()
                }
            }
            return
        }
        if e.Kind == DragEventKind.Leave {
            if dropTargetId == targetId {
                dropTargetId = nil
                Rebuild()
            }
            return
        }
        if e.Kind == DragEventKind.Drop {
            if dropTargetId != nil {
                dropTargetId = nil
                Rebuild()
            }
            if canDrop(e, targetId) {
                if let payload = e.Data.Value as TreeDragPayload {
                    let pos = e.Position.Y < rowHeight * 0.25
                    ? TreeDropPosition.Before
                    : (e.Position.Y > rowHeight * 0.75 ? TreeDropPosition.After : TreeDropPosition.Into)
                    Props.OnDrop.Invoke(TreeDropRequest(payload.Ids, targetId, pos))
                }
            }
        }
    }

    private func handleRootPointerDown() {
        pointerFocus = true
        SkipRebuild()
    }

    private func handleRootFocus() {
        if !pointerFocus {
            revealActive()
        }
        SkipRebuild()
    }

    private func handleRootBlur() {
        pointerFocus = false
        typeAhead.Reset()
        SkipRebuild()
    }

    private func handleRowPointerDown(e PointerEvent) {
        pointerModifiers = e.Modifiers
        pointerFromChild = e.IsFromInteractiveChild
        pointerClickCount = e.ClickCount
        SkipRebuild()
    }

    private func handleRowClick(id string) {
        SkipRebuild()
        if pointerFromChild || Props.Disabled {
            return
        }
        let idx = enabledRowIndex(id)
        if idx < 0 {
            return
        }
        let toggle = pointerModifiers.HasCtrl || pointerModifiers.HasPrimary
        selectItem(id, toggle, pointerModifiers.HasShift)
        let row = rows[idx]
        if Props.ExpandOnActivate && row.IsBranch {
            toggleExpand(id, !row.Expanded)
        }
        if pointerClickCount >= 2 {
            Props.OnInvoke.Invoke(id)
        }
    }

    private func handleRowAccessibilityAction(id string, request AccessibilityActionRequest) bool {
        let idx = enabledRowIndex(id)
        if Props.Disabled || idx < 0 {
            return false
        }
        let row = rows[idx]
        let mode = resolveSelectionMode(Props)
        if request.Action == AccessibilityAction.Focus {
            activateItem(id)
            return true
        }
        if request.Action == AccessibilityAction.Select && mode != SelectionMode.None {
            selectItem(id, false, false)
            return true
        }
        if request.Action == AccessibilityAction.Activate {
            if Props.ExpandOnActivate && row.IsBranch {
                if mode == SelectionMode.Single {
                    selectItem(id, false, false)
                }
                toggleExpand(id, !row.Expanded)
                Props.OnInvoke.Invoke(id)
                return true
            }
            if row.Node.CheckState != AccessibilityChecked.Unspecified && !Props.OnCheckChange.IsEmpty {
                toggleCheck(id)
                return true
            }
            if mode != SelectionMode.None {
                selectItem(id, false, false)
            } else {
                activateItem(id)
            }
            Props.OnInvoke.Invoke(id)
            return true
        }
        if (request.Action == AccessibilityAction.Expand || request.Action == AccessibilityAction.Collapse)
        && row.IsBranch {
            let isControlled = Props.ExpandedIds != nil || !Props.OnExpandedIdsChange.IsEmpty
            if !isControlled || !Props.OnExpandedIdsChange.IsEmpty {
                toggleExpand(id, request.Action == AccessibilityAction.Expand)
                return true
            }
        }
        return false
    }

    private func handleKeyDown(e KeyEvent) bool {
        pointerFocus = false
        if Props.Disabled {
            return false
        }
        let idx = enabledRowIndex(activeId)
        if idx < 0 {
            return false
        }
        let row = rows[idx]
        let id = row.Node.Id
        let primary = e.Modifiers.HasCtrl || e.Modifiers.HasPrimary
        let shift = e.Modifiers.HasShift
        let mode = resolveSelectionMode(Props)

        if mode == SelectionMode.Multiple && primary && !e.Modifiers.HasAlt && e.Key == Key.A {
            let allIds = List[string]()
            for i in 0 ... rows.Count {
                if !rows[i].Disabled {
                    allIds.Add(rows[i].Node.Id)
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
            let nextIdx = RovingFocus.Next[TreeViewRowEntry](
                rows,
                idx,
                e.Key,
                AccessibilityOrientation.Vertical,
                false,
                (item TreeViewRowEntry) -> item.Disabled
            )
            if nextIdx >= 0 && nextIdx != idx {
                let nextId = rows[nextIdx].Node.Id
                if mode == SelectionMode.Multiple && (!primary || shift) {
                    selectItem(nextId, primary, shift)
                } else {
                    activateItem(nextId)
                }
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        let collapseKey = rightToLeft ? Key.Right : Key.Left
        if e.Key == collapseKey {
            if row.Expanded {
                toggleExpand(id, false)
            } else if let parentId = row.ParentId {
                if enabledRowIndex(parentId) >= 0 {
                    activateItem(parentId)
                }
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        let expandKey = rightToLeft ? Key.Left : Key.Right
        if e.Key == expandKey {
            if row.IsBranch {
                if !row.Expanded {
                    toggleExpand(id, true)
                } else {
                    for childIdx in idx + 1 ... rows.Count {
                        if rows[childIdx].Depth <= row.Depth {
                            break
                        }
                        if rows[childIdx].ParentId == id && !rows[childIdx].Disabled {
                            activateItem(rows[childIdx].Node.Id)
                            break
                        }
                    }
                }
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        if e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            if mode == SelectionMode.Single {
                selectItem(id, false, false)
            }
            if Props.ExpandOnActivate && row.IsBranch {
                toggleExpand(id, !row.Expanded)
            }
            Props.OnInvoke.Invoke(id)
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        if e.Key == Key.F2 {
            Props.OnRename.Invoke(id)
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        typeAhead.ActiveId = id
        if typeAhead.HandleKey(e) {
            return true
        }

        if e.Key == Key.Space {
            if row.Node.CheckState != AccessibilityChecked.Unspecified {
                toggleCheck(id)
            } else {
                selectItem(id, primary, shift)
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }

        return false
    }

    shared {
        private func resolveSelectionMode(props TreeView) SelectionMode {
            if let explicit = props.SelectionMode {
                return explicit
            }
            if props.SelectedIds != nil || !props.OnSelectionChange.IsEmpty {
                return SelectionMode.Multiple
            }
            return SelectionMode.Single
        }

        private func pushChildren(
            stack Stack[TreeWalkFrame],
            children IReadOnlyList[TreeNode],
            parentId string?,
            depth int32,
            visible bool,
            disabled bool
        ) {
            for var i = children.Count; i > 0; i-- {
                stack.Push(
                    TreeWalkFrame{
                        Node: children[i - 1],
                        ParentId: parentId,
                        Depth: depth,
                        Visible: visible,
                        Disabled: disabled,
                        PositionInSet: i - 1,
                        SizeOfSet: children.Count,
                    }
                )
            }
        }
    }
}
