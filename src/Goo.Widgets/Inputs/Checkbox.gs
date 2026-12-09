package Goo.Widgets

import Goo

/// A controlled checkbox with unchecked, checked, and indeterminate states.
public data struct Checkbox {
    private var key string?
    private var handle ElementHandle?
    private var value bool
    private var indeterminate bool
    private var onChange Callback[bool]
    private var label string?
    private var description string?
    private var card bool
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var indicatorStyle Style?

    /// Initializes an empty checkbox.
    public init() { }

    /// Initializes a checkbox with a checked state, optional change callback, and optional label.
    public init(value bool, onChange Callback[bool] = default(Callback[bool]), label string? = nil) {
        this.value = value
        this.onChange = onChange
        this.label = label
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the mounted element handle.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes whether the checkbox is checked.
    public prop Value bool {
        get -> value;
        init -> this.value = value
    }
    /// Gets or initializes whether the checkbox displays a mixed state.
    public prop Indeterminate bool {
        get -> indeterminate;
        init -> indeterminate = value
    }
    /// Gets or initializes the callback invoked with the next checked value on activation.
    public prop OnChange Callback[bool] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets or initializes the text label shown beside the indicator.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes supporting text shown below the label.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets or initializes whether a labeled checkbox renders as a bordered card.
    public prop Card bool {
        get -> card;
        init -> card = value
    }
    /// Gets or initializes the control density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether the checkbox rejects input.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the accessible name override.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied to the root button.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes the style override applied to the checkbox indicator box.
    public prop IndicatorStyle Style? {
        get -> indicatorStyle;
        init -> indicatorStyle = value
    }

    /// Builds a fresh Goo element tree for this checkbox.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let active = indeterminate || value
        let checkedState = indeterminate
        ? AccessibilityChecked.Mixed
        : (value ? AccessibilityChecked.True : AccessibilityChecked.False)
        let nextValue = indeterminate ? true : !value
        let hasLabel = label != nil
        let isCard = card && hasLabel

        let markBox = Container{
            DefaultStyle: tokens.CheckboxIndicatorDefault(active, disabled),
            BasedOn: indicatorStyle,
            HitTestSelf: false,
        }
        if active {
            markBox.Add(
                ControlGlyphs.Icon(
                    indeterminate ? ControlGlyphs.Minus : ControlGlyphs.Check,
                    tokens.Spacing * 3.5,
                    disabled ? tokens.DisabledText : tokens.OnAccent
                )
            )
        }

        let change = onChange
        var onClick Callback = Callback.Empty
        if !disabled && !change.IsEmpty {
            onClick = () -> change.Invoke(nextValue)
        }

        let root = Button{
            Key: key,
            Handle: handle,
            DefaultStyle: isCard ? tokens.ChoiceCardDefault(active) : tokens.ChoiceRowDefault(hasLabel, density),
            Class: isCard
            ? WidgetStyles.MergeClasses("card", active ? "selected" : nil, className)
            : WidgetStyles.MergeClass("ghost", className),
            BasedOn: isCard ? tokens.ChoiceCardLayout(density) : tokens.ChoiceRowLayout(hasLabel, density),
            Disabled: disabled,
            Cursor: disabled ? Cursor.Default : Cursor.Pointer,
            OnClick: onClick,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Checkbox,
                Name: accessibilityName ?? label ?? "",
                Description: description ?? "",
                Checked: checkedState,
            },
            markBox,
        }
        if let s = style {
            root.BasedOn = s
        }
        if let labelText = label {
            if let descText = description {
                root.Add(
                    Column{
                        Gap: tokens.Spacing * 0.5,
                        FlexShrink: 1.0,
                        MinWidth: 0.0,
                        Text{Content: labelText},
                        Text{Content: descText, DefaultStyle: tokens.MutedTextDefault, Class: "muted"},
                    }
                )
            } else {
                root.Add(Text{Content: labelText})
            }
        }
        return root
    }

    /// Converts a checkbox into a Goo element tree.
    public func operator implicit(widget Checkbox) Blob -> widget.Build()
}
