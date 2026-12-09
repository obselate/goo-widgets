package Goo.Widgets

import Goo
import System
import System.Globalization

/// Displays a framed time selector with editable hour and minute spin segments, optional 12-hour period toggle, and clear button.
public data struct TimePicker {
    private var key string?
    private var handle ElementHandle?
    private var value TimeOnly?
    private var onChange Callback[TimeOnly?]
    private var culture CultureInfo?
    private var use24Hour bool?
    private var minuteIncrement int32?
    private var allowEmpty bool?
    private var clearable bool?
    private var label string?
    private var description string?
    private var error string?
    private var required bool
    private var invalid bool
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var segmentStyle Style?

    /// Creates an empty time picker with no selected time.
    public init() { }

    /// Creates a time picker with an optional selected time and change callback.
    public init(value TimeOnly?, onChange Callback[TimeOnly?] = default(Callback[TimeOnly?])) {
        this.value = value
        this.onChange = onChange
    }

    /// Gets the reconciliation key for the mounted time picker cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the hour spin segment.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled selected local time. Nil displays placeholder dashes.
    public prop Value TimeOnly? {
        get -> value;
        init -> this.value = value
    }
    /// Gets the callback invoked when the time is edited, stepped, or cleared.
    public prop OnChange Callback[TimeOnly?] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the culture used for clock format, separator, and period designators.
    public prop Culture CultureInfo? {
        get -> culture;
        init -> culture = value
    }
    /// Gets whether to use 24-hour format instead of 12-hour format with an AM/PM toggle. Nil follows Culture.
    public prop Use24Hour bool? {
        get -> use24Hour;
        init -> use24Hour = value
    }
    /// Gets the minute step increment from 1 through 59. Nil uses 1.
    public prop MinuteIncrement int32? {
        get -> minuteIncrement;
        init -> minuteIncrement = value
    }
    /// Gets whether clearing the value to nil is permitted. Nil defaults to true.
    public prop AllowEmpty bool? {
        get -> allowEmpty;
        init -> allowEmpty = value
    }
    /// Gets whether an inline clear action is shown when a time is set. Nil defaults to AllowEmpty.
    public prop Clearable bool? {
        get -> clearable;
        init -> clearable = value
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
    /// Gets whether the field renders in an invalid state.
    public prop Invalid bool {
        get -> invalid;
        init -> invalid = value
    }
    /// Gets the control height and padding density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether edits and stepping are prevented while preserving focus and selection.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible group name override. Nil falls back to Label, then "Time".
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
    /// Gets an optional style override applied through BasedOn on the hour and minute text entries.
    public prop SegmentStyle Style? {
        get -> segmentStyle;
        init -> segmentStyle = value
    }

    /// Mounts a stateful time picker cell for these props.
    public func Build() Blob -> Cell.Mount[TimePicker, TimePickerCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget TimePicker) Blob -> widget.Build()
}

internal class TimePickerCell : Cell[TimePicker] {
    private let internalHandle ElementHandle = ElementHandle()
    private var resolvedCulture CultureInfo = CultureInfo.CurrentCulture
    private var twelveHour bool
    private var increment int32 = 1
    private var lastValue TimeOnly?
    private var initialized bool
    private var hourDraft string = ""
    private var minuteDraft string = ""
    private var editingHour bool
    private var editingMinute bool
    private var focused bool

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props

        increment = props.MinuteIncrement ?? 1
        if increment < 1 || increment > 59 {
            throw ArgumentOutOfRangeException("MinuteIncrement")
        }

        resolvedCulture = props.Culture ?? CultureInfo.CurrentCulture
        let pattern = resolvedCulture.DateTimeFormat.ShortTimePattern
        let use24 = props.Use24Hour ?? !pattern.Contains("h")
        twelveHour = !use24

        if !initialized || props.Value != lastValue {
            lastValue = props.Value
            editingHour = false
            editingMinute = false
            initialized = true
        }

        let editable = !props.Disabled && !props.ReadOnly
        let hasError = props.Invalid || props.Error != nil
        let effectiveHandle = props.Handle ?? internalHandle
        let hasValue = props.Value != nil
        let baseTime = props.Value ?? TimeOnly.MinValue
        let displayHour = twelveHour ? (baseTime.Hour % 12 == 0 ? 12 : baseTime.Hour % 12) : baseTime.Hour
        let formattedHour = hasValue ? displayHour.ToString("00", resolvedCulture) : ""
        let formattedMinute = hasValue ? baseTime.Minute.ToString("00", resolvedCulture) : ""
        let minHour = twelveHour ? 1.0 : 0.0
        let maxHour = twelveHour ? 12.0 : 23.0
        let nowHour float64? = hasValue ? float64(displayHour) : nil
        let nowMinute float64? = hasValue ? float64(baseTime.Minute) : nil

        let segmentActions = editable
        ? []AccessibilityAction{
            AccessibilityAction.Increment,
            AccessibilityAction.Decrement,
            AccessibilityAction.SetValue,
        }
        : []AccessibilityAction{}
        let onHourAction((AccessibilityActionRequest) -> bool)? = if editable {
            (req AccessibilityActionRequest) -> handleHourAction(req)
        } else {
            nil
        }
        let onMinuteAction((AccessibilityActionRequest) -> bool)? = if editable {
            (req AccessibilityActionRequest) -> handleMinuteAction(req)
        } else {
            nil
        }

        let hourEntry = TextEntry{
            Key: "hour",
            Handle: effectiveHandle,
            Value: editingHour ? hourDraft : formattedHour,
            Placeholder: "--",
            DefaultStyle: tokens.TimeSegmentDefault(props.Density),
            BasedOn: props.SegmentStyle,
            Disabled: props.Disabled,
            ReadOnly: props.ReadOnly,
            Focusable: !props.Disabled,
            OnChange: editable ? Callback[string]((text string) -> onHourEdited(text)) : Callback[string].Empty,
            OnSubmit: editable ? Callback[string]((_ string) -> commitHour()) : Callback[string].Empty,
            OnFocus: (_ FocusEvent) -> onFocus(),
            OnBlur: (_ FocusEvent) -> onHourBlur(),
            OnKeyDown: (e KeyEvent) -> handleHourKey(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.SpinButton,
                Name: "Hour",
                Value: formattedHour,
                Invalid: hasError,
                Required: props.Required,
                ReadOnly: props.ReadOnly,
                Range: AccessibilityValue{
                    Now: nowHour,
                    Minimum: minHour,
                    Maximum: maxHour,
                    Text: hasValue ? formattedHour : "--",
                },
                Actions: segmentActions,
                OnAction: onHourAction,
            },
        }

        let minuteEntry = TextEntry{
            Key: "minute",
            Value: editingMinute ? minuteDraft : formattedMinute,
            Placeholder: "--",
            DefaultStyle: tokens.TimeSegmentDefault(props.Density),
            BasedOn: props.SegmentStyle,
            Disabled: props.Disabled,
            ReadOnly: props.ReadOnly,
            Focusable: !props.Disabled,
            OnChange: editable ? Callback[string]((text string) -> onMinuteEdited(text)) : Callback[string].Empty,
            OnSubmit: editable ? Callback[string]((_ string) -> commitMinute()) : Callback[string].Empty,
            OnFocus: (_ FocusEvent) -> onFocus(),
            OnBlur: (_ FocusEvent) -> onMinuteBlur(),
            OnKeyDown: (e KeyEvent) -> handleMinuteKey(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.SpinButton,
                Name: "Minute",
                Value: formattedMinute,
                Invalid: hasError,
                Required: props.Required,
                ReadOnly: props.ReadOnly,
                Range: AccessibilityValue{
                    Now: nowMinute,
                    Minimum: 0.0,
                    Maximum: 59.0,
                    Text: hasValue ? formattedMinute : "--",
                },
                Actions: segmentActions,
                OnAction: onMinuteAction,
            },
        }

        let frame = Row{
            Key: "field",
            DefaultStyle: tokens.FieldFrameDefault(focused, hasError, props.Disabled),
            Height: tokens.ControlHeightFor(props.Density),
            Disabled: props.Disabled,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: props.AccessibilityName ?? props.Label ?? "Time",
                ReadOnly: props.ReadOnly,
                Value: hasValue ? baseTime.ToString("t", resolvedCulture) : "",
            },
            Container{
                Height: Length.Percent(100.0),
                PaddingStart: tokens.ControlPaddingFor(props.Density),
                PaddingEnd: tokens.Spacing,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                FlexShrink: 0.0,
                ControlGlyphs.Icon(ControlGlyphs.Clock, 16.0, props.Disabled ? tokens.DisabledText : tokens.MutedText),
            },
            hourEntry,
            Text{
                Key: "separator",
                Content: resolvedCulture.DateTimeFormat.TimeSeparator,
                Color: props.Disabled ? tokens.DisabledText : tokens.MutedText,
                FlexShrink: 0.0,
            },
            minuteEntry,
        }

        if twelveHour {
            let amLabel = String.IsNullOrEmpty(resolvedCulture.DateTimeFormat.AMDesignator)
            ? "AM"
            : resolvedCulture.DateTimeFormat.AMDesignator
            let pmLabel = String.IsNullOrEmpty(resolvedCulture.DateTimeFormat.PMDesignator)
            ? "PM"
            : resolvedCulture.DateTimeFormat.PMDesignator
            let periodLabel = baseTime.Hour >= 12 ? pmLabel : amLabel
            frame.Add(
                Button{
                    Key: "period",
                    DefaultStyle: tokens.FieldInlineButtonDefault,
                    Class: "ghost",
                    Width: Length.Auto,
                    Padding: Edges(0.0, tokens.Spacing * 2.0),
                    Disabled: !editable,
                    Focusable: editable,
                    Cursor: editable ? Cursor.Pointer : Cursor.Default,
                    OnClick: editable ? Callback(() -> togglePeriod()) : Callback.Empty,
                    OnFocus: (_ FocusEvent) -> onFocus(),
                    OnBlur: (_ FocusEvent) -> onBlur(),
                    OnKeyDown: (e KeyEvent) -> handlePeriodKey(e),
                    Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Period", Value: periodLabel,},
                    Text{Content: periodLabel},
                }
            )
        }

        frame.Add(Container{FlexGrow: 1.0, MinWidth: 0.0})

        if (props.Clearable ?? (props.AllowEmpty ?? true)) && hasValue && editable {
            frame.Add(
                Button{
                    Key: "clear",
                    DefaultStyle: tokens.FieldInlineButtonDefault,
                    Class: "ghost",
                    BasedOn: tokens.FieldInlineButtonLayout,
                    TabStop: false,
                    Cursor: Cursor.Pointer,
                    OnClick: () -> clearValue(),
                    Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Clear"},
                    ControlGlyphs.Icon(ControlGlyphs.Close, 14.0),
                }
            )
        }

        if props.Label != nil || props.Description != nil || props.Error != nil {
            return FormField{
                Label: props.Label,
                Description: props.Description,
                Error: props.Error,
                Required: props.Required,
                Invalid: hasError,
                LabelFor: effectiveHandle,
                Class: props.Class,
                Style: props.Style,
                Content: frame,
            }.Build()
        }

        frame.Class = props.Class
        if let s = props.Style {
            frame.BasedOn = s
        }
        return frame
    }

    private func onFocus() {
        if focused {
            SkipRebuild()
            return
        }
        focused = true
    }

    private func onBlur() {
        if !focused {
            SkipRebuild()
            return
        }
        focused = false
    }

    private func onHourEdited(text string) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        hourDraft = text ?? ""
        editingHour = true
        Rebuild()
    }

    private func onMinuteEdited(text string) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        minuteDraft = text ?? ""
        editingMinute = true
        Rebuild()
    }

    private func onHourBlur() {
        focused = false
        commitHour()
    }

    private func onMinuteBlur() {
        focused = false
        commitMinute()
    }

    private func commitHour() {
        if !editingHour {
            Rebuild()
            return
        }
        let raw = hourDraft
        editingHour = false
        let _ = applyHourText(raw)
        Rebuild()
    }

    private func commitMinute() {
        if !editingMinute {
            Rebuild()
            return
        }
        let raw = minuteDraft
        editingMinute = false
        let _ = applyMinuteText(raw)
        Rebuild()
    }

    private func parseInt(text string, out parsed int32) bool {
        let cleaned = (text ?? "").Trim().Replace("-", "")
        if cleaned.Length == 0 {
            parsed = 0
            return false
        }
        return Int32.TryParse(cleaned, NumberStyles.Integer, resolvedCulture, out parsed)
        || Int32.TryParse(cleaned, NumberStyles.Integer, CultureInfo.InvariantCulture, out parsed)
    }

    private func applyHourText(text string) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if !parseInt(text, out var parsed) {
            return false
        }
        let baseTime = Props.Value ?? TimeOnly.MinValue
        if twelveHour {
            if parsed >= 1 && parsed <= 12 {
                let hour24 = (parsed % 12) + (baseTime.Hour / 12) * 12
                applyValue(TimeOnly(hour24, baseTime.Minute))
                return true
            }
            if parsed == 0 || (parsed >= 13 && parsed <= 23) {
                applyValue(TimeOnly(parsed, baseTime.Minute))
                return true
            }
            return false
        }
        if parsed < 0 || parsed > 23 {
            return false
        }
        applyValue(TimeOnly(parsed, baseTime.Minute))
        return true
    }

    private func applyMinuteText(text string) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if !parseInt(text, out var parsed) || parsed < 0 || parsed > 59 {
            return false
        }
        let baseTime = Props.Value ?? TimeOnly.MinValue
        let snapped = (parsed / increment) * increment
        applyValue(TimeOnly(baseTime.Hour, snapped))
        return true
    }

    private func stepHour(direction int32) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        editingHour = false
        let baseTime = Props.Value ?? TimeOnly.MinValue
        applyValue(TimeOnly((baseTime.Hour + direction + 24) % 24, baseTime.Minute))
        Rebuild()
    }

    private func stepMinute(direction int32) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        editingMinute = false
        let baseTime = Props.Value ?? TimeOnly.MinValue
        let count = (59 / increment) + 1
        let nextMinute = ((baseTime.Minute / increment + direction + count) % count) * increment
        applyValue(TimeOnly(baseTime.Hour, nextMinute))
        Rebuild()
    }

    private func togglePeriod() {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        let baseTime = Props.Value ?? TimeOnly.MinValue
        applyValue(TimeOnly((baseTime.Hour + 12) % 24, baseTime.Minute))
        Rebuild()
    }

    private func clearValue() {
        if Props.Disabled || Props.ReadOnly || !(Props.AllowEmpty ?? true) {
            return
        }
        editingHour = false
        editingMinute = false
        applyValue(nil)
        Rebuild()
    }

    private func applyValue(next TimeOnly?) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        if next != Props.Value {
            Props.OnChange.Invoke(next)
        }
    }

    private func handleHourKey(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Up {
            e.PreventDefault()
            e.StopPropagation()
            stepHour(1)
            return true
        }
        if e.Key == Key.Down {
            e.PreventDefault()
            e.StopPropagation()
            stepHour(-1)
            return true
        }
        return false
    }

    private func handleMinuteKey(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Up {
            e.PreventDefault()
            e.StopPropagation()
            stepMinute(1)
            return true
        }
        if e.Key == Key.Down {
            e.PreventDefault()
            e.StopPropagation()
            stepMinute(-1)
            return true
        }
        return false
    }

    private func handlePeriodKey(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        if e.Key == Key.Up || e.Key == Key.Down {
            e.PreventDefault()
            e.StopPropagation()
            togglePeriod()
            return true
        }
        return false
    }

    private func handleHourAction(req AccessibilityActionRequest) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if req.Action == AccessibilityAction.Increment {
            stepHour(1)
            return true
        }
        if req.Action == AccessibilityAction.Decrement {
            stepHour(-1)
            return true
        }
        if req.Action == AccessibilityAction.SetValue {
            editingHour = false
            let ok = applyHourText(req.Value)
            if ok {
                Rebuild()
            }
            return ok
        }
        return false
    }

    private func handleMinuteAction(req AccessibilityActionRequest) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if req.Action == AccessibilityAction.Increment {
            stepMinute(1)
            return true
        }
        if req.Action == AccessibilityAction.Decrement {
            stepMinute(-1)
            return true
        }
        if req.Action == AccessibilityAction.SetValue {
            editingMinute = false
            let ok = applyMinuteText(req.Value)
            if ok {
                Rebuild()
            }
            return ok
        }
        return false
    }
}
