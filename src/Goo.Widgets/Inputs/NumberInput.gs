package Goo.Widgets.Inputs

import Goo
import Goo.Widgets
import System
import System.Globalization

/// Numeric field configuration. Text is committed on Enter or blur.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
public data struct NumberInputInput {
    /// Finite controlled numeric value, clamped to Minimum and Maximum for presentation.
    var Value float64
    /// Inclusive lower value bound. Nil imposes no lower bound.
    var Minimum float64?
    /// Inclusive upper value bound. Nil imposes no upper bound.
    var Maximum float64?
    /// Finite positive increment for arrows and spin buttons. Nil uses 1.
    var Step float64?
    /// Finite positive Page Up and Page Down increment. Nil uses ten times Step.
    var PageStep float64?
    /// Formats the numeric value for display. Nil uses the theme locale.
    /// Hosts must not change state in this callback.
    var Format Func[float64, string]?
    /// Parses draft text to a number. A nil result rejects the draft. Nil uses theme-locale parsing.
    /// Hosts must not change state in this callback.
    var Parse Func[string, float64?]?
    /// Content before the numeric entry. Nil leaves this slot empty.
    var Prefix Blob?
    /// Content after the numeric entry. Nil leaves this slot empty.
    var Suffix Blob?
    /// Optional unit choices in display order. Nil omits the unit selector.
    var Units[]?ComboBoxOption
    /// Controlled selected unit ID. Nil leaves the unit unselected.
    var Unit string?
    /// Receives the selected unit ID after user input. Nil ignores the request.
    var OnUnitChange Action[string]?
    /// Label that supports pointer dragging to adjust the value. Nil omits scrubbing.
    var ScrubLabel string?
    /// Displays increment and decrement buttons. Nil means true.
    var ShowSpinButtons bool?
    /// Visible item label. Nil omits the label.
    var Label string?
    /// Supporting text shown with the label. Nil omits it.
    var Description string?
    /// Validation text shown with invalid presentation. Nil means no validation message.
    var Error string?
    /// Rejects user interaction and applies disabled presentation. False permits interaction.
    var Disabled bool
    /// Preserves focus, selection and copy while preventing edits and stepping.
    var ReadOnly bool
    /// Accessible name override. Nil uses the widget label or localized default.
    var AccessibilityName string?
    /// Root layout width. Nil uses 160 logical pixels.
    var Width Length?
    /// Receives the new clamped number during valid user edits or stepping. Nil ignores the request.
    var OnChange Action[float64]?
    /// Receives the final clamped number after a user commit. Nil ignores the notification.
    var OnCommit Action[float64]?
    /// Configures the fresh entry before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Actions, Accessibility.Invalid, Accessibility.Name, Accessibility.OnAction, Accessibility.Range, Accessibility.ReadOnly, Accessibility.Relationships.DescribedBy, Accessibility.Relationships.ErrorMessage, Accessibility.Relationships.LabelledBy, Accessibility.Role, Accessibility.Value, Controlled, Disabled, Focusable, Handle, Key, OnChange, OnSubmit, ReadOnly, Value.
    var ConfigureEntry Action[NumberInputInput, TextEntry]?
    /// Receives the widget input and the prepared container, and returns the replacement container. Nil uses the default composition.
    /// Hosts must not change state in this callback.
    /// Return a fresh element or the supplied default.
    var CreateRoot Func[NumberInputInput, Container, Container]?
}

/// A culture-aware numeric editor with keyboard and pointer stepping.
public open class NumberInput : Cell[NumberInputInput] {
    private var current NumberInputInput
    private var source float64 = Double.NaN
    private var value float64
    private var draft string = ""
    private var invalid bool
    private var editing bool
    private var scrubbing bool
    private var focused bool
    private var scrubX float64
    private var scrubValue float64
    private var rightToLeft bool
    private var locale CultureInfo = CultureInfo.CurrentCulture
    private let handle ElementHandle = ElementHandle()

    protected override func Build(input NumberInputInput) Blob {
        current = input
        let theme = WidgetTheme.Read()
        locale = theme.Locale
        if !Double.IsFinite(input.Value) || (input.Minimum != nil && !Double.IsFinite(input.Minimum!!))
        || (input.Maximum != nil && !Double.IsFinite(input.Maximum!!))
        || (input.Minimum != nil && input.Maximum != nil && input.Minimum!!> input.Maximum!!)
        || !Double.IsFinite(input.Step ?? 1) || (input.Step ?? 1) <= 0
        || !Double.IsFinite(input.PageStep ?? ((input.Step ?? 1) * 10))
        || (input.PageStep ?? ((input.Step ?? 1) * 10)) <= 0 {
            throw ArgumentOutOfRangeException("NumberInput range and steps")
        }
        value = Clamp(input.Value)
        if source != input.Value || !editing {
            source = input.Value
            draft = Format(value)
            invalid = false
        }
        rightToLeft = theme.RightToLeft
        let frame = Container{
            BasedOn: focused && !input.Disabled ? theme.FieldFocusStyle: nil,
            Direction: theme.Direction,
            Width: Percent(100),
            MinWidth: 0,
            Height: theme.ControlHeight,
            FlexDirection: FlexDirection.Row,
            AlignItems: AlignItems.Center,
            BackgroundColor: input.Disabled ? theme.PanelColor: theme.FieldColor,
            BorderWidth: theme.BorderWidth,
            BorderColor: invalid || input.Error != nil ? theme.DangerColor: theme.InputBorderColor,
            BorderRadius: theme.ControlRadius!!,
            BoxShadows: input.Disabled ? []BoxShadow{}: theme.FieldShadows,
        }
        if let label = input.ScrubLabel {
            frame.Children.Add(
                Text{
                    Content: label,
                    Color: theme.MutedTextColor,
                    PaddingStart: theme.ControlPadding,
                    Cursor: Cursor.ResizeHorizontal,
                    OnPointerDown: ScrubStart,
                    OnPointerMove: ScrubMove,
                    OnPointerUp: ScrubEnd,
                    OnPointerCancel: ScrubEnd
                }
            )
        }
        if let prefix = input.Prefix {
            frame.Children.Add(prefix)
        }
        var entry = TextEntry{
            Handle: handle,
            Width: Length.Auto,
            MinWidth: 0,
            FlexGrow: 1,
            Height: Percent(100),
            Padding: Edges{Left: theme.ControlPadding, Right: theme.ControlPadding},
            Value: draft,
            Controlled: true,
            Color: theme.TextColor,
            FontSize: theme.FontSize,
            FontFamily: theme.FontFamily,
            Cursor: Cursor.Text,
            TransitionMs: theme.TransitionMs,
            TransitionEasing: Easing.EaseOut,
            TransitionProperties: theme.InteractionTransitions,
            OnChange: Changed,
            OnSubmit: text -> Commit(),
            OnBlur: event -> Commit(),
            OnKeyDown: HandleKey
        }
        if let configure = input.ConfigureEntry {
            let originalAccessibilityInvalid = entry.Accessibility?.Invalid
            let originalAccessibilityName = (entry.Accessibility?.Name ?? "")
            let originalAccessibilityOnAction = entry.Accessibility?.OnAction
            let originalAccessibilityReadOnly = entry.Accessibility?.ReadOnly
            let originalAccessibilityRole = (entry.Accessibility?.Role ?? AccessibilityRole(0))
            let originalAccessibilityValue = (entry.Accessibility?.Value ?? "")
            let originalControlled = entry.Controlled
            let originalDisabled = entry.Disabled
            let originalFocusable = entry.Focusable
            let originalKey = entry.Key
            let originalOnChange = entry.OnChange
            let originalOnSubmit = entry.OnSubmit
            let originalReadOnly = entry.ReadOnly
            let originalValue = entry.Value
            configure.Invoke(input, entry)
            if entry.Accessibility?.Invalid != originalAccessibilityInvalid {
                throw InvalidOperationException("NumberInput owns Accessibility.Invalid; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if (entry.Accessibility?.Name ?? "") != originalAccessibilityName {
                throw InvalidOperationException("NumberInput owns Accessibility.Name; set NumberInputInput.AccessibilityName instead of changing it in ConfigureEntry")
            }
            if entry.Accessibility?.OnAction != originalAccessibilityOnAction {
                throw InvalidOperationException("NumberInput owns Accessibility.OnAction; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if entry.Accessibility?.ReadOnly != originalAccessibilityReadOnly {
                throw InvalidOperationException("NumberInput owns Accessibility.ReadOnly; set NumberInputInput.ReadOnly instead of changing it in ConfigureEntry")
            }
            if (entry.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                throw InvalidOperationException("NumberInput owns Accessibility.Role; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if (entry.Accessibility?.Value ?? "") != originalAccessibilityValue {
                throw InvalidOperationException("NumberInput owns Accessibility.Value; set NumberInputInput.Value instead of changing it in ConfigureEntry")
            }
            if entry.Controlled != originalControlled {
                throw InvalidOperationException("NumberInput owns Controlled; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if entry.Disabled != originalDisabled {
                throw InvalidOperationException("NumberInput owns Disabled; set NumberInputInput.Disabled instead of changing it in ConfigureEntry")
            }
            if entry.Focusable != originalFocusable {
                throw InvalidOperationException("NumberInput owns Focusable; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if entry.Key != originalKey {
                throw InvalidOperationException("NumberInput owns Key; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if entry.OnChange != originalOnChange {
                throw InvalidOperationException("NumberInput owns OnChange; set NumberInputInput.OnChange instead of changing it in ConfigureEntry")
            }
            if entry.OnSubmit != originalOnSubmit {
                throw InvalidOperationException("NumberInput owns OnSubmit; configure NumberInputInput instead of changing it in ConfigureEntry")
            }
            if entry.ReadOnly != originalReadOnly {
                throw InvalidOperationException("NumberInput owns ReadOnly; set NumberInputInput.ReadOnly instead of changing it in ConfigureEntry")
            }
            if entry.Value != originalValue {
                throw InvalidOperationException("NumberInput owns Value; set NumberInputInput.Value instead of changing it in ConfigureEntry")
            }
        }
        entry.Value = draft
        entry.Controlled = true
        entry.OnChange = Changed
        entry.OnSubmit = text -> Commit()
        theme.ApplyInteraction(entry, InteractionFamily.Field)
        entry.FocusStyle = Style{BasedOn: entry.FocusStyle, OutlineWidth: 0}
        let priorFocus = entry.OnFocus
        let priorBlur = entry.OnBlur
        entry.OnFocus = event -> {
            focused = true
            Rebuild()
            priorFocus?.Invoke(event)
        }
        entry.OnBlur = event -> {
            focused = false
            Rebuild()
            priorBlur?.Invoke(event)
        }
        entry.Handle ??= handle
        entry.Key = "entry"
        entry.Disabled = input.Disabled
        entry.ReadOnly = input.ReadOnly
        entry.Focusable = !input.Disabled
        frame.Children.Add(entry)
        if let suffix = input.Suffix {
            frame.Children.Add(suffix)
        }
        if input.Units != nil {
            frame.Children.Add(
                Cell.Mount[ComboBoxInput, ComboBox](
                    "units",
                    ComboBoxInput{
                        Items: input.Units,
                        SelectedId: input.Unit,
                        OnSelect: value -> InvokeInputCallback(input.OnUnitChange, value),
                        Disabled: input.Disabled || input.ReadOnly,
                        AccessibilityName: theme.Text("Unit"),
                        Width: 90,
                        ConfigureTrigger: (props, button) -> {
                            button.Height = Percent(100)
                            button.BorderWidth = 0
                            button.BorderRadius = 0
                            button.BackgroundColor = theme.SunkenColor
                            },
                        ConfigureRoot: (props, root) -> {
                            root.Height = Percent(100)
                            },
                    }
                )
            )
        }
        if input.ShowSpinButtons ?? true {
            frame.Children.Add(
                Container{
                    Height: Percent(100),
                    FlexDirection: FlexDirection.Column,
                    SpinButton(theme.Text("Increase"), ControlIcon.ExpandLess, 1),
                    SpinButton(theme.Text("Decrease"), ControlIcon.ExpandMore, -1)
                }
            )
        }
        let content = input.CreateRoot?.Invoke(input, frame) ?? frame
        let defaultWidth Length = 160
        return FormField{
            Label: input.Label,
            Description: input.Description,
            Error: input.Error,
            LabelFor: entry.Handle,
            Width: input.Width ?? defaultWidth,
            CreateContent: (relations AccessibilityRelationships) -> {
                let entryAccessibility = if let configured = entry.Accessibility { Accessibility{...configured} } else { Accessibility{} }
                entryAccessibility.Role = AccessibilityRole.SpinButton
                entryAccessibility.Name = input.AccessibilityName ?? input.Label ?? theme.Text("Number")
                entryAccessibility.Value = draft
                entryAccessibility.Invalid = invalid || input.Error != nil
                entryAccessibility.ReadOnly = input.ReadOnly
                let entryRelationships = if let configured = entryAccessibility.Relationships { AccessibilityRelationships{...configured} } else { AccessibilityRelationships{} }
                entryRelationships.LabelledBy = relations.LabelledBy
                entryRelationships.DescribedBy = relations.DescribedBy
                entryRelationships.ErrorMessage = relations.ErrorMessage
                entryAccessibility.Relationships = entryRelationships
                entryAccessibility.Range = AccessibilityValue{Now: value, Minimum: input.Minimum, Maximum: input.Maximum, Text: draft}
                entryAccessibility.Actions = []AccessibilityAction{
                        AccessibilityAction.Increment,
                        AccessibilityAction.Decrement,
                        AccessibilityAction.SetValue
                    }
                entryAccessibility.OnAction = request -> {
                        if input.Disabled || input.ReadOnly {
                            return false
                        }
                        if request.Action == AccessibilityAction.Increment {
                            Step(1)
                            return true
                        }
                        if request.Action == AccessibilityAction.Decrement {
                            Step(-1)
                            return true
                        }
                        if request.Action == AccessibilityAction.SetValue {
                            draft = request.Value
                            editing = true
                            Commit()
                            return !invalid
                        }
                        return false
                    }
                entry.Accessibility = entryAccessibility
                return content
            }
        }.Build()
    }

    private func Format(number float64) string -> current.Format?.Invoke(number)
    ?? number.ToString(locale)

    private func Parsed() float64? {
        if let parse = current.Parse {
            return parse(draft)
        }
        return Double.TryParse(
            draft,
            NumberStyles.Float | NumberStyles.AllowThousands,
            locale,
            out var result
        ) ? result: nil
    }

    private func Clamp(number float64) float64 -> Math.Clamp(
        number,
        current.Minimum ?? Double.MinValue,
        current.Maximum ?? Double.MaxValue
    )

    private func Changed(text string) {
        draft = text
        invalid = false
        editing = true
        Rebuild()
    }

    private func Commit() {
        if current.Disabled || current.ReadOnly {
            return
        }
        let parsed = Parsed()
        if parsed == nil || !Double.IsFinite(parsed) {
            invalid = true
            Rebuild()
            return
        }
        SetValue(parsed)
        InvokeInputCallback(current.OnCommit, value)
    }

    private func SetValue(number float64) {
        let next = Clamp(number)
        let changed = next != value
        value = next
        draft = Format(value)
        invalid = false
        editing = false
        if changed {
            InvokeInputCallback(current.OnChange, value)
        }
        Rebuild()
    }

    private func Step(direction float64, page bool = false) {
        if current.Disabled || current.ReadOnly {
            return
        }
        let parsed = Parsed()
        let start = parsed != nil && Double.IsFinite(parsed) ? parsed: value
        SetValue(start + direction * (page ? current.PageStep ?? ((current.Step ?? 1) * 10): current.Step ?? 1))
    }

    private func HandleKey(event KeyEvent) {
        if current.Disabled || current.ReadOnly || event.Modifiers.Ctrl || event.Modifiers.Alt || event.Modifiers.Super {
            return
        }
        if event.Key == Key.Up {
            Step(1)
        } else if event.Key == Key.Down {
            Step(-1)
        } else if event.Key == Key.PageUp {
            Step(1, true)
        } else if event.Key == Key.PageDown {
            Step(-1, true)
        } else {
            return
        }
        event.PreventDefault()
        event.StopPropagation()
    }

    private func SpinButton(name string, icon ControlIcon, direction float64) Blob {
        let theme = WidgetTheme.Read()
        let radius = Math.Max(0, theme.ControlRadius!! - theme.BorderWidth)
        let button = Button{
            Width: 26,
            Height: Percent(50),
            Padding: 0,
            BorderTopLeftRadius: rightToLeft && direction > 0 ? radius: 0,
            BorderBottomLeftRadius: rightToLeft && direction < 0 ? radius: 0,
            BorderTopRightRadius: !rightToLeft && direction > 0 ? radius: 0,
            BorderBottomRightRadius: !rightToLeft && direction < 0 ? radius: 0,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Disabled: current.Disabled || current.ReadOnly,
            Focusable: !current.Disabled && !current.ReadOnly,
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: name},
            FocusStyle: Style{BasedOn: theme.FocusStyle, OutlineOffset: -theme.FocusRingWidth},
            OnClick: () -> {
                Step(direction)
            },
            TransitionMs: theme.TransitionMs,
            TransitionEasing: Easing.EaseOut,
            TransitionProperties: theme.InteractionTransitions,
            DisabledStyle: Style{BackgroundColor: Color.Transparent},
            ControlIcons.Create(icon, 14, current.Disabled || current.ReadOnly ? theme.DisabledTextColor: theme.MutedTextColor)
        }
        theme.ApplyInteraction(button, InteractionFamily.Button)
        WidgetKeyBindings.BindActivation(button)
        return button
    }

    private func ScrubStart(event PointerEvent) {
        if current.Disabled || current.ReadOnly || event.Button != PointerButton.Primary {
            return
        }
        scrubbing = true
        scrubX = event.WindowPosition.X
        scrubValue = value
        event.Capture()
    }

    private func ScrubMove(event PointerEvent) {
        if scrubbing && !current.Disabled && !current.ReadOnly {
            let moved = (event.WindowPosition.X - scrubX) * (rightToLeft ? -1.0: 1.0)
            SetValue(scrubValue + Math.Truncate(moved / 8) * (current.Step ?? 1))
        }
    }

    private func ScrubEnd(event PointerEvent) {
        if !scrubbing {
            return
        }
        scrubbing = false
        event.ReleaseCapture()
        if !current.Disabled && !current.ReadOnly {
            InvokeInputCallback(current.OnCommit, value)
        }
    }
}
