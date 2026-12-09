package Goo.Widgets

import Goo
import System
import System.Globalization

/// Displays a framed civil-date text field paired with an anchored Calendar popover.
public data struct DatePicker {
    private var key string?
    private var handle ElementHandle?
    private var value DateOnly?
    private var onChange Callback[DateOnly?]
    private var minimum DateOnly?
    private var maximum DateOnly?
    private var isDateDisabled Func[DateOnly, bool]?
    private var today DateOnly?
    private var culture CultureInfo?
    private var firstDayOfWeek DayOfWeek?
    private var format Func[DateOnly, string]?
    private var parse Func[string, DateOnly?]?
    private var allowEmpty bool?
    private var placeholder string?
    private var invalidMessage string?
    private var onInvalid Callback[string]
    private var isOpen bool?
    private var onOpenChange Callback[bool]
    private var placement PortalPlacement?
    private var label string?
    private var description string?
    private var error string?
    private var required bool
    private var invalid bool
    private var clearable bool
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var popupStyle Style?
    private var calendarStyle Style?

    /// Creates an empty date picker with no selected date.
    public init() { }

    /// Creates a date picker with an optional selected date, change callback, and placeholder text.
    public init(
        value DateOnly?,
        onChange Callback[DateOnly?] = default(Callback[DateOnly?]),
        placeholder string? = nil
    ) {
        this.value = value
        this.onChange = onChange
        this.placeholder = placeholder
    }

    /// Gets the reconciliation key for the mounted date picker cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the inner date text entry.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled selected civil date. Nil represents an empty date.
    public prop Value DateOnly? {
        get -> value;
        init -> this.value = value
    }
    /// Gets the callback invoked when a valid date is committed or cleared.
    public prop OnChange Callback[DateOnly?] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the inclusive earliest selectable civil date.
    public prop Minimum DateOnly? {
        get -> minimum;
        init -> minimum = value
    }
    /// Gets the inclusive latest selectable civil date.
    public prop Maximum DateOnly? {
        get -> maximum;
        init -> maximum = value
    }
    /// Gets an optional predicate identifying unavailable dates.
    public prop IsDateDisabled Func[DateOnly, bool]? {
        get -> isDateDisabled;
        init -> isDateDisabled = value
    }
    /// Gets the civil date highlighted as today in the calendar popup.
    public prop Today DateOnly? {
        get -> today;
        init -> today = value
    }
    /// Gets the Gregorian culture used to format and parse dates.
    public prop Culture CultureInfo? {
        get -> culture;
        init -> culture = value
    }
    /// Gets the first weekday column in the calendar popup.
    public prop FirstDayOfWeek DayOfWeek? {
        get -> firstDayOfWeek;
        init -> firstDayOfWeek = value
    }
    /// Gets an optional formatter converting a civil date to input text.
    public prop Format Func[DateOnly, string]? {
        get -> format;
        init -> format = value
    }
    /// Gets an optional parser converting draft text to a civil date, or nil to reject it.
    public prop Parse Func[string, DateOnly?]? {
        get -> parse;
        init -> parse = value
    }
    /// Gets whether empty input commits nil instead of reporting a validation error. Nil defaults to true.
    public prop AllowEmpty bool? {
        get -> allowEmpty;
        init -> allowEmpty = value
    }
    /// Gets the placeholder text shown when the date field is empty.
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
    }
    /// Gets the validation message shown when draft text cannot be parsed or is disallowed.
    public prop InvalidMessage string? {
        get -> invalidMessage;
        init -> invalidMessage = value
    }
    /// Gets the callback invoked with the rejected draft string after invalid submission.
    public prop OnInvalid Callback[string] {
        get -> onInvalid;
        init -> onInvalid = value
    }
    /// Gets the controlled calendar popup open state. Nil lets the widget manage open state locally.
    public prop Open bool? {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets the callback invoked when the calendar popup open state changes.
    public prop OnOpenChange Callback[bool] {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets the preferred anchor-relative placement for the calendar popup.
    public prop Placement PortalPlacement? {
        get -> placement;
        init -> placement = value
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
    /// Gets optional external validation error text shown below the field.
    public prop Error string? {
        get -> error;
        init -> error = value
    }
    /// Gets whether the field is marked as required.
    public prop Required bool {
        get -> required;
        init -> required = value
    }
    /// Gets whether the field renders in an invalid state even without an error message.
    public prop Invalid bool {
        get -> invalid;
        init -> invalid = value
    }
    /// Gets whether an inline clear button is shown when a date or draft is present and AllowEmpty is enabled.
    public prop Clearable bool {
        get -> clearable;
        init -> clearable = value
    }
    /// Gets the control height and padding density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether edits and calendar opening are prevented while keeping focus and selection.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible name override for the date input.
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
    /// Gets an optional style override applied through BasedOn on the popover panel.
    public prop PopupStyle Style? {
        get -> popupStyle;
        init -> popupStyle = value
    }
    /// Gets an optional style override applied through BasedOn on the hosted calendar.
    public prop CalendarStyle Style? {
        get -> calendarStyle;
        init -> calendarStyle = value
    }

    /// Mounts a stateful date picker cell for these props.
    public func Build() Blob -> Cell.Mount[DatePicker, DatePickerCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget DatePicker) Blob -> widget.Build()
}

internal class DatePickerCell : Cell[DatePicker], IDisposable {
    private let entryHandle ElementHandle = ElementHandle()
    private let fieldHandle ElementHandle = ElementHandle()
    private let calendarHandle ElementHandle = ElementHandle()
    private let issueHandle ElementHandle = ElementHandle()
    private var resolvedCulture CultureInfo = CultureInfo.CurrentCulture
    private var fieldWidth float64
    private var draft string = ""
    private var lastValue DateOnly?
    private var initialized bool
    private var dirty bool
    private var parseInvalid bool
    private var ownedOpen bool
    private var focused bool
    private var disposed bool

    public init() {
        fieldHandle.MetricsChanged += onFieldMetrics
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        fieldHandle.MetricsChanged -= onFieldMetrics
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props

        if let min = props.Minimum {
            if let max = props.Maximum {
                if min > max {
                    throw ArgumentOutOfRangeException("Minimum", "DatePicker minimum must not exceed maximum.")
                }
            }
        }
        if let firstDay = props.FirstDayOfWeek {
            if !Enum.IsDefined(firstDay) {
                throw ArgumentOutOfRangeException("FirstDayOfWeek")
            }
        }
        if let placement = props.Placement {
            if !Enum.IsDefined(placement) {
                throw ArgumentOutOfRangeException("Placement")
            }
        }
        resolvedCulture = props.Culture ?? CultureInfo.CurrentCulture
        if !(resolvedCulture.DateTimeFormat.Calendar is GregorianCalendar) {
            throw ArgumentException("DatePicker requires a culture using the Gregorian calendar.")
        }

        let valueDisallowed = if let selected = props.Value {
            !isAllowed(selected)
        } else {
            false
        }
        if !initialized || props.Value != lastValue {
            draft = display(props.Value)
            dirty = false
            parseInvalid = valueDisallowed
            initialized = true
        } else if !dirty {
            draft = display(props.Value)
            parseInvalid = valueDisallowed
        }
        lastValue = props.Value

        let allowEmpty = props.AllowEmpty ?? true
        let isOpen = !props.Disabled && !props.ReadOnly && (props.Open ?? ownedOpen)
        let effectiveHandle = props.Handle ?? entryHandle
        let hasFormField = props.Label != nil || props.Description != nil || props.Error != nil
        let internalError string? = parseInvalid ? (props.InvalidMessage ?? "Enter a valid date.") : nil
        let effectiveError = props.Error ?? internalError
        let hasError = props.Invalid || effectiveError != nil
        let accessibilityName = props.AccessibilityName ?? props.Label ?? "Date"

        let entry = TextEntry{
            Key: "entry",
            Handle: effectiveHandle,
            Value: draft,
            Placeholder: props.Placeholder ?? "Choose a date",
            DefaultStyle: tokens.TextEntryDefault(hasError),
            BasedOn: tokens.EmbeddedEntryReset(props.Density),
            Disabled: props.Disabled,
            ReadOnly: props.ReadOnly,
            Focusable: !props.Disabled,
            OnChange: props.Disabled || props.ReadOnly
            ? Callback[string].Empty
            : Callback[string]((text string) -> onEdited(text)),
            OnSubmit: props.Disabled || props.ReadOnly
            ? Callback[string].Empty
            : Callback[string]((_ string) -> submit()),
            OnFocus: (_ FocusEvent) -> onFocus(),
            OnBlur: (_ FocusEvent) -> onBlur(),
            OnKeyDown: (e KeyEvent) -> handleInputKey(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.TextInput,
                Name: accessibilityName,
                Invalid: hasError,
                Required: props.Required || !allowEmpty,
                ReadOnly: props.ReadOnly,
                Relationships: AccessibilityRelationships{
                    Controls: []ElementHandle{calendarHandle},
                    ErrorMessage: !hasFormField && internalError != nil
                    ? []ElementHandle{issueHandle}
                    : []ElementHandle{},
                },
            },
        }

        let field = Row{
            Key: "field",
            Handle: fieldHandle,
            DefaultStyle: tokens.FieldFrameDefault(focused, hasError, props.Disabled),
            Height: tokens.ControlHeightFor(props.Density),
            entry,
        }

        if props.Clearable
        && allowEmpty
        && !props.Disabled
        && !props.ReadOnly
        && (props.Value != nil || draft.Length > 0) {
            field.Add(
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

        let triggerDisabled = props.Disabled || props.ReadOnly
        field.Add(
            Button{
                Key: "open",
                DefaultStyle: tokens.FieldInlineButtonDefault,
                Class: "ghost",
                BasedOn: tokens.FieldInlineButtonLayout,
                Disabled: triggerDisabled,
                Focusable: !triggerDisabled,
                Cursor: triggerDisabled ? Cursor.Default : Cursor.Pointer,
                OnClick: triggerDisabled ? Callback.Empty : Callback(() -> setOpen(!isOpen)),
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Button,
                    Name: "Open calendar",
                    HasPopup: true,
                    Expanded: isOpen,
                    Relationships: AccessibilityRelationships{Controls: []ElementHandle{calendarHandle}},
                },
                ControlGlyphs.Icon(ControlGlyphs.Calendar, 16.0, triggerDisabled ? tokens.DisabledText : nil),
            }
        )

        let calendar = Calendar{
            Key: "calendar",
            Handle: calendarHandle,
            Value: props.Value,
            OnChange: Callback[DateOnly]((date DateOnly) -> onCalendarSelected(date)),
            Minimum: props.Minimum,
            Maximum: props.Maximum,
            IsDateDisabled: props.IsDateDisabled,
            Today: props.Today,
            Culture: resolvedCulture,
            FirstDayOfWeek: props.FirstDayOfWeek,
            Density: props.Density,
            ReadOnly: props.ReadOnly,
            Disabled: props.Disabled,
            OnEscape: Callback(() -> escape()),
            AccessibilityName: "${accessibilityName} calendar",
            Style: props.CalendarStyle ?? Style{BorderWidth: 0.0},
        }.Build()

        let popupPanelStyle Style? = if let customPopup = props.PopupStyle {
            customPopup
        } else if fieldWidth > 0.0 {
            Style{MinWidth: fieldWidth}
        } else {
            nil
        }

        let popover = Popover{
            Key: "popup",
            Open: isOpen,
            Anchor: fieldHandle,
            Placement: props.Placement ?? PortalPlacement.BottomStart,
            InitialFocus: calendarHandle,
            OnDismiss: Callback[PopupDismissReason]((reason PopupDismissReason) -> onDismiss(reason)),
            AccessibilityName: "${accessibilityName} calendar",
            Style: popupPanelStyle,
            Content: calendar,
        }.Build()

        if hasFormField {
            return FormField{
                Label: props.Label,
                Description: props.Description,
                Error: effectiveError,
                Required: props.Required,
                Invalid: hasError,
                LabelFor: effectiveHandle,
                Class: props.Class,
                Style: props.Style,
                Content: Column{Width: Length.Percent(100.0), MinWidth: 0.0, field, popover},
            }.Build()
        }

        let root = Column{
            Width: Length.Percent(100.0),
            MinWidth: 0.0,
            Gap: tokens.Spacing * 1.5,
            Class: props.Class,
            BasedOn: props.Style,
            field,
        }
        if let alertMessage = internalError {
            root.Add(
                Text{
                    Key: "issue",
                    Handle: issueHandle,
                    Content: alertMessage,
                    DefaultStyle: tokens.ErrorTextDefault,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.Alert,
                        Name: alertMessage,
                        Live: AccessibilityLive.Polite,
                    },
                }
            )
        }
        root.Add(popover)
        return root
    }

    private func display(value DateOnly?) string {
        guard let date = value else {
            return ""
        }
        if let formatter = Props.Format {
            return formatter.Invoke(date)
        }
        return date.ToString("d", resolvedCulture)
    }

    private func isAllowed(date DateOnly) bool {
        if let min = Props.Minimum {
            if date < min {
                return false
            }
        }
        if let max = Props.Maximum {
            if date > max {
                return false
            }
        }
        if let predicate = Props.IsDateDisabled {
            if predicate.Invoke(date) {
                return false
            }
        }
        return true
    }

    private func onEdited(text string) {
        draft = text ?? ""
        dirty = true
        parseInvalid = false
        Rebuild()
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
        if !(Props.Open ?? ownedOpen) {
            submit()
        } else {
            Rebuild()
        }
    }

    private func submit() {
        if Props.Disabled || Props.ReadOnly || !dirty {
            Rebuild()
            return
        }
        let allowEmpty = Props.AllowEmpty ?? true
        var parsed DateOnly?
        if String.IsNullOrWhiteSpace(draft) {
            if !allowEmpty {
                reject()
                return
            }
        } else {
            if let parser = Props.Parse {
                parsed = parser.Invoke(draft)
            } else if DateOnly.TryParse(draft, resolvedCulture, DateTimeStyles.None, out var date) {
                parsed = date
            }
            if let validDate = parsed {
                if !isAllowed(validDate) {
                    reject()
                    return
                }
            } else {
                reject()
                return
            }
        }
        applyValue(parsed)
    }

    private func reject() {
        parseInvalid = true
        Props.OnInvalid.Invoke(draft)
        Rebuild()
    }

    private func applyValue(next DateOnly?) {
        draft = display(next)
        dirty = false
        parseInvalid = false
        if next != Props.Value {
            Props.OnChange.Invoke(next)
        }
        Rebuild()
    }

    private func clearValue() {
        if Props.Disabled || Props.ReadOnly || !(Props.AllowEmpty ?? true) {
            return
        }
        applyValue(nil)
        let focusTarget = Props.Handle ?? entryHandle
        let _ = focusTarget.Focus()
    }

    private func onCalendarSelected(date DateOnly) {
        if Props.Disabled || Props.ReadOnly || !isAllowed(date) {
            return
        }
        applyValue(date)
        setOpen(false)
    }

    private func setOpen(next bool) {
        if next && (Props.Disabled || Props.ReadOnly) {
            return
        }
        if Props.Open == nil {
            ownedOpen = next
        }
        Props.OnOpenChange.Invoke(next)
        Rebuild()
    }

    private func escape() {
        draft = display(Props.Value)
        dirty = false
        parseInvalid = false
        setOpen(false)
    }

    private func onDismiss(reason PopupDismissReason) {
        if reason == PopupDismissReason.Escape {
            escape()
        } else {
            setOpen(false)
        }
    }

    private func handleInputKey(e KeyEvent) bool {
        if Props.Disabled || Props.ReadOnly {
            return false
        }
        if e.Key == Key.Escape {
            e.PreventDefault()
            e.StopPropagation()
            if !e.Repeat {
                escape()
            }
            return true
        }
        if e.Key == Key.F4 || (e.Key == Key.Down && e.Modifiers.HasAlt) {
            e.PreventDefault()
            e.StopPropagation()
            setOpen(true)
            return true
        }
        return false
    }

    private func onFieldMetrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted || fieldWidth == metrics.BorderBox.Width {
            return
        }
        fieldWidth = metrics.BorderBox.Width
        if Props.Open ?? ownedOpen {
            Rebuild()
        }
    }
}
