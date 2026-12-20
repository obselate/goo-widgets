package Goo.Widgets

import Goo
import System

/// Displays a horizontal determinate progress bar with a themed track and tone-colored fill.
public data struct ProgressBar {
    private var key string?
    private var value float64
    private var tone Tone
    private var valueText string?
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var fillStyle Style?

    /// Creates a progress bar at zero progress.
    public init() { }

    /// Creates a progress bar with a normalized value and an optional semantic tone.
    public init(value float64, tone Tone = Tone.Neutral) {
        this.value = value
        this.tone = tone
    }

    /// Gets the reconciliation key for the track element.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the normalized progress value, clamped to 0 through 1 during build.
    public prop Value float64 {
        get -> value;
        init -> this.value = value
    }
    /// Gets the semantic tone used for the fill indicator.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets the accessible text representation of the current value.
    public prop ValueText string? {
        get -> valueText;
        init -> valueText = value
    }
    /// Gets the accessible name for the progress bar.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the track element.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the track element.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through Element.Style on the fill element.
    public prop FillStyle Style? {
        get -> fillStyle;
        init -> fillStyle = value
    }

    /// Builds a fresh Goo progress bar tree.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let clamped = if Double.IsNaN(Value) || Value < 0.0 {
            0.0
        } else if Value > 1.0 {
            1.0
        } else {
            Value
        }
        let valueRange = AccessibilityValue{Minimum: 0.0, Maximum: 1.0, Now: clamped, Text: ValueText ?? "",}
        return Container{
            Key: Key,
            DefaultStyle: tokens.ProgressTrackDefault,
            Class: Class,
            Style: Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.ProgressBar,
                Name: AccessibilityName ?? "",
                Range: valueRange,
            },
            Container{
                Width: Length.Percent(clamped * 100.0),
                DefaultStyle: tokens.ProgressFillDefault(Tone),
                Style: FillStyle,
            },
        }
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget ProgressBar) Blob -> widget.Build()
}
