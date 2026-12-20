package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Selects the visual emphasis and surface treatment of a button.
public enum ButtonVariant {
    /// Uses the default raised button surface.
    Default;
    /// Uses the high-emphasis accent surface for primary actions.
    Primary;
    /// Uses a transparent surface with a visible border.
    Outline;
    /// Uses a transparent borderless surface until hovered or active.
    Ghost;
    /// Uses a quiet recessed surface without a border.
    Subtle;
    /// Uses inline link styling without a button frame.
    Link;
    /// Uses the high-emphasis destructive surface for irreversible actions.
    Danger
}

/// A themed semantic button with variants, density sizing, slots, shortcut hints, and loading state.
public data struct ActionButton {
    private var key string?
    private var handle ElementHandle?
    private var content string?
    private var variant ButtonVariant
    private var density Density
    private var leading Blob?
    private var trailing Blob?
    private var shortcut string?
    private var loading bool
    private var pressed bool?
    private var disabled bool
    private var onClick Action?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty action button.
    public init() { }

    /// Initializes an action button with label text, an optional click callback, and a visual variant.
    public init(content string, onClick Action? = nil, variant ButtonVariant = ButtonVariant.Default) {
        this.content = content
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
    /// Gets or initializes a display-only keyboard shortcut hint shown after trailing content.
    public prop Shortcut string? {
        get -> shortcut;
        init -> shortcut = value
    }
    /// Gets or initializes whether the button shows a centered loading spinner and rejects activation.
    public prop Loading bool {
        get -> loading;
        init -> loading = value
    }
    /// Gets or initializes the controlled toggle pressed state. Nil keeps standard button semantics.
    public prop Pressed bool? {
        get -> pressed;
        init -> pressed = value
    }
    /// Gets or initializes whether the button rejects input and renders disabled styling.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the callback invoked when the button is activated.
    public prop OnClick Action? {
        get -> onClick;
        init -> onClick = value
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

    /// Builds a fresh Goo element tree for this action button.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let effectiveDisabled = disabled || loading
        let isSolid = variant == ButtonVariant.Primary || variant == ButtonVariant.Danger
        let pressedClass string? = pressed == true && !isSolid ? "selected" : nil
        let mergedClass = WidgetStyles.MergeClasses(VariantClass(variant), pressedClass, className)
        let baseDefault = tokens.ActionButtonDefault(int32(variant), pressed == true)
        let root = Button{
            Key: key,
            Handle: handle,
            DefaultStyle: density != Density.Standard && style != nil
            ? Style{
                BasedOn: baseDefault,
                Height: tokens.ControlHeightFor(density),
                Padding: Edges(0.0, tokens.ControlPaddingFor(density)),
            }
            : baseDefault,
            Class: mergedClass,
            Style: style ?? (density != Density.Standard ? tokens.ButtonDensityLayout(density) : nil),
            Disabled: effectiveDisabled,
            OnClick: effectiveDisabled ? nil : onClick,
            Cursor: effectiveDisabled ? Cursor.Default : Cursor.Pointer,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Button,
                Name: accessibilityName ?? content ?? "",
                Busy: loading,
                Checked: pressed == nil
                ? AccessibilityChecked.Unspecified
                : (pressed == true ? AccessibilityChecked.True : AccessibilityChecked.False),
            },
        }
        if loading {
            root.Position = PositionType.Relative
            let hiddenContent = Row{
                Gap: tokens.ControlGap,
                AlignItems: AlignItems.Center,
                FlexShrink: 1.0,
                MinWidth: 0.0,
                Opacity: 0.0,
            }
            addContent(hiddenContent.Children, tokens)
            root.Children.Add(hiddenContent)
            root.Children.Add(
                Container{
                    Position: PositionType.Absolute,
                    Left: 0.0,
                    Right: 0.0,
                    Top: 0.0,
                    Bottom: 0.0,
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    HitTestSelf: false,
                    Spinner{Key: "loading", Size: 16.0}.Build(),
                }
            )
        } else {
            addContent(root.Children, tokens)
        }
        return root
    }

    /// Converts an action button into a Goo element tree.
    public func operator implicit(widget ActionButton) Blob -> widget.Build()

    private func addContent(target IList[Blob], tokens WidgetTokens) {
        if let lead = leading {
            target.Add(lead)
        }
        if let text = content && !String.IsNullOrEmpty(text) {
            target.Add(
                Text{
                    Content: text,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                    MinWidth: 0.0,
                    FlexShrink: 1.0,
                }
            )
        }
        if let trail = trailing {
            target.Add(trail)
        }
        if let hint = shortcut && !String.IsNullOrEmpty(hint) {
            target.Add(Text{Content: hint, DefaultStyle: tokens.KbdPlainDefault})
        }
    }

    shared {
        internal func VariantClass(variant ButtonVariant) string? -> switch variant {
            case ButtonVariant.Primary: "primary"
            case ButtonVariant.Outline: "outline"
            case ButtonVariant.Ghost: "ghost"
            case ButtonVariant.Subtle: "subtle"
            case ButtonVariant.Link: "link"
            case ButtonVariant.Danger: "danger"
            default: nil
        }
    }
}
