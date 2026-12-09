package Goo.Widgets

import Goo
import System
import System.Globalization

/// Displays a numeric text input with optional scrubbing, spin buttons, and form field chrome.
public data struct NumberInput {
    private var key string?
    private var handle ElementHandle?
    private var value float64
    private var minimum float64?
    private var maximum float64?
    private var step float64?
    private var pageStep float64?
    private var format Func[float64, string]?
    private var parse Func[string, float64?]?
    private var prefix Blob?
    private var suffix Blob?
    private var scrubLabel string?
    private var showSpinButtons bool?
    private var label string?
    private var description string?
    private var error string?
    private var required bool
    private var invalid bool
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var onChange Callback[float64]
    private var onCommit Callback[float64]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var entryStyle Style?

    /// Creates a numeric input initialized at zero.
    public init() { }

    /// Creates a numeric input with a controlled value, optional change callback, bounds, and step size.
    public init(
        value float64,
        onChange Callback[float64] = default(Callback[float64]),
        minimum float64? = nil,
        maximum float64? = nil,
        step float64? = nil
    ) {
        this.value = value
        this.onChange = onChange
        this.minimum = minimum
        this.maximum = maximum
        this.step = step
    }

    /// Gets the reconciliation key for the mounted numeric input cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the inner text entry.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the finite controlled numeric value, clamped to Minimum and Maximum during build.
    public prop Value float64 {
        get -> value;
        init -> this.value = value
    }
    /// Gets the optional inclusive lower bound.
    public prop Minimum float64? {
        get -> minimum;
        init -> minimum = value
    }
    /// Gets the optional inclusive upper bound.
    public prop Maximum float64? {
        get -> maximum;
        init -> maximum = value
    }
    /// Gets the finite positive arrow and spin increment. Nil uses 1.0.
    public prop Step float64? {
        get -> step;
        init -> step = value
    }
    /// Gets the finite positive Page Up and Page Down increment. Nil uses ten times Step.
    public prop PageStep float64? {
        get -> pageStep;
        init -> pageStep = value
    }
    /// Gets an optional value formatter for display text.
    public prop Format Func[float64, string]? {
        get -> format;
        init -> format = value
    }
    /// Gets an optional parser that converts draft text to a number, or nil to reject it.
    public prop Parse Func[string, float64?]? {
        get -> parse;
        init -> parse = value
    }
    /// Gets optional content rendered before the numeric entry inside the field frame.
    public prop Prefix Blob? {
        get -> prefix;
        init -> prefix = value
    }
    /// Gets optional content rendered after the numeric entry inside the field frame.
    public prop Suffix Blob? {
        get -> suffix;
        init -> suffix = value
    }
    /// Gets an optional leading label that supports horizontal pointer scrubbing.
    public prop ScrubLabel string? {
        get -> scrubLabel;
        init -> scrubLabel = value
    }
    /// Gets whether increment and decrement spin buttons are shown. Nil means true.
    public prop ShowSpinButtons bool? {
        get -> showSpinButtons;
        init -> showSpinButtons = value
    }
    /// Gets the optional visible field label.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets optional supporting description text shown below the field.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets optional validation error text shown below the field.
    public prop Error string? {
        get -> error;
        init -> error = value
    }
    /// Gets whether the field is marked as required.
    public prop Required bool {
        get -> required;
        init -> required = value
    }
    /// Gets whether the field is presented in an invalid state.
    public prop Invalid bool {
        get -> invalid;
        init -> invalid = value
    }
    /// Gets the control height and padding density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether edits, stepping, and scrubbing are prevented while retaining focus and selection.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the callback invoked when the clamped numeric value changes.
    public prop OnChange Callback[float64] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the callback invoked when a valid draft or scrub gesture is committed.
    public prop OnCommit Callback[float64] {
        get -> onCommit;
        init -> onCommit = value
    }
    /// Gets the accessible name override for the spin button entry.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the root element.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root element.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on the embedded text entry.
    public prop EntryStyle Style? {
        get -> entryStyle;
        init -> entryStyle = value
    }

    /// Mounts a stateful numeric input cell for these props.
    public func Build() Blob -> Cell.Mount[NumberInput, NumberInputCell](this, Key)

    /// Converts a NumberInput directly into a Goo Blob tree.
    public func operator implicit(widget NumberInput) Blob -> widget.Build()
}

internal class NumberInputCell : Cell[NumberInput] {
    private let internalHandle ElementHandle = ElementHandle()
    private let labelHandle ElementHandle = ElementHandle()
    private let descriptionHandle ElementHandle = ElementHandle()
    private let errorHandle ElementHandle = ElementHandle()
    private var sourceValue float64 = Double.NaN
    private var currentValue float64
    private var draft string = ""
    private var parseInvalid bool
    private var editing bool
    private var focused bool
    private var scrubbing bool
    private var scrubPointer int64 = -1L
    private var scrubX float64
    private var scrubValue float64
    private var rightToLeft bool
    private var step float64 = 1.0
    private var pageStep float64 = 10.0

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        validate(props)
        rightToLeft = tokens.RightToLeft

        currentValue = clamp(props.Value, props.Minimum, props.Maximum)
        if !editing || sourceValue != props.Value {
            sourceValue = props.Value
            draft = format(currentValue)
            parseInvalid = false
            editing = false
        }

        let isInvalid = parseInvalid || props.Invalid || props.Error != nil
        let effectiveHandle = props.Handle ?? internalHandle
        let editable = !props.Disabled && !props.ReadOnly

        let frame = Row{
            Key: "frame",
            DefaultStyle: tokens.FieldFrameDefault(focused, isInvalid, props.Disabled),
            Height: tokens.ControlHeightFor(props.Density),
        }

        if let scrub = props.ScrubLabel {
            frame.Add(
                Text{
                    Content: scrub,
                    DefaultStyle: tokens.MutedTextDefault,
                    PaddingStart: tokens.ControlPadding,
                    FlexShrink: 0.0,
                    Cursor: Cursor.ResizeHorizontal,
                    OnPointerDown: (e PointerEvent) -> scrubStart(e),
                    OnPointerMove: (e PointerEvent) -> scrubMove(e),
                    OnPointerUp: (e PointerEvent) -> scrubEnd(e),
                    OnPointerCancel: (e PointerEvent) -> scrubEnd(e),
                }
            )
        }

        if let prefix = props.Prefix {
            frame.Add(prefix)
        }

        let actions = editable
        ? []AccessibilityAction{
            AccessibilityAction.Increment,
            AccessibilityAction.Decrement,
            AccessibilityAction.SetValue,
        }
        : []AccessibilityAction{}
        let onAction((AccessibilityActionRequest) -> bool)? = if editable {
            (req AccessibilityActionRequest) -> accessibleAction(req)
        } else {
            nil
        }

        let accessibility = Accessibility{
            Role: AccessibilityRole.SpinButton,
            Name: props.AccessibilityName ?? props.Label ?? "Number",
            Value: draft,
            Invalid: isInvalid,
            Required: props.Required,
            ReadOnly: props.ReadOnly,
            Range: AccessibilityValue{Now: currentValue, Minimum: props.Minimum, Maximum: props.Maximum, Text: draft,},
            Actions: actions,
            OnAction: onAction,
        }
        if props.Label != nil || props.Description != nil || props.Error != nil {
            accessibility.Relationships = AccessibilityRelationships{
                LabelledBy: props.Label != nil ? []ElementHandle{labelHandle} : []ElementHandle{},
                DescribedBy: props.Description != nil ? []ElementHandle{descriptionHandle} : []ElementHandle{},
                ErrorMessage: props.Error != nil ? []ElementHandle{errorHandle} : []ElementHandle{},
            }
        }

        let entry = TextEntry{
            Key: "entry",
            Handle: effectiveHandle,
            Value: draft,
            DefaultStyle: tokens.TextEntryDefault(isInvalid),
            BasedOn: tokens.EmbeddedEntryReset(props.Density),
            Disabled: props.Disabled,
            ReadOnly: props.ReadOnly,
            Focusable: !props.Disabled,
            OnChange: (text string) -> changed(text),
            OnSubmit: (text string) -> commit(),
            OnFocus: (e FocusEvent) -> onFocus(),
            OnBlur: (e FocusEvent) -> onBlur(),
            OnKeyDown: (e KeyEvent) -> handleKey(e),
            Accessibility: accessibility,
        }
        if let es = props.EntryStyle {
            entry.BasedOn = es
        }
        frame.Add(entry)

        if let suffix = props.Suffix {
            frame.Add(suffix)
        }

        if props.ShowSpinButtons ?? true {
            let stepDisabled = !editable
            frame.Add(
                Column{
                    Height: Length.Percent(100.0),
                    FlexShrink: 0.0,
                    Button{
                        Key: "increase",
                        DefaultStyle: tokens.SpinStepButtonDefault,
                        Class: "ghost",
                        BasedOn: tokens.SpinStepButtonLayout,
                        TabStop: false,
                        Disabled: stepDisabled,
                        Cursor: stepDisabled ? Cursor.Default : Cursor.Pointer,
                        OnClick: stepDisabled ? Callback.Empty : Callback(() -> stepBy(1.0)),
                        Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Increase"},
                        ControlGlyphs.Icon(ControlGlyphs.ChevronUp, 14.0),
                    },
                    Button{
                        Key: "decrease",
                        DefaultStyle: tokens.SpinStepButtonDefault,
                        Class: "ghost",
                        BasedOn: tokens.SpinStepButtonLayout,
                        TabStop: false,
                        Disabled: stepDisabled,
                        Cursor: stepDisabled ? Cursor.Default : Cursor.Pointer,
                        OnClick: stepDisabled ? Callback.Empty : Callback(() -> stepBy(-1.0)),
                        Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Decrease"},
                        ControlGlyphs.Icon(ControlGlyphs.ChevronDown, 14.0),
                    },
                }
            )
        }

        if props.Label != nil || props.Description != nil || props.Error != nil || props.Required {
            let root = Column{DefaultStyle: tokens.FormFieldDefault, Class: props.Class, BasedOn: props.Style,}
            if let labelText = props.Label {
                root.Add(
                    Text{
                        Key: "label",
                        Handle: labelHandle,
                        Content: props.Required ? "${labelText} *" : labelText,
                        DefaultStyle: tokens.FieldLabelDefault,
                        OnClick: () -> {
                            let _ = effectiveHandle.Focus()
                        },
                    }
                )
            }
            root.Add(frame)
            if let descText = props.Description {
                root.Add(
                    Text{
                        Key: "description",
                        Handle: descriptionHandle,
                        Content: descText,
                        DefaultStyle: tokens.MutedTextDefault,
                        Class: "muted",
                    }
                )
            }
            if let errorText = props.Error {
                root.Add(
                    Text{
                        Key: "error",
                        Handle: errorHandle,
                        Content: errorText,
                        DefaultStyle: tokens.ErrorTextDefault,
                        Class: "danger",
                        Accessibility: Accessibility{
                            Role: AccessibilityRole.Alert,
                            Name: errorText,
                            Live: AccessibilityLive.Polite,
                        },
                    }
                )
            }
            return root
        }

        frame.Class = props.Class
        if let s = props.Style {
            frame.BasedOn = s
        }
        return frame
    }

    private func validate(props NumberInput) {
        if !Double.IsFinite(props.Value) {
            throw ArgumentOutOfRangeException("Value")
        }
        if let min = props.Minimum {
            if !Double.IsFinite(min) {
                throw ArgumentOutOfRangeException("Minimum")
            }
        }
        if let max = props.Maximum {
            if !Double.IsFinite(max) {
                throw ArgumentOutOfRangeException("Maximum")
            }
        }
        if let min = props.Minimum, let max = props.Maximum {
            if min > max {
                throw ArgumentOutOfRangeException("Minimum")
            }
        }
        let resolvedStep = props.Step ?? 1.0
        if !Double.IsFinite(resolvedStep) || resolvedStep <= 0.0 {
            throw ArgumentOutOfRangeException("Step")
        }
        let resolvedPageStep = props.PageStep ?? resolvedStep * 10.0
        if !Double.IsFinite(resolvedPageStep) || resolvedPageStep <= 0.0 {
            throw ArgumentOutOfRangeException("PageStep")
        }
        step = resolvedStep
        pageStep = resolvedPageStep
    }

    private func clamp(number float64, min float64?, max float64?) float64 ->
    Math.Clamp(number, min ?? Double.MinValue, max ?? Double.MaxValue)

    private func format(number float64) string ->
    Props.Format?.Invoke(number) ?? number.ToString(CultureInfo.CurrentCulture)

    private func parseDraft(text string) float64? {
        if let parse = Props.Parse {
            return parse(text)
        }
        let styles = NumberStyles.Float | NumberStyles.AllowThousands
        if Double.TryParse(text, styles, CultureInfo.CurrentCulture, out var currentResult) {
            return currentResult
        }
        if Double.TryParse(text, styles, CultureInfo.InvariantCulture, out var invariantResult) {
            return invariantResult
        }
        return nil
    }

    private func changed(text string) {
        if Props.Disabled || Props.ReadOnly {
            SkipRebuild()
            return
        }
        draft = text
        parseInvalid = false
        editing = true
    }

    private func commit() {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        guard let parsed = parseDraft(draft) else {
            parseInvalid = true
            Rebuild()
            return
        }
        if !Double.IsFinite(parsed) {
            parseInvalid = true
            Rebuild()
            return
        }
        applyValue(parsed, true)
    }

    private func applyValue(number float64, fireCommit bool) {
        let next = clamp(number, Props.Minimum, Props.Maximum)
        let didChange = next != currentValue
        currentValue = next
        draft = format(currentValue)
        parseInvalid = false
        editing = false
        if didChange {
            Props.OnChange.Invoke(currentValue)
        }
        if fireCommit {
            Props.OnCommit.Invoke(currentValue)
        }
        Rebuild()
    }

    private func stepBy(direction float64, page bool = false) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        let parsed = parseDraft(draft)
        let start = if let parsedVal = parsed {
            Double.IsFinite(parsedVal) ? parsedVal : currentValue
        } else {
            currentValue
        }
        applyValue(start + direction * (page ? pageStep : step), false)
    }

    private func onFocus() {
        if focused {
            SkipRebuild()
            return
        }
        focused = true
    }

    private func onBlur() {
        focused = false
        if editing {
            commit()
        }
    }

    private func handleKey(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Up {
            stepBy(1.0)
        } else if e.Key == Key.Down {
            stepBy(-1.0)
        } else if e.Key == Key.PageUp {
            stepBy(1.0, true)
        } else if e.Key == Key.PageDown {
            stepBy(-1.0, true)
        } else {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        return true
    }

    private func accessibleAction(req AccessibilityActionRequest) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if req.Action == AccessibilityAction.Increment {
            stepBy(1.0)
            return true
        }
        if req.Action == AccessibilityAction.Decrement {
            stepBy(-1.0)
            return true
        }
        if req.Action == AccessibilityAction.SetValue {
            draft = req.Value
            editing = true
            commit()
            return !parseInvalid
        }
        return false
    }

    private func scrubStart(e PointerEvent) {
        if Props.Disabled || Props.ReadOnly || e.Button != PointerButton.Primary || scrubbing {
            SkipRebuild()
            return
        }
        scrubbing = true
        scrubPointer = e.PointerId
        scrubX = e.WindowPosition.X
        scrubValue = currentValue
        e.Capture()
        SkipRebuild()
    }

    private func scrubMove(e PointerEvent) {
        if !scrubbing || e.PointerId != scrubPointer || Props.Disabled || Props.ReadOnly {
            return
        }
        let moved = (e.WindowPosition.X - scrubX) * (rightToLeft ? -1.0 : 1.0)
        applyValue(scrubValue + Math.Truncate(moved / 8.0) * step, false)
    }

    private func scrubEnd(e PointerEvent) {
        if !scrubbing || e.PointerId != scrubPointer {
            SkipRebuild()
            return
        }
        scrubbing = false
        scrubPointer = -1L
        e.ReleaseCapture()
        if !Props.Disabled && !Props.ReadOnly {
            Props.OnCommit.Invoke(currentValue)
        }
    }
}
