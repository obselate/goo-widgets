package Goo.Widgets

import Goo
import System
import System.Globalization

/// Displays an interactive star rating control with whole- or half-step selection and hover preview.
public data struct RatingControl {
    private var key string?
    private var handle ElementHandle?
    private var value float64
    private var onChange Callback[float64]
    private var maximum int32?
    private var step float64?
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var formatValue Func[float64, string]?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates a rating control at zero with five stars.
    public init() { }

    /// Creates a rating control with a value, an optional change callback, and a maximum star count.
    public init(value float64, onChange Callback[float64] = default(Callback[float64]), maximum int32 = 5) {
        this.value = value
        this.onChange = onChange
        this.maximum = maximum
    }

    /// Gets the reconciliation key for the mounted rating control cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root slider container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the finite controlled rating value, clamped to zero through Maximum during build.
    public prop Value float64 {
        get -> value;
        init -> this.value = value
    }
    /// Gets the callback invoked with the requested rating after pointer, keyboard, or accessibility input.
    public prop OnChange Callback[float64] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the positive star count. Nil uses 5.
    public prop Maximum int32? {
        get -> maximum;
        init -> maximum = value
    }
    /// Gets the rating increment, either 1.0 or 0.5. Nil uses 1.0.
    public prop Step float64? {
        get -> step;
        init -> step = value
    }
    /// Gets the target-size density for the star row.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether edits and hover preview are prevented while retaining keyboard focus.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and Tab focus is removed.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets an optional formatter for the accessible rating value text.
    public prop FormatValue Func[float64, string]? {
        get -> formatValue;
        init -> formatValue = value
    }
    /// Gets the accessible name. Nil uses "Rating".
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

    /// Mounts a stateful rating control cell for these props.
    public func Build() Blob -> Cell.Mount[RatingControl, RatingControlCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget RatingControl) Blob -> widget.Build()
}

internal class RatingControlCell : Cell[RatingControl] {
    private let internalHandle ElementHandle = ElementHandle()
    private var maximum int32 = 5
    private var step float64 = 1.0
    private var currentValue float64
    private var preview float64?
    private var rightToLeft bool
    private var pointer int64 = -1L

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        maximum = props.Maximum ?? 5
        step = props.Step ?? 1.0
        if maximum < 1 || !Double.IsFinite(props.Value) || (step != 1.0 && step != 0.5) {
            throw ArgumentOutOfRangeException("RatingControl value, maximum or step")
        }
        currentValue = Math.Clamp(props.Value, 0.0, float64(maximum))
        rightToLeft = tokens.RightToLeft
        if props.Disabled || props.ReadOnly {
            preview = nil
        }

        let height = tokens.ControlHeightFor(props.Density)
        let rootHandle = props.Handle ?? internalHandle
        let formatted = currentValue.ToString("G", CultureInfo.InvariantCulture)
        let valueText = props.FormatValue?.Invoke(currentValue) ?? "${formatted} of ${maximum}"
        let editable = !props.Disabled && !props.ReadOnly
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

        let root = Container{
            Handle: rootHandle,
            DefaultStyle: tokens.RatingRootDefault(props.Density),
            Width: float64(maximum) * height,
            Class: props.Class,
            BasedOn: props.Style,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            Cursor: editable ? Cursor.Pointer : Cursor.Default,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Slider,
                Name: props.AccessibilityName ?? "Rating",
                ReadOnly: props.ReadOnly,
                Orientation: AccessibilityOrientation.Horizontal,
                Range: AccessibilityValue{Minimum: 0.0, Maximum: float64(maximum), Now: currentValue, Text: valueText,},
                Actions: actions,
                OnAction: onAction,
            },
            OnKeyDown: (e KeyEvent) -> keyDown(e),
            OnPointerDown: (e PointerEvent) -> pointerDown(e),
            OnPointerMove: (e PointerEvent) -> pointerMove(e),
            OnPointerUp: (e PointerEvent) -> pointerUp(e),
            OnPointerCancel: (e PointerEvent) -> pointerCancel(e),
            OnPointerLeave: (e PointerEvent) -> setPreview(nil),
        }

        let displayed = preview ?? currentValue
        let size = height * 0.75
        let emptyColor = props.Disabled ? tokens.Border : tokens.MutedText
        let filledColor = props.Disabled ? tokens.DisabledText : tokens.Accent
        for index in 0 ... maximum {
            let fraction = Math.Clamp(displayed - float64(index), 0.0, 1.0)
            let glyph = Container{
                Position: PositionType.Relative,
                Width: size,
                Height: size,
                HitTestSelf: false,
                star(emptyColor, size),
            }
            if fraction > 0.0 {
                glyph.Add(
                    Container{
                        Position: PositionType.Absolute,
                        Start: 0.0,
                        Top: 0.0,
                        Bottom: 0.0,
                        Width: Length.Percent(fraction * 100.0),
                        Overflow: Overflow.Hidden,
                        HitTestSelf: false,
                        Container{
                            Width: size,
                            Height: size,
                            FlexShrink: 0.0,
                            AlignItems: AlignItems.Center,
                            JustifyContent: JustifyContent.Center,
                            HitTestSelf: false,
                            star(filledColor, size),
                        },
                    }
                )
            }
            root.Add(
                Container{
                    FlexGrow: 1.0,
                    FlexBasis: 0.0,
                    MinWidth: 0.0,
                    Height: Length.Percent(100.0),
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    HitTestSelf: false,
                    Accessibility: Accessibility{Hidden: true},
                    glyph,
                }
            )
        }

        return root
    }

    private func activeHandle() ElementHandle -> Props.Handle ?? internalHandle

    private func star(color Color, size float64) Shape -> Shape{
        Path: ControlGlyphs.Star,
        Width: size,
        Height: size,
        Fit: ContentFit.Contain,
        Fill: Paint(color),
        Accessibility: Accessibility{Hidden: true},
    }

    private func change(next float64) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        let selected = Math.Clamp(next, 0.0, float64(maximum))
        if selected != currentValue {
            Props.OnChange.Invoke(selected)
        }
    }

    private func setPreview(next float64?) {
        if preview != next {
            preview = next
            Rebuild()
        }
    }

    private func pointerValue(e PointerEvent) float64 {
        let box = activeHandle().BorderBox
        if box.Width <= 0.0 {
            return currentValue
        }
        let fraction = Math.Clamp((e.WindowPosition.X - box.X) / box.Width, 0.0, 1.0)
        let logical = rightToLeft ? 1.0 - fraction : fraction
        return Math.Clamp(Math.Ceiling(logical * float64(maximum) / step) * step, 0.0, float64(maximum))
    }

    private func pointerMove(e PointerEvent) {
        if !Props.Disabled && !Props.ReadOnly {
            setPreview(pointerValue(e))
        }
    }

    private func pointerDown(e PointerEvent) {
        if Props.Disabled || Props.ReadOnly || e.Button != PointerButton.Primary || pointer != -1L {
            SkipRebuild()
            return
        }
        pointer = e.PointerId
        e.Capture()
        setPreview(pointerValue(e))
    }

    private func pointerUp(e PointerEvent) {
        if e.PointerId != pointer || e.Button != PointerButton.Primary {
            SkipRebuild()
            return
        }
        pointer = -1L
        e.ReleaseCapture()
        setPreview(nil)
        change(pointerValue(e))
    }

    private func pointerCancel(e PointerEvent) {
        if e.PointerId == pointer {
            pointer = -1L
            e.ReleaseCapture()
        }
        setPreview(nil)
    }

    private func keyDown(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        var next = currentValue
        if e.Key == Key.Home {
            next = 0.0
        } else if e.Key == Key.End {
            next = float64(maximum)
        } else if e.Key == Key.Up || e.Key == (rightToLeft ? Key.Left : Key.Right) {
            next += step
        } else if e.Key == Key.Down || e.Key == (rightToLeft ? Key.Right : Key.Left) {
            next -= step
        } else {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        setPreview(nil)
        change(next)
        return true
    }

    private func accessibleAction(req AccessibilityActionRequest) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if req.Action == AccessibilityAction.Increment {
            change(currentValue + step)
            return true
        }
        if req.Action == AccessibilityAction.Decrement {
            change(currentValue - step)
            return true
        }
        if req.Action == AccessibilityAction.SetValue
        && Double.TryParse(req.Value, NumberStyles.Float, CultureInfo.InvariantCulture, out var number)
        && Double.IsFinite(number) {
            change(number)
            return true
        }
        return false
    }
}
