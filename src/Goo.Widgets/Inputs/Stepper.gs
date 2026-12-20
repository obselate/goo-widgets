package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays a horizontal multi-step progress indicator or interactive step selector.
public data struct Stepper {
    private var key string?
    private var handle ElementHandle?
    private var steps IReadOnlyList[string]?
    private var value int32
    private var onChange Action[int32]?
    private var tone Tone
    private var density Density
    private var disabled bool
    private var valueText string?
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var stepStyle Style?

    /// Creates an empty stepper.
    public init() { }

    /// Creates a stepper with step labels, an optional active step index, and an optional selection callback.
    public init(steps IReadOnlyList[string], value int32 = 0, onChange Action[int32]? = nil) {
        this.steps = steps
        this.value = value
        this.onChange = onChange
    }

    /// Gets the reconciliation key for the root row.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root row.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the ordered step labels. Nil or empty renders an empty group.
    public prop Steps IReadOnlyList[string]? {
        get -> steps;
        init -> steps = value
    }
    /// Gets the zero-based active step index, clamped to the available steps during build.
    public prop Value int32 {
        get -> value;
        init -> this.value = value
    }
    /// Gets the callback invoked with the clicked step index. Non-empty enables interactive step buttons.
    public prop OnChange Action[int32]? {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the semantic color tone for active and completed steps.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets the target-size density for step pills.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether interactive step buttons reject user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets custom accessible value text for non-interactive progress presentation. Nil uses the active step label.
    public prop ValueText string? {
        get -> valueText;
        init -> valueText = value
    }
    /// Gets the accessible name for the root stepper element.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the root row.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the root row.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through Element.Style on each step pill.
    public prop StepStyle Style? {
        get -> stepStyle;
        init -> stepStyle = value
    }

    /// Builds a fresh Goo stepper tree.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let count = steps?.Count ?? 0
        var current = value
        if count > 0 {
            current = Math.Clamp(current, 0, count - 1)
        }
        let interactive = onChange != nil
        let semantics = if !interactive && count > 0 {
            Accessibility{
                Role: AccessibilityRole.ProgressBar,
                Name: accessibilityName ?? "",
                Range: AccessibilityValue{
                    Minimum: 0.0,
                    Maximum: float64(count - 1),
                    Now: float64(current),
                    Text: valueText ?? steps!![current],
                },
            }
        } else {
            Accessibility{Role: AccessibilityRole.Group, Name: accessibilityName ?? "",}
        }

        let root = Row{
            Key: key,
            Handle: handle,
            DefaultStyle: tokens.StepperRootDefault,
            Class: className,
            Style: style,
            Accessibility: semantics,
        }

        let pillHeight = tokens.ControlHeightFor(density)
        let callback = onChange
        for index in 0 ... count {
            let stepIndex = index
            let label = steps!![index]
            let state = index == current ? 1 : (index < current ? 2 : 0)
            if interactive {
                let onStep Action? = if let cb = callback && !disabled {
                    () -> cb(stepIndex)
                } else {
                    nil
                }
                root.Add(
                    Button{
                        Key: "${stepIndex}",
                        DefaultStyle: tokens.StepperPillDefault(tone, state),
                        Height: pillHeight,
                        FlexGrow: 1.0,
                        FlexBasis: 0.0,
                        MinWidth: 0.0,
                        Style: stepStyle,
                        Disabled: disabled,
                        Cursor: disabled ? Cursor.Default : Cursor.Pointer,
                        OnClick: onStep,
                        Accessibility: Accessibility{
                            Role: AccessibilityRole.Button,
                            Name: label,
                            Selected: stepIndex == current,
                        },
                        Text{Content: label},
                    }
                )
            } else {
                root.Add(
                    Container{
                        Key: "${stepIndex}",
                        DefaultStyle: tokens.StepperPillDefault(tone, state),
                        Height: pillHeight,
                        FlexGrow: 1.0,
                        FlexBasis: 0.0,
                        MinWidth: 0.0,
                        Style: stepStyle,
                        Text{Content: label, Accessibility: Accessibility{Hidden: true},},
                    }
                )
            }
        }

        return root
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Stepper) Blob -> widget.Build()
}
