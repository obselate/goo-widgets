package Goo.Widgets

import Goo
import System
import System.Globalization

/// Displays a single-color HSL, HSV, or OKLCH picker with a dynamic color wheel, tone slider, optional alpha slider, and hex input.
public data struct ColorPicker {
    private var key string?
    private var handle ElementHandle?
    private var value Color
    private var mode ColorMode?
    private var showAlpha bool
    private var showHexInput bool?
    private var compact bool
    private var wheelSize float64?
    private var markerSize float64?
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var onChange Callback[Color]
    private var onCommit Callback[Color]
    private var onModeChange Callback[ColorMode]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var wheelStyle Style?
    private var sliderStyle Style?
    private var swatchStyle Style?

    /// Creates a color picker initialized with opaque black in OKLCH mode.
    public init() { }

    /// Creates a color picker with an initial color, optional change callback, and optional color model.
    public init(value Color, onChange Callback[Color] = default(Callback[Color]), mode ColorMode? = nil) {
        this.value = value
        this.onChange = onChange
        this.mode = mode
    }

    /// Gets the reconciliation key for the mounted color picker cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root container.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled color value.
    public prop Value Color {
        get -> value;
        init -> this.value = value
    }
    /// Gets the initial or controlled color model. Nil defaults to OKLCH.
    public prop Mode ColorMode? {
        get -> mode;
        init -> mode = value
    }
    /// Gets whether an alpha slider and alpha channel editing are shown.
    public prop ShowAlpha bool {
        get -> showAlpha;
        init -> showAlpha = value
    }
    /// Gets whether the swatch and editable hex input row are shown. Nil defaults to true when not compact.
    public prop ShowHexInput bool? {
        get -> showHexInput;
        init -> showHexInput = value
    }
    /// Gets whether to hide the mode selector and default hex input row.
    public prop Compact bool {
        get -> compact;
        init -> compact = value
    }
    /// Gets the diameter of the color wheel in pixels. Nil uses 240.0.
    public prop WheelSize float64? {
        get -> wheelSize;
        init -> wheelSize = value
    }
    /// Gets the diameter of the wheel selection marker in pixels. Nil uses 22.0.
    public prop MarkerSize float64? {
        get -> markerSize;
        init -> markerSize = value
    }
    /// Gets the control density applied to mode toggles, sliders, and hex input.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether edits are prevented while keeping controls inspectable.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the callback invoked with preview colors during pointer, keyboard, or text input.
    public prop OnChange Callback[Color] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the callback invoked when a color selection is committed.
    public prop OnCommit Callback[Color] {
        get -> onCommit;
        init -> onCommit = value
    }
    /// Gets the callback invoked when the user switches the color model.
    public prop OnModeChange Callback[ColorMode] {
        get -> onModeChange;
        init -> onModeChange = value
    }
    /// Gets the accessible name prefix. Nil uses "Color picker".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on the interactive wheel.
    public prop WheelStyle Style? {
        get -> wheelStyle;
        init -> wheelStyle = value
    }
    /// Gets an optional style override applied through BasedOn on the tone and alpha sliders.
    public prop SliderStyle Style? {
        get -> sliderStyle;
        init -> sliderStyle = value
    }
    /// Gets an optional style override applied through BasedOn on the preview color swatch.
    public prop SwatchStyle Style? {
        get -> swatchStyle;
        init -> swatchStyle = value
    }

    /// Mounts a stateful color picker cell for these props.
    public func Build() Blob -> Cell.Mount[ColorPicker, ColorPickerCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget ColorPicker) Blob -> widget.Build()
}

internal class ColorPickerCell : Cell[ColorPicker], IDisposable {
    private let wheelHandle ElementHandle = ElementHandle()
    private let wheelSource ColorWheelSource = ColorWheelSource(384)
    private var currentColor Color = Color.Black
    private var currentMode ColorMode = ColorMode.Oklch
    private var lastExternalMode ColorMode?
    private var lastShowAlpha bool
    private var hue float64
    private var radius float64
    private var tone float64
    private var hexDraft string = "#000000"
    private var hexEditing bool
    private var hexInvalid bool
    private var initialized bool
    private var disposed bool

    public init() { }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        wheelSource.Dispose()
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let wheelSize = props.WheelSize ?? 240.0
        let markerSize = props.MarkerSize ?? 22.0
        if !Double.IsFinite(wheelSize) || wheelSize <= 0.0 {
            throw ArgumentOutOfRangeException("WheelSize")
        }
        if !Double.IsFinite(markerSize) || markerSize <= 0.0 {
            throw ArgumentOutOfRangeException("MarkerSize")
        }
        if let requestedMode = props.Mode {
            if !Enum.IsDefined(requestedMode) {
                throw ArgumentOutOfRangeException("Mode")
            }
        }

        let effectiveColor = resolveColor(props)
        if !initialized {
            currentColor = effectiveColor
            currentMode = props.Mode ?? ColorMode.Oklch
            lastExternalMode = props.Mode
            lastShowAlpha = props.ShowAlpha
            readCoordinates(currentColor)
            syncHex(props.ShowAlpha)
            initialized = true
        } else {
            var coordinatesChanged = false
            if props.Mode != lastExternalMode {
                lastExternalMode = props.Mode
                if let externalMode = props.Mode {
                    if externalMode != currentMode {
                        currentMode = externalMode
                        coordinatesChanged = true
                    }
                }
            }
            if effectiveColor != currentColor {
                currentColor = effectiveColor
                coordinatesChanged = true
                syncHex(props.ShowAlpha)
            } else if props.ShowAlpha != lastShowAlpha {
                lastShowAlpha = props.ShowAlpha
                if !hexEditing {
                    syncHex(props.ShowAlpha)
                }
            }
            if coordinatesChanged {
                readCoordinates(currentColor)
            }
        }

        wheelSource.Update(currentMode, tone)
        let accessibilityName = props.AccessibilityName ?? "Color picker"
        let editable = !props.Disabled && !props.ReadOnly
        let showHex = props.ShowHexInput ?? !props.Compact

        let root = Column{
            Key: "color-picker",
            Handle: props.Handle,
            DefaultStyle: tokens.ColorPickerRootDefault,
            Class: props.Class,
            BasedOn: props.Style,
        }
        if props.WheelSize != nil {
            root.Width = wheelSize
        }

        if !props.Compact {
            root.Add(
                ToggleGroup{
                    Key: "color-modes",
                    Items: []ToggleOption{
                        ToggleOption("hsl", "HSL"),
                        ToggleOption("hsv", "HSV"),
                        ToggleOption("oklch", "OKLCH"),
                    },
                    SelectedId: modeId(currentMode),
                    OnSelect: Callback[string]((id string) -> selectModeById(id)),
                    Variant: ToggleGroupVariant.Segmented,
                    Stretch: true,
                    Density: props.Density,
                    Disabled: props.Disabled || props.ReadOnly,
                    AccessibilityName: "${accessibilityName} color model",
                }.Build()
            )
        }

        root.Add(buildWheel(props, tokens, wheelSize, markerSize, accessibilityName, editable))

        root.Add(
            Slider{
                Key: "color-tone",
                Value: tone,
                Minimum: 0.0,
                Maximum: 1.0,
                Step: 0.01,
                Density: props.Density,
                ReadOnly: props.ReadOnly,
                Disabled: props.Disabled,
                AccessibilityName: currentMode == ColorMode.Hsv ? "Color value" : "Color lightness",
                OnChange: Callback[float64]((next float64) -> toneChanged(next)),
                OnCommit: Callback[float64]((next float64) -> toneCommitted(next)),
                Style: props.SliderStyle,
                TrackStyle: Style{BackgroundGradient: toneGradient()},
                FillStyle: Style{BackgroundColor: Color.Transparent},
                ThumbStyle: Style{BackgroundColor: currentColor.WithAlpha(uint8(255)), BorderColor: tokens.Text},
            }.Build()
        )

        if props.ShowAlpha {
            root.Add(
                Slider{
                    Key: "color-alpha",
                    Value: float64(currentColor.A) / 255.0,
                    Minimum: 0.0,
                    Maximum: 1.0,
                    Step: 0.01,
                    Density: props.Density,
                    ReadOnly: props.ReadOnly,
                    Disabled: props.Disabled,
                    AccessibilityName: "Alpha",
                    OnChange: Callback[float64]((next float64) -> alphaChanged(next)),
                    OnCommit: Callback[float64]((next float64) -> alphaCommitted(next)),
                    Style: props.SliderStyle,
                    TrackStyle: Style{BackgroundGradient: alphaGradient()},
                    FillStyle: Style{BackgroundColor: Color.Transparent},
                    ThumbStyle: Style{BackgroundColor: currentColor, BorderColor: tokens.Text},
                }.Build()
            )
        }

        if showHex {
            root.Add(buildHexRow(props, tokens))
        }

        return root
    }

    private func buildWheel(
        props ColorPicker,
        tokens WidgetTokens,
        wheelSize float64,
        markerSize float64,
        accessibilityName string,
        editable bool
    ) Blob {
        let x = Math.Cos(hue * Math.PI / 180.0) * radius
        let y = Math.Sin(hue * Math.PI / 180.0) * radius
        let marker = Container{
            Key: "color-marker",
            DefaultStyle: tokens.ColorMarkerDefault,
            Left: Length.Percent(50.0 + x * 50.0),
            Top: Length.Percent(50.0 + y * 50.0),
            Margin: Edges{Top: -markerSize * 0.5, Left: -markerSize * 0.5},
            Width: markerSize,
            Height: markerSize,
            BorderRadius: markerSize * 0.5,
            BackgroundColor: currentColor.WithAlpha(uint8(255)),
            Accessibility: Accessibility{Hidden: true},
        }
        let valueText = Math.Round(hue).ToString(CultureInfo.InvariantCulture)
        + ","
        + Math.Round(radius * 100.0).ToString(CultureInfo.InvariantCulture)
        let actions = editable ? []AccessibilityAction{AccessibilityAction.SetValue} : []AccessibilityAction{}
        let onAction((AccessibilityActionRequest) -> bool)? = if editable {
            (req AccessibilityActionRequest) -> handleAccessibility(req)
        } else {
            nil
        }

        let wheel = Container{
            Key: "color-wheel",
            Handle: wheelHandle,
            DefaultStyle: tokens.ColorWheelDefault,
            Width: wheelSize,
            Height: wheelSize,
            BorderRadius: wheelSize * 0.5,
            Cursor: editable ? Cursor.Pointer : Cursor.Default,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            HitTestSelf: !props.Disabled,
            Opacity: props.Disabled ? tokens.DisabledOpacity : 1.0,
            BasedOn: props.WheelStyle,
            OnPointerDrag: (e PointerDragEvent) -> drag(e),
            OnKeyDown: (e KeyEvent) -> handleWheelKey(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Generic,
                Name: "${accessibilityName} color wheel",
                Value: valueText,
                ReadOnly: !editable,
                Actions: actions,
                OnAction: onAction,
            },
            Image{
                Key: "color-wheel-image",
                Source: wheelSource.Source,
                Fit: ContentFit.Contain,
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                Accessibility: Accessibility{Hidden: true},
            },
            Container{
                Key: "color-wheel-marker-layer",
                Position: PositionType.Absolute,
                Left: 0.0,
                Top: 0.0,
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                HitTestSelf: false,
                marker,
            },
        }
        return wheel
    }

    private func buildHexRow(props ColorPicker, tokens WidgetTokens) Blob {
        let hexLabel = ColorMathHelpers.FormatHex(currentColor, props.ShowAlpha)
        let swatch = Container{
            Key: "color-preview-swatch",
            DefaultStyle: tokens.ColorSwatchDefault,
            BackgroundColor: currentColor,
            BasedOn: props.SwatchStyle,
            Accessibility: Accessibility{Role: AccessibilityRole.Image, Name: "Selected color ${hexLabel}"},
        }
        let hexEntry = TextEntry{
            Key: "color-hex-input",
            Value: hexDraft,
            DefaultStyle: tokens.TextEntryDefault(hexInvalid),
            Width: Length.Auto,
            FlexGrow: 1.0,
            FlexBasis: 0.0,
            MinWidth: 0.0,
            FontFamily: tokens.MonoFontFamily,
            Disabled: props.Disabled,
            ReadOnly: props.ReadOnly,
            Focusable: !props.Disabled,
            OnChange: props.Disabled || props.ReadOnly
            ? Callback[string].Empty
            : Callback[string]((text string) -> onHexChange(text)),
            OnSubmit: props.Disabled || props.ReadOnly
            ? Callback[string].Empty
            : Callback[string]((_ string) -> commitHex()),
            OnBlur: (_ FocusEvent) -> commitHex(),
            Accessibility: Accessibility{
                Role: AccessibilityRole.TextInput,
                Name: "Hex color",
                Invalid: hexInvalid,
                ReadOnly: props.ReadOnly,
            },
        }
        if props.Density != Density.Standard {
            hexEntry.BasedOn = tokens.EntryDensityLayout(props.Density)
        }
        return Row{
            Key: "color-preview",
            Width: Length.Percent(100.0),
            AlignItems: AlignItems.Center,
            Gap: tokens.ControlGap,
            swatch,
            hexEntry,
        }
    }

    private func resolveColor(props ColorPicker) Color -> if !props.ShowAlpha && props.Value == default(Color) {
        Color(uint8(0), uint8(0), uint8(0), uint8(255))
    } else {
        props.Value
    }

    private func syncHex(includeAlpha bool) {
        hexDraft = ColorMathHelpers.FormatHex(currentColor, includeAlpha)
        hexEditing = false
        hexInvalid = false
    }

    private func modeId(mode ColorMode) string -> switch mode {
        case ColorMode.Hsl: "hsl"
        case ColorMode.Hsv: "hsv"
        default: "oklch"
    }

    private func selectModeById(id string) {
        let next = switch id {
            case "hsl": ColorMode.Hsl
            case "hsv": ColorMode.Hsv
            default: ColorMode.Oklch
        }
        if Props.Disabled || Props.ReadOnly || next == currentMode {
            return
        }
        currentMode = next
        readCoordinates(currentColor)
        Props.OnModeChange.Invoke(next)
        Rebuild()
    }

    private func readCoordinates(color Color) {
        if currentMode == ColorMode.Hsl {
            let hsl = HslColor.FromColor(color)
            hue = hsl.Hue
            radius = hsl.Saturation
            tone = hsl.Lightness
        } else if currentMode == ColorMode.Hsv {
            let hsv = HsvColor.FromColor(color)
            hue = hsv.Hue
            radius = hsv.Saturation
            tone = hsv.Value
        } else {
            let oklch = OklchColor.FromColor(color)
            hue = oklch.Hue
            tone = oklch.Lightness
            let maximum = OklchColor.MaxChroma(tone, hue)
            radius = if maximum <= 0.000001 {
                0.0
            } else {
                Math.Clamp(oklch.Chroma / maximum, 0.0, 1.0)
            }
        }
    }

    private func applyColor(next Color, commit bool) {
        if next != currentColor {
            currentColor = next
            syncHex(Props.ShowAlpha)
            Props.OnChange.Invoke(next)
        }
        if commit {
            Props.OnCommit.Invoke(currentColor)
        }
    }

    private func updateColor(commit bool) {
        let next = ColorWheelSource.Sample(currentMode, hue, radius, tone, currentColor.A)
        applyColor(next, commit)
    }

    private func toneChanged(value float64) {
        tone = Math.Clamp(value, 0.0, 1.0)
        updateColor(false)
        Rebuild()
    }

    private func toneCommitted(value float64) {
        tone = Math.Clamp(value, 0.0, 1.0)
        updateColor(true)
        Rebuild()
    }

    private func alphaChanged(value float64) {
        let next = currentColor.WithAlpha(Math.Clamp(value, 0.0, 1.0))
        applyColor(next, false)
        Rebuild()
    }

    private func alphaCommitted(value float64) {
        let next = currentColor.WithAlpha(Math.Clamp(value, 0.0, 1.0))
        applyColor(next, true)
        Rebuild()
    }

    private func onHexChange(text string) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        hexDraft = text ?? ""
        hexEditing = true
        hexInvalid = false
        Rebuild()
    }

    private func commitHex() {
        if Props.Disabled || Props.ReadOnly || !hexEditing {
            return
        }
        let trimmed = hexDraft.Trim()
        var parsed = default(Color)
        var ok = Color.TryParse(trimmed, out parsed)
        if !ok && trimmed.Length > 0 && trimmed[0] != '#' {
            ok = Color.TryParse("#" + trimmed, out parsed)
        }
        if !ok {
            hexInvalid = true
            Rebuild()
            return
        }
        let next = if !Props.ShowAlpha && parsed == default(Color) {
            Color(uint8(0), uint8(0), uint8(0), uint8(255))
        } else {
            parsed
        }
        currentColor = next
        readCoordinates(currentColor)
        syncHex(Props.ShowAlpha)
        Props.OnChange.Invoke(currentColor)
        Props.OnCommit.Invoke(currentColor)
        Rebuild()
    }

    private func coordinatesFromPointer(e PointerDragEvent) {
        let box = wheelHandle.BorderBox
        if box.Width <= 0.0 || box.Height <= 0.0 {
            return
        }
        let x = 2.0 * (e.WindowPosition.X - box.X) / box.Width - 1.0
        let y = 2.0 * (e.WindowPosition.Y - box.Y) / box.Height - 1.0
        let nextRadius = Math.Min(1.0, Math.Sqrt(x * x + y * y))
        if nextRadius >= 0.000001 {
            hue = ColorMathHelpers.WrapHue(Math.Atan2(y, x) * 180.0 / Math.PI)
        }
        radius = nextRadius
        updateColor(false)
    }

    private func drag(e PointerDragEvent) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        e.PreventDefault()
        if e.Phase == GesturePhase.Started {
            let _ = wheelHandle.Focus()
        }
        if e.Phase == GesturePhase.Started || e.Phase == GesturePhase.Changed {
            coordinatesFromPointer(e)
            Rebuild()
        } else if e.Phase == GesturePhase.Completed {
            updateColor(true)
            Rebuild()
        }
    }

    private func handleWheelKey(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Left {
            hue = ColorMathHelpers.WrapHue(hue - 1.0)
        } else if e.Key == Key.Right {
            hue = ColorMathHelpers.WrapHue(hue + 1.0)
        } else if e.Key == Key.Up {
            radius = Math.Clamp(radius + 0.01, 0.0, 1.0)
        } else if e.Key == Key.Down {
            radius = Math.Clamp(radius - 0.01, 0.0, 1.0)
        } else if e.Key == Key.Home {
            radius = 0.0
        } else if e.Key == Key.End {
            radius = 1.0
        } else {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        updateColor(true)
        Rebuild()
        return true
    }

    private func handleAccessibility(req AccessibilityActionRequest) bool {
        if Props.Disabled || Props.ReadOnly || req.Action != AccessibilityAction.SetValue {
            return false
        }
        let parts = req.Value.Split(',')
        if parts.Length != 2 {
            return false
        }
        if !Double.TryParse(parts[0], NumberStyles.Float, CultureInfo.InvariantCulture, out var nextHue)
        || !Double.IsFinite(nextHue) {
            return false
        }
        if !Double.TryParse(parts[1], NumberStyles.Float, CultureInfo.InvariantCulture, out var percentage)
        || !Double.IsFinite(percentage) {
            return false
        }
        hue = ColorMathHelpers.WrapHue(nextHue)
        radius = Math.Clamp(percentage / 100.0, 0.0, 1.0)
        updateColor(true)
        Rebuild()
        return true
    }

    private func toneGradient() LinearGradient {
        let stops = [17]GradientStop
        for index in 0 ... 17 {
            let offset = float64(index) / 16.0
            stops[index] = GradientStop(offset, ColorWheelSource.Sample(currentMode, hue, radius, offset))
        }
        return LinearGradient(90.0, stops)
    }

    private func alphaGradient() LinearGradient -> LinearGradient(
        90.0,
        GradientStop(0.0, currentColor.WithAlpha(uint8(0))),
        GradientStop(1.0, currentColor.WithAlpha(uint8(255)))
    )
}
