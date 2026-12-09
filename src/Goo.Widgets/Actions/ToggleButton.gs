package Goo.Widgets

import Goo

/// A controlled two-state toggle button that reports toggled values and pressed accessibility semantics.
public data struct ToggleButton {
    private var key string?
    private var handle ElementHandle?
    private var value bool
    private var onChange Callback[bool]
    private var content string?
    private var variant ButtonVariant
    private var density Density
    private var leading Blob?
    private var trailing Blob?
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty toggle button.
    public init() { }

    /// Initializes a toggle button with a controlled value, optional change callback, label, and variant.
    public init(
        value bool,
        onChange Callback[bool] = default(Callback[bool]),
        content string? = nil,
        variant ButtonVariant = ButtonVariant.Default
    ) {
        this.value = value
        this.onChange = onChange
        this.content = content
        this.variant = variant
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
    /// Gets or initializes the controlled pressed value.
    public prop Value bool {
        get -> value;
        init -> this.value = value
    }
    /// Gets or initializes the callback invoked with the toggled value when activated.
    public prop OnChange Callback[bool] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets or initializes the visible button label text.
    public prop Content string? {
        get -> content;
        init -> content = value
    }
    /// Gets or initializes the visual button variant.
    public prop Variant ButtonVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets or initializes the control density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes optional content placed before the label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes optional content placed after the label.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes whether the button rejects input and renders disabled styling.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the accessible name override. Nil falls back to Content.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override layered over the default style and theme classes.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this toggle button.
    public func Build() Blob {
        let current = value
        let change = onChange
        var click = Callback.Empty
        if !disabled && !change.IsEmpty {
            click = () -> change.Invoke(!current)
        }
        return ActionButton{
            Key: key,
            Handle: handle,
            Content: content,
            Variant: variant,
            Density: density,
            Leading: leading,
            Trailing: trailing,
            Pressed: current,
            Disabled: disabled,
            OnClick: click,
            AccessibilityName: accessibilityName,
            Class: className,
            Style: style,
        }.Build()
    }

    /// Converts a toggle button into a Goo element tree.
    public func operator implicit(widget ToggleButton) Blob -> widget.Build()
}
