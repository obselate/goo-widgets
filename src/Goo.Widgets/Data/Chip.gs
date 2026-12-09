package Goo.Widgets

import Goo
import System

/// Displays a selectable or removable tag or filter chip with optional leading content.
public data struct Chip {
    private var key string?
    private var handle ElementHandle?
    private var label string?
    private var leading Blob?
    private var tone Tone
    private var selected bool
    private var disabled bool
    private var onClick Callback
    private var onRemove Callback
    private var removeLabel string?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty chip.
    public init() { }

    /// Initializes a chip with a label and an optional click callback.
    public init(label string, onClick Callback = default(Callback)) {
        this.label = label
        this.onClick = onClick
    }

    /// Gets or initializes the stable key within the sibling list.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle attached to the primary chip element.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the text label displayed by the chip.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes optional leading content placed before the label.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes the semantic color tone resolved through the active theme.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets or initializes whether the chip is selected.
    public prop Selected bool {
        get -> selected;
        init -> selected = value
    }
    /// Gets or initializes whether the chip rejects input and uses disabled styling.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the callback invoked when the chip is activated.
    public prop OnClick Callback {
        get -> onClick;
        init -> onClick = value
    }
    /// Gets or initializes the callback invoked when the remove button is activated.
    public prop OnRemove Callback {
        get -> onRemove;
        init -> onRemove = value
    }
    /// Gets or initializes the accessible label for the remove button.
    public prop RemoveLabel string? {
        get -> removeLabel;
        init -> removeLabel = value
    }
    /// Gets or initializes the accessible name override for the chip.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes extra space-separated theme class tokens applied to the chip root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes an optional style override applied through BasedOn.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this chip.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let label = Label ?? ""
        let a11yName = AccessibilityName ?? label
        let mergedClass = WidgetStyles.MergeClasses(Selected ? "selected" : tokens.SoftToneClass(Tone), nil, Class)
        let labelText = Text{
            Content: label,
            TextWrap: TextWrap.NoWrap,
            TextTrimming: TextTrimming.Ellipsis,
            MinWidth: 0.0,
            FlexShrink: 1.0,
        }
        let interactive = !OnClick.IsEmpty || Selected
        if OnRemove.IsEmpty {
            if interactive {
                let button = Button{
                    Key: Key,
                    Handle: Handle,
                    DefaultStyle: tokens.ChipDefault(Tone, Selected),
                    Class: mergedClass,
                    BasedOn: Style,
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    Disabled: Disabled,
                    Cursor: Disabled ? Cursor.Default : Cursor.Pointer,
                    OnClick: Disabled ? Callback.Empty : OnClick,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.Checkbox,
                        Name: a11yName,
                        Checked: Selected ? AccessibilityChecked.True : AccessibilityChecked.False,
                    },
                }
                if let leading = Leading {
                    button.Children.Add(leading)
                }
                button.Children.Add(labelText)
                return button
            }
            let row = Row{
                Key: Key,
                Handle: Handle,
                DefaultStyle: tokens.ChipDefault(Tone, false),
                Class: mergedClass,
                BasedOn: Style,
                AlignItems: AlignItems.Center,
                FlexShrink: 1.0,
                MinWidth: 0.0,
                Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: a11yName,},
            }
            if let leading = Leading {
                row.Children.Add(leading)
            }
            row.Children.Add(labelText)
            return row
        }

        let main Blob = if interactive {
            let button = Button{
                Handle: Handle,
                FlexDirection: FlexDirection.Row,
                AlignItems: AlignItems.Center,
                Gap: tokens.ControlGap,
                FlexShrink: 1.0,
                MinWidth: 0.0,
                BackgroundColor: Color.Transparent,
                BorderWidth: 0.0,
                Padding: 0.0,
                Disabled: Disabled,
                Cursor: Disabled ? Cursor.Default : Cursor.Pointer,
                OnClick: Disabled ? Callback.Empty : OnClick,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Checkbox,
                    Name: a11yName,
                    Checked: Selected ? AccessibilityChecked.True : AccessibilityChecked.False,
                },
            }
            if let leading = Leading {
                button.Children.Add(leading)
            }
            button.Children.Add(labelText)
            button
        } else {
            let content = Row{
                Handle: Handle,
                AlignItems: AlignItems.Center,
                Gap: tokens.ControlGap,
                FlexShrink: 1.0,
                MinWidth: 0.0,
                BackgroundColor: Color.Transparent,
                BorderWidth: 0.0,
                Padding: 0.0,
                Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: a11yName,},
            }
            if let leading = Leading {
                content.Children.Add(leading)
            }
            content.Children.Add(labelText)
            content
        }

        let removeButton = Button{
            Key: "remove",
            DefaultStyle: tokens.ChipRemoveDefault,
            Class: "ghost",
            Width: 20.0,
            Height: 20.0,
            BorderRadius: 10.0,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Disabled: Disabled,
            Cursor: Disabled ? Cursor.Default : Cursor.Pointer,
            OnClick: Disabled ? Callback.Empty : OnRemove,
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: RemoveLabel ?? "Remove ${label}",},
            ControlGlyphs.Icon(ControlGlyphs.Close, 14.0),
        }

        return Row{
            Key: Key,
            DefaultStyle: tokens.ChipDefault(Tone, Selected),
            Class: mergedClass,
            BasedOn: Style,
            AlignItems: AlignItems.Center,
            FlexShrink: 1.0,
            MinWidth: 0.0,
            Disabled: Disabled,
            main,
            removeButton,
        }
    }

    /// Converts a Chip directly into a Goo Blob tree.
    public func operator implicit(widget Chip) Blob -> widget.Build()
}
