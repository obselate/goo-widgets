package Goo.Widgets

import Goo

/// A square icon-only button with themed variants, density sizing, active state, and loading state.
public data struct IconButton {
    private var key string?
    private var handle ElementHandle?
    private var icon Blob?
    private var variant ButtonVariant?
    private var density Density
    private var active bool
    private var loading bool
    private var disabled bool
    private var onClick Callback
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty icon button.
    public init() { }

    /// Initializes an icon button with an icon, accessible name, optional click callback, and variant.
    public init(
        icon Blob,
        accessibilityName string,
        onClick Callback = default(Callback),
        variant ButtonVariant = ButtonVariant.Ghost
    ) {
        this.icon = icon
        this.accessibilityName = accessibilityName
        this.onClick = onClick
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
    /// Gets or initializes the icon element displayed inside the button.
    public prop Icon Blob? {
        get -> icon;
        init -> icon = value
    }
    /// Gets or initializes the visual button variant. Nil resolves to Ghost.
    public prop Variant ButtonVariant? {
        get -> variant;
        init -> variant = value
    }
    /// Gets or initializes the control density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether the button renders in its active selected state.
    public prop Active bool {
        get -> active;
        init -> active = value
    }
    /// Gets or initializes whether the button shows a loading spinner and rejects activation.
    public prop Loading bool {
        get -> loading;
        init -> loading = value
    }
    /// Gets or initializes whether the button rejects input and renders disabled styling.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the callback invoked when the button is activated.
    public prop OnClick Callback {
        get -> onClick;
        init -> onClick = value
    }
    /// Gets or initializes the accessible name. Nil defaults to "Icon action".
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

    /// Builds a fresh Goo element tree for this icon button.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let effectiveDisabled = disabled || loading
        let resolvedVariant = variant ?? ButtonVariant.Ghost
        let isSolid = resolvedVariant == ButtonVariant.Primary || resolvedVariant == ButtonVariant.Danger
        let clearShadow =
        resolvedVariant == ButtonVariant.Ghost
        || resolvedVariant == ButtonVariant.Subtle
        || resolvedVariant == ButtonVariant.Link
        let activeClass string? = active && !isSolid ? "selected" : nil
        let mergedClass = WidgetStyles.MergeClasses(ActionButton.VariantClass(resolvedVariant), activeClass, className)
        let root = Button{
            Key: key,
            Handle: handle,
            DefaultStyle: tokens.IconButtonDefault(int32(resolvedVariant), active),
            Class: mergedClass,
            BasedOn: tokens.IconButtonLayout(density, clearShadow),
            Disabled: effectiveDisabled,
            OnClick: effectiveDisabled ? Callback.Empty : onClick,
            Cursor: effectiveDisabled ? Cursor.Default : Cursor.Pointer,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Button,
                Name: accessibilityName ?? "Icon action",
                Selected: active,
                Busy: loading,
            },
        }
        if let s = style {
            root.BasedOn = s
        }
        if loading {
            root.Children.Add(Spinner{Key: "loading", Size: 16.0}.Build())
        } else if let glyph = icon {
            root.Children.Add(glyph)
        }
        return root
    }

    /// Converts an icon button into a Goo element tree.
    public func operator implicit(widget IconButton) Blob -> widget.Build()
}
