package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Selects segmented, toolbar, or chip presentation for a toggle group.
public enum ToggleGroupVariant {
    /// Joins choices inside one segmented surface.
    Segmented;
    /// Shows choices as separate toolbar buttons.
    Toolbar;
    /// Shows choices as rounded selectable chips.
    Chips
}

/// Identifies one toggle choice with an optional label and leading content.
public data struct ToggleOption {
    private var id string = ""
    private var label string?
    private var leading Blob?
    private var disabled bool

    /// Creates an empty toggle option.
    public init() { }

    /// Creates a toggle option with a stable ID and optional label, leading content, and disabled state.
    public init(id string, label string? = nil, leading Blob? = nil, disabled bool = false) {
        this.id = id
        this.label = label
        this.leading = leading
        this.disabled = disabled
    }

    /// Gets the stable, nonempty identity unique within the group.
    public prop Id string {
        get -> id;
        init -> id = value
    }
    /// Gets the visible and accessible label. Nil uses Id.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets optional content shown before the label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets whether this option rejects user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
}

/// Displays a roving-focus group of single- or multi-select toggle buttons.
public data struct ToggleGroup {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[ToggleOption]?
    private var selectedId string?
    private var selectedIds IReadOnlyList[string]?
    private var multiple bool
    private var onSelect Callback[string]
    private var onSelectionChange Callback[IReadOnlyList[string]]
    private var variant ToggleGroupVariant
    private var orientation AccessibilityOrientation?
    private var stretch bool
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Creates an empty toggle group.
    public init() { }

    /// Creates a single-selection toggle group with choices, a selected ID, and a selection callback.
    public init(items IReadOnlyList[ToggleOption], selectedId string?, onSelect Callback[string]) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
    }

    /// Creates a multi-selection toggle group with choices, selected IDs, and an optional selection callback.
    public init(
        items IReadOnlyList[ToggleOption],
        selectedIds IReadOnlyList[string]?,
        onSelectionChange Callback[IReadOnlyList[string]] = default(Callback[IReadOnlyList[string]])
    ) {
        this.items = items
        this.selectedIds = selectedIds
        this.multiple = true
        this.onSelectionChange = onSelectionChange
    }

    /// Gets the reconciliation key for the mounted toggle group cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the ordered toggle choices. IDs must be nonempty and unique.
    public prop Items IReadOnlyList[ToggleOption]? {
        get -> items;
        init -> items = value
    }
    /// Gets the controlled single selected ID when SelectedIds is nil.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets the controlled selected IDs. When non-nil, overrides SelectedId.
    public prop SelectedIds IReadOnlyList[string]? {
        get -> selectedIds;
        init -> selectedIds = value
    }
    /// Gets whether multiple items can be selected at once.
    public prop Multiple bool {
        get -> multiple;
        init -> multiple = value
    }
    /// Gets the callback invoked with the chosen ID in single-selection mode.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets the callback invoked with the updated selected IDs in display order.
    public prop OnSelectionChange Callback[IReadOnlyList[string]] {
        get -> onSelectionChange;
        init -> onSelectionChange = value
    }
    /// Gets the visual presentation variant.
    public prop Variant ToggleGroupVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets the layout and arrow-key navigation direction. Nil uses Horizontal.
    public prop Orientation AccessibilityOrientation? {
        get -> orientation;
        init -> orientation = value
    }
    /// Gets whether items grow equally to fill available group space.
    public prop Stretch bool {
        get -> stretch;
        init -> stretch = value
    }
    /// Gets the spacing and target-size density for items.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether all items reject user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible group name. Nil uses "Options".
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
    /// Gets an optional style override applied through BasedOn on each item button.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful toggle group cell for these props.
    public func Build() Blob -> Cell.Mount[ToggleGroup, ToggleGroupCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget ToggleGroup) Blob -> widget.Build()
}

internal class ToggleGroupCell : Cell[ToggleGroup] {
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private var focusedId string?
    private var hasFocus bool
    private var rightToLeft bool

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        let items = props.Items ?? []ToggleOption{}
        let orientation = props.Orientation ?? AccessibilityOrientation.Horizontal
        let seen = HashSet[string](StringComparer.Ordinal)
        var firstEnabled string?
        var firstSelected string?
        var focusedEnabled string?
        for index in 0 ... items.Count {
            let item = items[index]
            if String.IsNullOrEmpty(item.Id) || !seen.Add(item.Id) {
                throw ArgumentException("Toggle IDs must be nonempty and unique")
            }
            if !props.Disabled && !item.Disabled {
                if firstEnabled == nil {
                    firstEnabled = item.Id
                }
                if firstSelected == nil && isSelected(item.Id) {
                    firstSelected = item.Id
                }
                if hasFocus && item.Id == focusedId {
                    focusedEnabled = item.Id
                }
            }
        }
        let tabStop = focusedEnabled ?? firstSelected ?? firstEnabled

        if handles.Count > 0 {
            var removed List[string]?
            for entry in handles {
                if !seen.Contains(entry.Key) {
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

        let segmented = props.Variant == ToggleGroupVariant.Segmented
        let root = Container{
            Handle: props.Handle,
            DefaultStyle: segmented ? tokens.SegmentedGroupDefault(orientation) : tokens.GroupDefault(orientation),
            Class: WidgetStyles.MergeClass(segmented ? "well" : nil, props.Class),
            BasedOn: props.Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: props.AccessibilityName ?? "Options",
                Orientation: orientation,
            },
        }

        let variantIndex = int32(props.Variant)
        let isChips = props.Variant == ToggleGroupVariant.Chips
        for index in 0 ... items.Count {
            let item = items[index]
            let id = item.Id
            if !handles.ContainsKey(id) {
                handles.Add(id, ElementHandle())
            }
            let active = isSelected(id)
            let enabled = !props.Disabled && !item.Disabled
            let button = Button{
                Key: id,
                Handle: handles[id],
                DefaultStyle: tokens.ToggleItemDefault(variantIndex, active),
                Class: WidgetStyles.MergeClass(isChips ? nil : "ghost", active ? "selected" : nil),
                BasedOn: tokens.ToggleItemLayout(variantIndex, props.Stretch, props.Density),
                Disabled: !enabled,
                TabStop: id == tabStop,
                Cursor: enabled ? Cursor.Pointer : Cursor.Default,
                OnClick: enabled ? Callback(() -> selectItem(id)) : Callback.Empty,
                OnFocus: (e FocusEvent) -> onItemFocus(id),
                OnBlur: (e FocusEvent) -> onItemBlur(id),
                OnKeyDown: (e KeyEvent) -> move(id, e),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Button,
                    Name: item.Label ?? id,
                    Checked: active ? AccessibilityChecked.True : AccessibilityChecked.False,
                },
            }
            if let itemStyle = props.ItemStyle {
                button.BasedOn = itemStyle
            }
            if let leading = item.Leading {
                button.Add(leading)
            }
            button.Add(
                Text{
                    Content: item.Label ?? id,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                    MinWidth: 0.0,
                    FlexShrink: 1.0,
                }
            )
            root.Add(button)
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
            let item = items[index]
            if item.Id == id {
                return !item.Disabled
            }
        }
        return false
    }

    private func isSelected(id string) bool {
        if let selectedIds = Props.SelectedIds {
            for index in 0 ... selectedIds.Count {
                if selectedIds[index] == id {
                    return true
                }
            }
            return false
        }
        if let selectedId = Props.SelectedId {
            return selectedId == id
        }
        return false
    }

    private func selectItem(id string) {
        if !isEnabled(id) {
            return
        }
        if !Props.Multiple {
            Props.OnSelect.Invoke(id)
            if !Props.OnSelectionChange.IsEmpty {
                Props.OnSelectionChange.Invoke([]string{id})
            }
            return
        }
        let result = List[string]()
        if let items = Props.Items {
            for index in 0 ... items.Count {
                let itemId = items[index].Id
                if itemId == id ? !isSelected(id) : isSelected(itemId) {
                    result.Add(itemId)
                }
            }
        }
        Props.OnSelectionChange.Invoke(result.ToArray())
    }

    private func move(id string, e KeyEvent) bool {
        if !isEnabled(id) {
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
        let orientation = Props.Orientation ?? AccessibilityOrientation.Horizontal
        let next = RovingFocus.Next[ToggleOption](
            items,
            current,
            e.Key,
            orientation,
            true,
            (item ToggleOption) -> item.Disabled,
            rightToLeft
        )
        if next < 0 {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        let nextId = items[next].Id
        if handles.TryGetValue(nextId, out var handle) {
            handle.Focus()
        }
        if !Props.Multiple {
            selectItem(nextId)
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
