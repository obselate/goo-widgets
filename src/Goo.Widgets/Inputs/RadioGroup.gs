package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Identifies one radio option with optional descriptive text and leading content.
public data struct RadioOption {
    private var id string = ""
    private var label string?
    private var description string?
    private var leading Blob?
    private var disabled bool

    /// Creates an empty radio option.
    public init() { }

    /// Creates a radio option with a stable ID and optional label, description, and disabled state.
    public init(id string, label string? = nil, description string? = nil, disabled bool = false) {
        this.id = id
        this.label = label
        this.description = description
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
    /// Gets optional supporting text shown below the label.
    public prop Description string? {
        get -> description;
        init -> description = value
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

/// Displays a roving-focus group of mutually exclusive radio choices.
public data struct RadioGroup {
    private var key string?
    private var handle ElementHandle?
    private var items IReadOnlyList[RadioOption]?
    private var selectedId string?
    private var onSelect Callback[string]
    private var orientation AccessibilityOrientation?
    private var card bool
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var itemStyle Style?

    /// Creates an empty radio group.
    public init() { }

    /// Creates a radio group with choices, an optional selected ID, and a selection callback.
    public init(
        items IReadOnlyList[RadioOption],
        selectedId string? = nil,
        onSelect Callback[string] = default(Callback[string])
    ) {
        this.items = items
        this.selectedId = selectedId
        this.onSelect = onSelect
    }

    /// Gets the reconciliation key for the mounted radio group cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the ordered radio choices. IDs must be nonempty and unique.
    public prop Items IReadOnlyList[RadioOption]? {
        get -> items;
        init -> items = value
    }
    /// Gets the controlled selected option ID. Nil means no selection.
    public prop SelectedId string? {
        get -> selectedId;
        init -> selectedId = value
    }
    /// Gets the callback invoked with the chosen option ID.
    public prop OnSelect Callback[string] {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets the layout and arrow-key navigation direction. Nil uses Vertical.
    public prop Orientation AccessibilityOrientation? {
        get -> orientation;
        init -> orientation = value
    }
    /// Gets whether choices use bordered card presentation.
    public prop Card bool {
        get -> card;
        init -> card = value
    }
    /// Gets the spacing and target-size density for choices.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether all choices reject user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible group name. Nil uses "Choices".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override forwarded to each radio item.
    public prop ItemStyle Style? {
        get -> itemStyle;
        init -> itemStyle = value
    }

    /// Mounts a stateful radio group cell for these props.
    public func Build() Blob -> Cell.Mount[RadioGroup, RadioGroupCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget RadioGroup) Blob -> widget.Build()
}

internal class RadioGroupCell : Cell[RadioGroup] {
    private let handles Dictionary[string, ElementHandle] = Dictionary[string, ElementHandle](StringComparer.Ordinal)
    private var rightToLeft bool

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        let items = props.Items ?? []RadioOption{}
        let orientation = props.Orientation ?? AccessibilityOrientation.Vertical
        let ids = HashSet[string](StringComparer.Ordinal)
        var tabStop string?
        for index in 0 ... items.Count {
            let item = items[index]
            if String.IsNullOrEmpty(item.Id) || !ids.Add(item.Id) {
                throw ArgumentException("Radio IDs must be nonempty and unique")
            }
            if !props.Disabled && !item.Disabled && (tabStop == nil || item.Id == props.SelectedId) {
                tabStop = item.Id
            }
        }

        if handles.Count > 0 {
            var removed List[string]?
            for entry in handles {
                if !ids.Contains(entry.Key) {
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

        let root = Container{
            Handle: props.Handle,
            DefaultStyle: tokens.GroupDefault(orientation),
            Class: props.Class,
            BasedOn: props.Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: props.AccessibilityName ?? "Choices",
                Orientation: orientation,
            },
        }

        for index in 0 ... items.Count {
            let item = items[index]
            let id = item.Id
            if !handles.ContainsKey(id) {
                handles.Add(id, ElementHandle())
            }
            let button = (
                RadioButton{
                    Key: id,
                    Handle: handles[id],
                    Value: id == props.SelectedId,
                    Label: item.Label ?? id,
                    Description: item.Description,
                    Leading: item.Leading,
                    Card: props.Card,
                    Density: props.Density,
                    Disabled: props.Disabled || item.Disabled,
                    Style: props.ItemStyle,
                    OnChange: (selected bool) -> selectItem(id),
                }.Build() as Button
            )!!
            button.TabStop = id == tabStop
            button.OnKeyDown = (e KeyEvent) -> move(id, e)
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

    private func selectItem(id string) {
        if isEnabled(id) {
            Props.OnSelect.Invoke(id)
        }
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
        let orientation = Props.Orientation ?? AccessibilityOrientation.Vertical
        let next = RovingFocus.Next[RadioOption](
            items,
            current,
            e.Key,
            orientation,
            true,
            (item RadioOption) -> item.Disabled,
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
        selectItem(nextId)
        return true
    }
}
