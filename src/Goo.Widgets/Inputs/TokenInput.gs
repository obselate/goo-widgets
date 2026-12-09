package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays a wrapping token input field with separator commits, two-step Backspace removal, and fuzzy suggestions.
public data struct TokenInput {
    private var key string?
    private var handle ElementHandle?
    private var value IReadOnlyList[string]?
    private var onChange Callback[IReadOnlyList[string]]
    private var suggestions IReadOnlyList[string]?
    private var validate Func[string, bool]?
    private var separators string?
    private var placeholder string?
    private var label string?
    private var description string?
    private var error string?
    private var density Density
    private var readOnly bool
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var entryStyle Style?

    /// Creates an empty token input.
    public init() { }

    /// Creates a token input with controlled token values, an optional change callback, and an optional placeholder.
    public init(
        value IReadOnlyList[string]?,
        onChange Callback[IReadOnlyList[string]] = default(Callback[IReadOnlyList[string]]),
        placeholder string? = nil
    ) {
        this.value = value
        this.onChange = onChange
        this.placeholder = placeholder
    }

    /// Gets the reconciliation key for the mounted token input cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the embedded text entry.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled list of token strings in display order.
    public prop Value IReadOnlyList[string]? {
        get -> value;
        init -> this.value = value
    }
    /// Gets the callback invoked with the updated token list after adding or removing tokens.
    public prop OnChange Callback[IReadOnlyList[string]] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets optional candidate suggestions ranked against the current draft.
    public prop Suggestions IReadOnlyList[string]? {
        get -> suggestions;
        init -> suggestions = value
    }
    /// Gets an optional predicate used to style invalid tokens with danger tone.
    public prop Validate Func[string, bool]? {
        get -> validate;
        init -> validate = value
    }
    /// Gets the separator characters that split and commit draft text. Nil uses comma, semicolon, and newline.
    public prop Separators string? {
        get -> separators;
        init -> separators = value
    }
    /// Gets the placeholder shown when the draft entry is empty.
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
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
    /// Gets the control height and chip density preset.
    public prop Density Density {
        get -> density;
        init -> density = value
    }
    /// Gets whether token edits and suggestions are prevented while retaining focus and selection.
    public prop ReadOnly bool {
        get -> readOnly;
        init -> readOnly = value
    }
    /// Gets whether user interaction is rejected and disabled styling is applied.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets the accessible name override for the token group and entry.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the root column.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root column.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through BasedOn on the embedded text entry.
    public prop EntryStyle Style? {
        get -> entryStyle;
        init -> entryStyle = value
    }

    /// Mounts a stateful token input cell for these props.
    public func Build() Blob -> Cell.Mount[TokenInput, TokenInputCell](this, Key)

    /// Converts a TokenInput directly into a Goo Blob tree.
    public func operator implicit(widget TokenInput) Blob -> widget.Build()
}

internal class TokenInputCell : Cell[TokenInput] {
    private var draft string = ""
    private var selected int32 = -1
    private var focused bool
    private var suggestionVersion int64
    private let internalHandle ElementHandle = ElementHandle()
    private let labelHandle ElementHandle = ElementHandle()
    private let descriptionHandle ElementHandle = ElementHandle()
    private let errorHandle ElementHandle = ElementHandle()

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let effectiveHandle = props.Handle ?? internalHandle
        let values = props.Value ?? []string{}
        if selected >= values.Count {
            selected = -1
        }
        let a11yName = props.AccessibilityName ?? props.Label ?? "Tokens"
        let hasError = props.Error != nil

        let frame = Row{
            Key: "frame",
            DefaultStyle: tokens.TokenFrameDefault(focused, hasError, props.Disabled),
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: a11yName},
        }

        for i in 0 ... values.Count {
            let tokenIndex = i
            let tokenText = values[tokenIndex]
            let valid = props.Validate?.Invoke(tokenText) ?? true
            frame.Add(
                Chip{
                    Key: "token-${tokenIndex}",
                    Label: tokenText,
                    Tone: valid ? Tone.Neutral : Tone.Danger,
                    Selected: selected == tokenIndex,
                    Disabled: props.Disabled,
                    Style: tokens.TokenChipLayout(props.Density),
                    OnClick: props.Disabled ? Callback.Empty : Callback(() -> selectToken(tokenIndex)),
                    OnRemove: props.Disabled || props.ReadOnly
                    ? Callback.Empty
                    : Callback(() -> removeToken(tokenIndex)),
                    RemoveLabel: "Remove ${tokenText}",
                }.Build()
            )
        }

        let entryAccessibility = Accessibility{
            Role: AccessibilityRole.TextInput,
            Name: a11yName,
            Invalid: hasError,
            ReadOnly: props.ReadOnly,
        }
        if props.Label != nil || props.Description != nil || props.Error != nil {
            entryAccessibility.Relationships = AccessibilityRelationships{
                LabelledBy: props.Label != nil ? []ElementHandle{labelHandle} : []ElementHandle{},
                DescribedBy: props.Description != nil ? []ElementHandle{descriptionHandle} : []ElementHandle{},
                ErrorMessage: props.Error != nil ? []ElementHandle{errorHandle} : []ElementHandle{},
            }
        }

        let entry = TextEntry{
            Key: "entry",
            Handle: effectiveHandle,
            Value: draft,
            Placeholder: props.Placeholder ?? "Add a token",
            DefaultStyle: tokens.TextEntryDefault(hasError),
            BasedOn: tokens.EmbeddedEntryReset(props.Density),
            MinWidth: 96.0,
            Height: Math.Max(22.0, tokens.ControlHeightFor(props.Density) - 8.0),
            Disabled: props.Disabled,
            ReadOnly: props.ReadOnly,
            Focusable: !props.Disabled,
            OnChange: (text string) -> changed(text),
            OnSubmit: (text string) -> commit(text),
            OnFocus: (e FocusEvent) -> onFocus(),
            OnBlur: (e FocusEvent) -> onBlur(),
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            Accessibility: entryAccessibility,
        }
        if let es = props.EntryStyle {
            entry.BasedOn = es
        }
        frame.Add(entry)

        let root = Column{DefaultStyle: tokens.FormFieldDefault, Class: props.Class, BasedOn: props.Style,}
        if let labelText = props.Label {
            root.Add(
                Text{
                    Key: "label",
                    Handle: labelHandle,
                    Content: labelText,
                    DefaultStyle: tokens.FieldLabelDefault,
                    OnClick: () -> {
                        let _ = effectiveHandle.Focus()
                    },
                }
            )
        }
        root.Add(frame)

        if !props.Disabled && !props.ReadOnly && draft.Length > 0 {
            if let suggestions = props.Suggestions {
                let ranked = FuzzyMatch.Rank[string](suggestions, draft, (item string) -> item)
                if ranked.Length > 0 {
                    let rowHeight = tokens.ControlHeightFor(props.Density)
                    let source = FixedRowVirtualSource(
                        ranked.Length,
                        rowHeight,
                        suggestionVersion,
                        (index int32) -> "${ranked[index].Order}:${ranked[index].Item}",
                        (index int32) -> {
                            let candidate = ranked[index].Item
                            return Button{
                                DefaultStyle: tokens.SuggestionRowDefault,
                                Class: "row",
                                BasedOn: tokens.SuggestionRowLayout,
                                Height: rowHeight,
                                Cursor: Cursor.Pointer,
                                Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Add ${candidate}",},
                                OnClick: () -> {
                                    commit(candidate)
                                    let _ = effectiveHandle.Focus()
                                },
                                Text{
                                    Content: candidate,
                                    TextWrap: TextWrap.NoWrap,
                                    TextTrimming: TextTrimming.Ellipsis,
                                    MinWidth: 0.0,
                                    FlexShrink: 1.0,
                                },
                            }
                        }
                    )
                    root.Add(
                        Virtual{
                            Source: source,
                            Key: "suggestions",
                            DefaultStyle: tokens.SuggestionListDefault,
                            Height: Math.Min(200.0, float64(ranked.Length) * rowHeight),
                        }
                    )
                }
            }
        }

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

    private func changed(text string) {
        if Props.Disabled || Props.ReadOnly {
            SkipRebuild()
            return
        }
        selected = -1
        let separators = (Props.Separators ?? ",;\n").ToCharArray()
        if text.IndexOfAny(separators) >= 0 {
            commit(text)
        } else {
            draft = text
            suggestionVersion++
        }
    }

    private func commit(text string) {
        if Props.Disabled || Props.ReadOnly {
            return
        }
        let existing = Props.Value ?? []string{}
        let next = List[string](existing)
        let separators = (Props.Separators ?? ",;\n").ToCharArray()
        for part in text.Split(separators, StringSplitOptions.RemoveEmptyEntries) {
            let token = part.Trim()
            if token.Length > 0 {
                next.Add(token)
            }
        }
        draft = ""
        selected = -1
        suggestionVersion++
        if next.Count != existing.Count {
            Props.OnChange.Invoke(next.ToArray())
        }
        Rebuild()
    }

    private func selectToken(index int32) {
        if Props.Disabled {
            SkipRebuild()
            return
        }
        selected = index
        (Props.Handle ?? internalHandle).Focus()
    }

    private func removeToken(index int32) {
        if Props.Disabled || Props.ReadOnly {
            SkipRebuild()
            return
        }
        let existing = Props.Value ?? []string{}
        if index < 0 || index >= existing.Count {
            SkipRebuild()
            return
        }
        let next = List[string](existing)
        next.RemoveAt(index)
        selected = -1
        Props.OnChange.Invoke(next.ToArray())
        (Props.Handle ?? internalHandle).Focus()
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

    private func handleKeyDown(e KeyEvent) bool {
        let values = Props.Value ?? []string{}
        if !Props.Disabled && !Props.ReadOnly && e.Key == Key.Backspace && draft.Length == 0 && values.Count > 0 {
            if selected >= 0 {
                removeToken(selected)
            } else {
                selected = values.Count - 1
                Rebuild()
            }
            e.PreventDefault()
            e.StopPropagation()
            return true
        }
        if e.Key == Key.Escape || e.Key == Key.Left || e.Key == Key.Right {
            if selected >= 0 {
                selected = -1
                Rebuild()
            }
            return false
        }
        return false
    }
}
