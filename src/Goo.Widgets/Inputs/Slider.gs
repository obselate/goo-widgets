package Goo.Widgets

import Goo
import System
import System.Globalization

/// Displays an interactive horizontal or vertical range slider with pointer drag, keyboard, and accessibility support.
public data struct Slider {
    private var key string?
    private var handle ElementHandle?
    private var value float64
    private var minimum float64?
    private var maximum float64?
    private var step float64?
    private var orientation AccessibilityOrientation?
    private var label string?
    private var showValue bool
    private var showTicks bool
    private var formatValue Func[float64, string]?
    private var tone Tone
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var onChange Action[float64]?
    private var onCommit Action[float64]?
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var trackStyle Style?
    private var fillStyle Style?
    private var thumbStyle Style?

    /// Creates a horizontal slider at zero spanning 0.0 through 1.0.
    public init() { }

    /// Creates a slider with a value, optional change callback, minimum, and maximum.
    public init(
        value float64,
        onChange Action[float64]? = nil,
        minimum float64 = 0.0,
        maximum float64 = 1.0
    ) {
        this.value = value
        this.onChange = onChange
        this.minimum = minimum
        this.maximum = maximum
    }

    /// Gets the reconciliation key for the mounted slider cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the interactive slider control.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled slider value, quantized to Minimum through Maximum during build.
    public prop Value float64 {
        get -> value;
        init -> this.value = value
    }
    /// Gets the inclusive lower bound. Nil uses 0.0.
    public prop Minimum float64? {
        get -> minimum;
        init -> minimum = value
    }
    /// Gets the inclusive upper bound. Nil uses 1.0.
    public prop Maximum float64? {
        get -> maximum;
        init -> maximum = value
    }
    /// Gets the step increment. Nil uses one percent of the span.
    public prop Step float64? {
        get -> step;
        init -> step = value
    }
    /// Gets the slider orientation. Nil uses Horizontal.
    public prop Orientation AccessibilityOrientation? {
        get -> orientation;
        init -> orientation = value
    }
    /// Gets an optional visible label rendered above the slider track.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets whether the formatted current value is shown in the header row.
    public prop ShowValue bool {
        get -> showValue;
        init -> showValue = value
    }
    /// Gets whether discrete step tick marks are rendered along the slider track when Step divides the range into at most 40 intervals.
    public prop ShowTicks bool {
        get -> showTicks;
        init -> showTicks = value
    }
    /// Gets an optional formatter for the displayed and accessible value text.
    public prop FormatValue Func[float64, string]? {
        get -> formatValue;
        init -> formatValue = value
    }
    /// Gets the semantic accent tone for the fill and thumb.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets the target-size density for the slider control.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether edits are prevented while retaining focus.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and Tab focus is removed.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the callback invoked when the value changes during pointer, keyboard, or accessibility input.
    public prop OnChange Action[float64]? {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the callback invoked when pointer, keyboard, or accessibility input commits a value.
    public prop OnCommit Action[float64]? {
        get -> onCommit;
        init -> onCommit = value
    }
    /// Gets the accessible name. Nil uses Label, then "Slider".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the outermost slider element.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the outermost slider element.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through Element.Style on the unfilled track.
    public prop TrackStyle Style? {
        get -> trackStyle;
        init -> trackStyle = value
    }
    /// Gets an optional style override applied through Element.Style on the filled track segment.
    public prop FillStyle Style? {
        get -> fillStyle;
        init -> fillStyle = value
    }
    /// Gets an optional style override applied through Element.Style on the thumb.
    public prop ThumbStyle Style? {
        get -> thumbStyle;
        init -> thumbStyle = value
    }

    /// Mounts a stateful slider cell for these props.
    public func Build() Blob -> Cell.Mount[Slider, SliderCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Slider) Blob -> widget.Build()
}

internal class SliderCell : Cell[Slider] {
    private let internalHandle ElementHandle = ElementHandle()
    private var minVal float64
    private var maxVal float64 = 1.0
    private var stepVal float64 = 0.01
    private var currentValue float64
    private var horizontal bool = true
    private var rightToLeft bool

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        minVal = props.Minimum ?? 0.0
        maxVal = props.Maximum ?? 1.0
        if !Double.IsFinite(minVal) {
            throw ArgumentOutOfRangeException("Minimum")
        }
        if !Double.IsFinite(maxVal) || maxVal <= minVal || !Double.IsFinite(maxVal - minVal) {
            throw ArgumentOutOfRangeException("Maximum")
        }
        if !Double.IsFinite(props.Value) {
            throw ArgumentOutOfRangeException("Value")
        }
        stepVal = props.Step ?? (maxVal - minVal) / 100.0
        if !Double.IsFinite(stepVal) || stepVal <= 0.0 {
            throw ArgumentOutOfRangeException("Step")
        }

        currentValue = quantize(props.Value)
        horizontal = (props.Orientation ?? AccessibilityOrientation.Horizontal) != AccessibilityOrientation.Vertical
        let fraction = (currentValue - minVal) / (maxVal - minVal)
        let effectiveHandle = props.Handle ?? internalHandle
        let formattedValue = props.FormatValue?.Invoke(currentValue) ?? currentValue.ToString(
            "G",
            CultureInfo.InvariantCulture
        )
        let editable = !props.Disabled && !props.ReadOnly

        let trackThickness = Math.Max(4.0, tokens.Spacing * 1.5)
        let thumbDiameter = Math.Max(16.0, tokens.Spacing * 4.5)

        let track = Container{
            DefaultStyle: tokens.SliderTrackDefault(horizontal),
            Position: PositionType.Absolute,
            Start: horizontal ? Length.Px(0.0) : Length.Percent(50.0),
            Top: horizontal ? Length.Percent(50.0) : Length.Px(0.0),
            Width: horizontal ? Length.Percent(100.0) : Length.Px(trackThickness),
            Height: horizontal ? Length.Px(trackThickness) : Length.Percent(100.0),
            Margin: Edges{Top: horizontal ? -trackThickness * 0.5 : 0.0},
            MarginStart: horizontal ? 0.0 : -trackThickness * 0.5,
            HitTestSelf: false,
        }
        if let ts = props.TrackStyle {
            track.Style = ts
        }

        let fill = Container{
            DefaultStyle: tokens.SliderFillDefault(props.Tone, props.Disabled),
            Position: PositionType.Absolute,
            Start: horizontal ? Length.Px(0.0) : Length.Percent(50.0),
            Top: horizontal ? Length.Percent(50.0) : Length.Percent((1.0 - fraction) * 100.0),
            Width: horizontal ? Length.Percent(fraction * 100.0) : Length.Px(trackThickness),
            Height: horizontal ? Length.Px(trackThickness) : Length.Percent(fraction * 100.0),
            Margin: Edges{Top: horizontal ? -trackThickness * 0.5 : 0.0},
            MarginStart: horizontal ? 0.0 : -trackThickness * 0.5,
            HitTestSelf: false,
        }
        if let fs = props.FillStyle {
            fill.Style = fs
        }

        let thumb = Container{
            DefaultStyle: tokens.SliderThumbDefault(props.Tone, props.Disabled),
            Position: PositionType.Absolute,
            Start: horizontal ? Length.Percent(fraction * 100.0) : Length.Percent(50.0),
            Top: horizontal ? Length.Percent(50.0) : Length.Percent((1.0 - fraction) * 100.0),
            Margin: Edges{Top: -thumbDiameter * 0.5},
            MarginStart: -thumbDiameter * 0.5,
            HitTestSelf: false,
        }
        if let ths = props.ThumbStyle {
            thumb.Style = ths
        }

        let actions = editable
        ? []AccessibilityAction{
            AccessibilityAction.SetValue,
            AccessibilityAction.Increment,
            AccessibilityAction.Decrement,
        }
        : []AccessibilityAction{}
        let onAction((AccessibilityActionRequest) -> bool)? = if editable {
            (req AccessibilityActionRequest) -> accessibleAction(req)
        } else {
            nil
        }

        let control = Container{
            Position: PositionType.Relative,
            DefaultStyle: tokens.SliderRootDefault(horizontal, props.Density),
            Handle: effectiveHandle,
            Cursor: !editable ? Cursor.Default : (horizontal ? Cursor.ResizeHorizontal : Cursor.ResizeVertical),
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            HitTestSelf: !props.Disabled,
            OnPointerDrag: (e PointerDragEvent) -> drag(e),
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Slider,
                Name: props.AccessibilityName ?? props.Label ?? "Slider",
                Orientation: horizontal ? AccessibilityOrientation.Horizontal : AccessibilityOrientation.Vertical,
                ReadOnly: !editable,
                Range: AccessibilityValue{Minimum: minVal, Maximum: maxVal, Now: currentValue, Text: formattedValue,},
                Actions: actions,
                OnAction: onAction,
            },
            track,
            fill,
        }
        if props.ShowTicks {
            let span = maxVal - minVal
            let steps = int32(Math.Round(span / stepVal))
            if steps >= 1 && steps <= 40 && Math.Abs(minVal + float64(steps) * stepVal - maxVal) <= stepVal * 0.001 {
                for i in 0 ... steps + 1 {
                    let tickFrac = float64(i) / float64(steps)
                    let activeTick = tickFrac <= fraction + 0.0001
                    control.Add(
                        Container{
                            Position: PositionType.Absolute,
                            Start: horizontal ? Length.Percent(tickFrac * 100.0) : Length.Percent(50.0),
                            Top: horizontal ? Length.Percent(50.0) : Length.Percent((1.0 - tickFrac) * 100.0),
                            Width: 4.0,
                            Height: 4.0,
                            Margin: Edges{Top: -2.0},
                            MarginStart: -2.0,
                            BorderRadius: 2.0,
                            BackgroundColor: activeTick ? tokens.OnAccent : tokens.MutedText,
                            Opacity: activeTick ? 0.85 : 0.55,
                            HitTestSelf: false,
                            Accessibility: Accessibility{Hidden: true},
                        }
                    )
                }
            }
        }
        control.Add(thumb)

        let hasHeader = props.Label != nil || props.ShowValue
        if !hasHeader {
            control.Class = props.Class
            if let s = props.Style {
                control.Style = s
            }
            return control
        }

        let header = Row{
            Key: "slider-header",
            Width: horizontal ? Length.Percent(100.0) : Length.Auto,
            AlignItems: AlignItems.Center,
            Gap: tokens.ControlGap,
        }
        if let label = props.Label {
            let labelText = Text{
                Key: "slider-label",
                Content: label,
                DefaultStyle: tokens.FieldLabelDefault,
                FlexGrow: horizontal ? 1.0 : 0.0,
            }
            if props.Disabled {
                labelText.Color = tokens.DisabledText
            }
            header.Add(labelText)
        }
        if props.ShowValue {
            let valueText = Text{
                Key: "slider-value",
                Content: formattedValue,
                DefaultStyle: tokens.MutedTextDefault,
                Class: "muted",
            }
            if props.Disabled {
                valueText.Color = tokens.DisabledText
            }
            header.Add(valueText)
        }

        control.Key = "slider-control"
        let root = Column{
            DefaultStyle: Style{
                Width: horizontal ? Length.Percent(100.0) : Length.Auto,
                AlignItems: horizontal ? AlignItems.Stretch : AlignItems.Center,
                Gap: tokens.Spacing * 1.5,
            },
            Class: props.Class,
            Style: props.Style,
            header,
            control,
        }
        return root
    }

    private func activeHandle() ElementHandle -> Props.Handle ?? internalHandle

    private func quantize(v float64) float64 {
        let clamped = Math.Clamp(v, minVal, maxVal)
        if clamped == minVal || clamped == maxVal {
            return clamped
        }
        return Math.Clamp(minVal + Math.Round((clamped - minVal) / stepVal) * stepVal, minVal, maxVal)
    }

    private func preview(next float64) {
        let quantized = quantize(next)
        if quantized == currentValue {
            return
        }
        currentValue = quantized
        Dispatch(Props.OnChange, quantized)
    }

    private func valueFromPointer(e PointerDragEvent) float64 {
        let box = activeHandle().BorderBox
        if horizontal {
            if box.Width <= 0.0 {
                return currentValue
            }
            let fraction = Math.Clamp((e.WindowPosition.X - box.X) / box.Width, 0.0, 1.0)
            let logical = rightToLeft ? 1.0 - fraction : fraction
            return minVal + logical * (maxVal - minVal)
        }
        if box.Height <= 0.0 {
            return currentValue
        }
        let verticalFraction = 1.0 - Math.Clamp((e.WindowPosition.Y - box.Y) / box.Height, 0.0, 1.0)
        return minVal + verticalFraction * (maxVal - minVal)
    }

    private func drag(e PointerDragEvent) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        e.PreventDefault()
        if e.Phase == GesturePhase.Started || e.Phase == GesturePhase.Changed {
            preview(valueFromPointer(e))
        } else if e.Phase == GesturePhase.Completed {
            Dispatch(Props.OnCommit, currentValue)
        }
    }

    private func handleKeyDown(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        var next = currentValue
        if e.Key == Key.Home {
            next = minVal
        } else if e.Key == Key.End {
            next = maxVal
        } else if e.Key == Key.Up || e.Key == (rightToLeft ? Key.Left : Key.Right) {
            next += stepVal
        } else if e.Key == Key.Down || e.Key == (rightToLeft ? Key.Right : Key.Left) {
            next -= stepVal
        } else {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        preview(next)
        Dispatch(Props.OnCommit, currentValue)
        return true
    }

    private func accessibleAction(req AccessibilityActionRequest) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        var next = currentValue
        if req.Action == AccessibilityAction.SetValue {
            var parsed = 0.0
            let ok = Double.TryParse(req.Value, NumberStyles.Float, CultureInfo.InvariantCulture, out parsed)
            || Double.TryParse(req.Value, NumberStyles.Float, CultureInfo.CurrentCulture, out parsed)
            if !ok || !Double.IsFinite(parsed) {
                return false
            }
            next = parsed
        } else if req.Action == AccessibilityAction.Increment {
            next += stepVal
        } else if req.Action == AccessibilityAction.Decrement {
            next -= stepVal
        } else {
            return false
        }
        preview(next)
        Dispatch(Props.OnCommit, currentValue)
        Rebuild()
        return true
    }
}
