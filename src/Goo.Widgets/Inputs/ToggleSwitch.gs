package Goo.Widgets

import Goo

/// A controlled switch with a sliding thumb and optional label.
public data struct ToggleSwitch {
    private var key string?
    private var handle ElementHandle?
    private var value bool
    private var onChange Callback[bool]
    private var label string?
    private var description string?
    private var density Density
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var trackStyle Style?
    private var thumbStyle Style?

    /// Initializes an empty toggle switch.
    public init() { }

    /// Initializes a toggle switch with a state, optional change callback, and optional label.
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
    /// Gets or initializes whether the switch is on.
    public prop Value bool {
        get -> value;
        init -> this.value = value
    }
    /// Gets or initializes the callback invoked with the inverted value on activation.
    public prop OnChange Callback[bool] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets or initializes the text label shown beside the track.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets or initializes supporting text shown below the label.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets or initializes the control density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets or initializes whether the switch rejects input.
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
    /// Gets or initializes the style override applied to the switch track.
    public prop TrackStyle Style? {
        get -> trackStyle;
        init -> trackStyle = value
    }
    /// Gets or initializes the style override applied to the switch thumb.
    public prop ThumbStyle Style? {
        get -> thumbStyle;
        init -> thumbStyle = value
    }

    /// Builds a fresh Goo element tree for this toggle switch.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let hasLabel = label != nil
        let trackHandle ElementHandle? = !hasLabel ? ElementHandle() : nil

        let thumb = Container{
            DefaultStyle: tokens.SwitchThumbDefault(value, disabled),
            BasedOn: thumbStyle,
            HitTestSelf: false,
        }
        let track = Container{
            Handle: trackHandle,
            DefaultStyle: tokens.SwitchTrackDefault(value, disabled),
            JustifyContent: value ? JustifyContent.End : JustifyContent.Start,
            BasedOn: trackStyle,
            HitTestSelf: false,
            thumb,
        }

        let change = onChange
        let nextValue = !value
        var onClick Callback = Callback.Empty
        if !disabled && !change.IsEmpty {
            onClick = () -> change.Invoke(nextValue)
        }

        let root = Button{
            Key: key,
            Handle: handle,
            DefaultStyle: tokens.ChoiceRowDefault(hasLabel, density),
            Class: WidgetStyles.MergeClass("ghost", className),
            BasedOn: tokens.ChoiceRowLayout(hasLabel, density),
            Disabled: disabled,
            Cursor: disabled ? Cursor.Default : Cursor.Pointer,
            OnClick: onClick,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Switch,
                Name: accessibilityName ?? label ?? "",
                Description: description ?? "",
                Checked: value ? AccessibilityChecked.True : AccessibilityChecked.False,
            },
            track,
        }
        if !hasLabel {
            root.Width = Length.Auto
            root.FocusTarget = trackHandle
            root.FocusStyle = Style{OutlineWidth: 0.0}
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

    /// Converts a toggle switch into a Goo element tree.
    public func operator implicit(widget ToggleSwitch) Blob -> widget.Build()
}
