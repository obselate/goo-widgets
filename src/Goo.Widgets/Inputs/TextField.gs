package Goo.Widgets

import Goo

/// A single-line text input with optional label, description, validation state, addons, and inline actions.
public data struct TextField {
    private var key string?
    private var handle ElementHandle?
    private var value string?
    private var defaultValue string?
    private var placeholder string?
    private var label string?
    private var description string?
    private var error string?
    private var required bool
    private var invalid bool
    private var password bool
    private var revealPassword bool
    private var peekPassword bool
    private var clearable bool
    private var maxLength int32?
    private var leading Blob?
    private var trailing Blob?
    private var prefixAddon Blob?
    private var suffixAddon Blob?
    private var inputOptions TextInputOptions?
    private var contentDirection Direction?
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var onChange Callback[string]
    private var onSubmit Callback[string]
    private var onCommit Callback[string]
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var entryStyle Style?

    /// Creates an empty uncontrolled text field.
    public init() { }

    /// Creates a text field with an optional controlled value, change callback, and placeholder.
    public init(value string?, onChange Callback[string] = default(Callback[string]), placeholder string? = nil) {
        this.value = value
        this.onChange = onChange
        this.placeholder = placeholder
    }

    /// Gets the reconciliation key for the mounted text field cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the inner text entry.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled text value. Nil makes the field uncontrolled.
    public prop Value string? {
        get -> value;
        init -> this.value = value
    }
    /// Gets the initial text used when mounting an uncontrolled text field.
    public prop DefaultValue string? {
        get -> defaultValue;
        init -> defaultValue = value
    }
    /// Gets placeholder text shown when the field is empty.
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
    }
    /// Gets the visible field label. Nil omits the label.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets supporting text linked to the entry. Nil omits it.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets validation error text shown with alert semantics. Nil omits it.
    public prop Error string? {
        get -> error;
        init -> error = value
    }
    /// Gets whether the field is marked required visually and semantically.
    public prop Required bool {
        get -> required;
        init -> required = value
    }
    /// Gets whether the field renders in an invalid state.
    public prop Invalid bool {
        get -> invalid;
        init -> invalid = value
    }
    /// Gets whether input text is masked as a password.
    public prop Password bool {
        get -> password;
        init -> password = value
    }
    /// Gets whether a password visibility toggle button is shown when Password is true.
    public prop RevealPassword bool {
        get -> revealPassword;
        init -> revealPassword = value
    }
    /// Gets whether a press-and-hold password peek button is shown when Password is true.
    public prop PeekPassword bool {
        get -> peekPassword;
        init -> peekPassword = value
    }
    /// Gets whether a clear button is shown while the field is nonempty and editable.
    public prop Clearable bool {
        get -> clearable;
        init -> clearable = value
    }
    /// Gets an optional soft character limit displayed as a counter.
    public prop MaxLength int32? {
        get -> maxLength;
        init -> maxLength = value
    }
    /// Gets optional content rendered inside the field frame before the entry.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets optional content rendered inside the field frame after the entry.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets optional attached addon content shown at the start of the field frame.
    public prop PrefixAddon Blob? {
        get -> prefixAddon;
        init -> prefixAddon = value
    }
    /// Gets optional attached addon content shown at the end of the field frame.
    public prop SuffixAddon Blob? {
        get -> suffixAddon;
        init -> suffixAddon = value
    }
    /// Gets optional software keyboard and autofill hints.
    public prop InputOptions TextInputOptions? {
        get -> inputOptions;
        init -> inputOptions = value
    }
    /// Gets the explicit layout direction for the entry and framed addons.
    public prop ContentDirection Direction? {
        get -> contentDirection;
        init -> contentDirection = value
    }
    /// Gets the control height and padding density.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether editing is disabled while preserving focus and selection.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether the field rejects all user interaction.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the callback invoked when the text changes.
    public prop OnChange Callback[string] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the callback invoked when the entry is submitted with Enter.
    public prop OnSubmit Callback[string] {
        get -> onSubmit;
        init -> onSubmit = value
    }
    /// Gets the callback invoked when the entry is submitted or loses focus.
    public prop OnCommit Callback[string] {
        get -> onCommit;
        init -> onCommit = value
    }
    /// Gets the accessible name override. Nil falls back to Label, then Placeholder.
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
    /// Gets an optional style override applied through BasedOn on the inner text entry.
    public prop EntryStyle Style? {
        get -> entryStyle;
        init -> entryStyle = value
    }

    /// Mounts a stateful text field cell for these props.
    public func Build() Blob -> Cell.Mount[TextField, TextFieldCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget TextField) Blob -> widget.Build()
}

internal class TextFieldCell : Cell[TextField] {
    private var hasFocus bool
    private var revealed bool
    private var peeking bool
    private var uncontrolledText string = ""
    private var initialized bool
    private var clearEpoch int32
    private let internalHandle ElementHandle = ElementHandle()
    private let labelHandle ElementHandle = ElementHandle()
    private let descHandle ElementHandle = ElementHandle()
    private let errHandle ElementHandle = ElementHandle()

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        if !initialized {
            initialized = true
            uncontrolledText = props.Value ?? props.DefaultValue ?? ""
        }

        let currentText = props.Value ?? uncontrolledText
        var overLimit = false
        if let maxLen = props.MaxLength {
            overLimit = currentText.Length > maxLen
        }
        let isInvalid = props.Invalid || props.Error != nil || overLimit
        let effectiveHandle = props.Handle ?? internalHandle
        let framed = props.Leading != nil || props.Trailing != nil || props.PrefixAddon != nil
        ||
            props.SuffixAddon != nil ||
            props.Clearable ||
            (props.Password && (props.RevealPassword || props.PeekPassword))
        let hasWrapper = props.Label != nil || props.Description != nil || props.Error != nil || props.MaxLength != nil

        let relations = AccessibilityRelationships{
            LabelledBy: props.Label != nil ? []ElementHandle{labelHandle} : []ElementHandle{},
            DescribedBy: props.Description != nil
            ? (props.Error != nil ? []ElementHandle{descHandle, errHandle} : []ElementHandle{descHandle})
            : (props.Error != nil ? []ElementHandle{errHandle} : []ElementHandle{}),
            ErrorMessage: isInvalid && props.Error != nil ? []ElementHandle{errHandle} : []ElementHandle{},
        }

        let entry = TextEntry{
            Key: clearEpoch == 0 ? "entry" : "entry-${clearEpoch}",
            Handle: effectiveHandle,
            Value: props.Value,
            DefaultValue: props.Value == nil ? (clearEpoch > 0 ? "" : props.DefaultValue) : nil,
            Placeholder: props.Placeholder ?? "",
            Password: props.Password && !revealed && !peeking,
            ReadOnly: props.ReadOnly,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            InputOptions: props.InputOptions,
            Direction: props.ContentDirection,
            DefaultStyle: tokens.TextEntryDefault(isInvalid),
            OnChange: props.Disabled ? Callback[string].Empty : Callback[string]((text string) -> onEntryChange(text)),
            OnSubmit: props.Disabled ? Callback[string].Empty : Callback[string]((text string) -> onEntrySubmit(text)),
            OnFocus: (_ FocusEvent) -> onFocus(),
            OnBlur: (_ FocusEvent) -> onBlur(),
            Accessibility: Accessibility{
                Role: AccessibilityRole.TextInput,
                Name: props.AccessibilityName ?? props.Label ?? props.Placeholder ?? "",
                Invalid: isInvalid,
                Required: props.Required,
                ReadOnly: props.ReadOnly,
                Relationships: relations,
            },
        }

        if framed {
            entry.BasedOn = tokens.EmbeddedEntryReset(props.Density)
            if let es = props.EntryStyle {
                entry.BasedOn = es
            }
        } else {
            if props.Density != Density.Standard {
                entry.BasedOn = tokens.EntryDensityLayout(props.Density)
            }
            if isInvalid {
                entry.BasedOn = tokens.InvalidFieldOverride
            }
            if !hasWrapper {
                entry.Class = props.Class
                if let s = props.Style {
                    entry.BasedOn = s
                }
            }
            if let es = props.EntryStyle {
                entry.BasedOn = es
            }
        }

        let control Blob = if framed {
            let frame = Row{
                DefaultStyle: tokens.FieldFrameDefault(hasFocus, isInvalid, props.Disabled),
                Height: tokens.ControlHeightFor(props.Density),
                Direction: props.ContentDirection,
            }
            if let addon = props.PrefixAddon {
                frame.Add(Container{DefaultStyle: tokens.FieldAddonDefault, addon})
            }
            if let leading = props.Leading {
                frame.Add(
                    Container{
                        Height: Length.Percent(100.0),
                        PaddingStart: tokens.ControlPaddingFor(props.Density),
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                        FlexShrink: 0.0,
                        leading,
                    }
                )
            }
            frame.Add(entry)
            if let trailing = props.Trailing {
                frame.Add(
                    Container{
                        Height: Length.Percent(100.0),
                        PaddingEnd: tokens.ControlPaddingFor(props.Density),
                        AlignItems: AlignItems.Center,
                        JustifyContent: JustifyContent.Center,
                        FlexShrink: 0.0,
                        trailing,
                    }
                )
            }
            if props.Clearable && !props.Disabled && !props.ReadOnly && currentText.Length > 0 {
                frame.Add(
                    Button{
                        Key: "clear",
                        DefaultStyle: tokens.FieldInlineButtonDefault,
                        Class: "ghost",
                        BasedOn: tokens.FieldInlineButtonLayout,
                        TabStop: false,
                        Cursor: Cursor.Pointer,
                        OnClick: () -> clear(),
                        Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Clear"},
                        ControlGlyphs.Icon(ControlGlyphs.Close, 14.0),
                    }
                )
            }
            if props.Password && props.PeekPassword && !props.Disabled {
                frame.Add(
                    Button{
                        Key: "peek",
                        DefaultStyle: tokens.FieldInlineButtonDefault,
                        Class: "ghost",
                        BasedOn: tokens.FieldInlineButtonLayout,
                        TabStop: false,
                        Cursor: Cursor.Pointer,
                        OnPointerDown: (_ PointerEvent) -> startPeek(),
                        OnPointerUp: (_ PointerEvent) -> stopPeek(),
                        OnPointerCancel: (_ PointerEvent) -> stopPeek(),
                        OnPointerLeave: (_ PointerEvent) -> stopPeek(),
                        OnBlur: (_ FocusEvent) -> stopPeek(),
                        OnKeyDown: (e KeyEvent) -> handlePeekKeyDown(e),
                        OnKeyUp: (e KeyEvent) -> handlePeekKeyUp(e),
                        Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Hold to peek password",},
                        ControlGlyphs.Icon(peeking ? ControlGlyphs.EyeOff : ControlGlyphs.Eye, 14.0),
                    }
                )
            } else if props.Password && props.RevealPassword && !props.Disabled {
                frame.Add(
                    Button{
                        Key: "reveal",
                        DefaultStyle: tokens.FieldInlineButtonDefault,
                        Class: "ghost",
                        BasedOn: tokens.FieldInlineButtonLayout,
                        TabStop: false,
                        Cursor: Cursor.Pointer,
                        OnClick: () -> toggleReveal(),
                        Accessibility: Accessibility{
                            Role: AccessibilityRole.Button,
                            Name: revealed ? "Hide password" : "Show password",
                        },
                        ControlGlyphs.Icon(revealed ? ControlGlyphs.EyeOff : ControlGlyphs.Eye, 14.0),
                    }
                )
            }
            if let addon = props.SuffixAddon {
                frame.Add(Container{DefaultStyle: tokens.FieldAddonDefault, addon})
            }
            if !hasWrapper {
                frame.Class = props.Class
                if let s = props.Style {
                    frame.BasedOn = s
                }
            }
            frame
        } else {
            entry
        }

        if !hasWrapper {
            return control
        }

        let root = Column{DefaultStyle: tokens.FormFieldDefault, Class: props.Class, BasedOn: props.Style,}

        if let labelText = props.Label {
            let focusTarget = effectiveHandle
            root.Add(
                Text{
                    Key: "label",
                    Handle: labelHandle,
                    Content: props.Required ? "${labelText} *" : labelText,
                    DefaultStyle: tokens.FieldLabelDefault,
                    OnClick: () -> {
                        let _ = focusTarget.Focus()
                    },
                }
            )
        }

        root.Add(control)

        if let maxLen = props.MaxLength {
            let counterText = "${currentText.Length} / ${maxLen}"
            root.Add(
                Text{
                    Key: "counter",
                    Content: counterText,
                    DefaultStyle: overLimit ? tokens.ErrorTextDefault : tokens.MutedTextDefault,
                    Class: overLimit ? nil : "muted",
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.Text,
                        Name: counterText,
                        Live: AccessibilityLive.Polite,
                    },
                }
            )
        }

        if let descText = props.Description {
            root.Add(
                Text{
                    Key: "description",
                    Handle: descHandle,
                    Content: descText,
                    DefaultStyle: tokens.MutedTextDefault,
                    Class: "muted",
                }
            )
        }

        if let errText = props.Error {
            root.Add(
                Text{
                    Key: "error",
                    Handle: errHandle,
                    Content: errText,
                    DefaultStyle: tokens.ErrorTextDefault,
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.Alert,
                        Name: errText,
                        Live: AccessibilityLive.Polite,
                    },
                }
            )
        }

        return root
    }

    private func onEntryChange(text string) {
        uncontrolledText = text
        Props.OnChange.Invoke(text)
    }

    private func onEntrySubmit(text string) {
        uncontrolledText = text
        Props.OnSubmit.Invoke(text)
        Props.OnCommit.Invoke(text)
    }

    private func onFocus() {
        hasFocus = true
    }

    private func onBlur() {
        hasFocus = false
        Props.OnCommit.Invoke(Props.Value ?? uncontrolledText)
    }

    private func clear() {
        uncontrolledText = ""
        if Props.Value == nil {
            clearEpoch++
        }
        Props.OnChange.Invoke("")
        let focusTarget = Props.Handle ?? internalHandle
        focusTarget.Focus()
    }

    private func toggleReveal() {
        revealed = !revealed
    }

    private func startPeek() {
        if !peeking {
            peeking = true
            Rebuild()
        }
    }

    private func stopPeek() {
        if peeking {
            peeking = false
            Rebuild()
        }
    }

    private func handlePeekKeyDown(e KeyEvent) bool {
        if e.Key == Key.Space || e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            startPeek()
            e.PreventDefault()
            e.StopPropagation()
            return true
        }
        return false
    }

    private func handlePeekKeyUp(e KeyEvent) bool {
        if e.Key == Key.Space || e.Key == Key.Enter || e.Key == Key.KeypadEnter {
            stopPeek()
            e.PreventDefault()
            e.StopPropagation()
            return true
        }
        return false
    }
}
