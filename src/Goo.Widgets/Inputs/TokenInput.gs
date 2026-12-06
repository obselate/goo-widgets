package Goo.Widgets.Inputs

import Goo
import Goo.Widgets
import Goo.Widgets.Data
import System
import System.Collections.Generic

/// Controlled token values. Invalid values remain visible and removable.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
/// Root configuration targets the returned outermost layout element.
public data struct TokenInputInput {
    /// Controlled token strings in display order. Nil supplies an empty array.
    var Value[]?string
    /// Receives a new token array after addition or removal. Nil ignores the request.
    var OnChange Action[[]string]?
    /// Tests each token for valid presentation. Nil accepts all tokens. Invalid tokens remain visible and removable.
    /// Hosts must not change state in this callback.
    var Validate Func[string, bool]?
    /// Suggested token strings. Nil supplies no suggestions.
    var Suggestions[]?string
    /// Characters that split and commit the draft. Nil uses comma, semicolon, and newline.
    var Separators string?
    /// Hint shown while the entry is empty. Nil uses the widget default text.
    var Placeholder string?
    /// Accessible name override. Nil uses the widget label or localized default.
    var AccessibilityName string?
    /// Rejects user interaction and applies disabled presentation. False permits interaction.
    var Disabled bool
    /// Preserves focus, selection and copy while preventing token edits and suggestions.
    var ReadOnly bool
    /// Root layout width. Nil uses 360 logical pixels.
    var Width Length?
    /// Configures the fresh entry before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Handle, OnKeyDown, ReadOnly.
    var ConfigureEntry Action[TokenInputInput, TextEntry]?
    /// Configures the fresh root before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Key.
    var ConfigureRoot Action[TokenInputInput, Container]?
}

/// A wrapping token field with separator commits and two-step Backspace removal.
public open class TokenInput : Cell[TokenInputInput] {
    private var current TokenInputInput
    private var draft string = ""
    private var selected int32 = -1
    private let editor ElementHandle = ElementHandle()
    private var focused bool

    protected override func Build(input TokenInputInput) Blob {
        current = input
        let theme = WidgetTheme.Read()
        let defaultWidth Length = 360
        let values = input.Value ?? []string{}
        if selected >= values.Length {
            selected = -1
        }
        var root = Container{Width: input.Width ?? defaultWidth, MinWidth: 0, Gap: theme.ControlGap / 2,}
        if let configure = input.ConfigureRoot {
            let originalKey = root.Key
            configure.Invoke(input, root)
            if root.Key != originalKey {
                throw InvalidOperationException("TokenInput owns Key; configure TokenInputInput instead of changing it in ConfigureRoot")
            }
        }
        let frame = Container{
            BasedOn: focused && !input.Disabled ? theme.FieldFocusStyle: nil,
            Key: "frame",
            MinWidth: 0,
            Padding: theme.ControlPadding / 3,
            Gap: theme.ControlGap / 2,
            FlexDirection: FlexDirection.Row,
            FlexWrap: FlexWrap.Wrap,
            AlignItems: AlignItems.Center,
            BorderWidth: theme.BorderWidth,
            BorderRadius: theme.ControlRadius!!,
            BorderColor: theme.InputBorderColor,
            BackgroundColor: input.Disabled ? theme.SunkenColor: theme.FieldColor,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: input.AccessibilityName ?? theme.Text("Tokens")},
        }
        for index in 0 ... values.Length {
            frame.Children.Add(
                Cell.Mount[TokenChipInput, TokenChip](
                    "token-" + index.ToString(),
                    TokenChipInput{
                        Owner: this,
                        Position: index,
                        Label: values[index],
                        Selected: selected == index,
                        Invalid: !(input.Validate?.Invoke(values[index]) ?? true),
                        Disabled: input.Disabled,
                        ReadOnly: input.ReadOnly,
                    }
                )
            )
        }
        let entry = TextEntry{
            Key: "entry",
            Value: draft,
            Controlled: true,
            Placeholder: input.Placeholder ?? theme.Text("Add a token"),
            PlaceholderColor: theme.PlaceholderColor,
            Height: theme.ControlHeight - 8,
            Padding: 4,
            BackgroundColor: Color.Transparent,
            Color: theme.TextColor,
            SelectionColor: theme.AccentColor.WithAlpha(0.35),
            Cursor: Cursor.Text,
            FontFamily: theme.FontFamily,
            FontSize: theme.FontSize,
            FontWeight: theme.FontWeight,
            OnChange: Changed,
            OnSubmit: value -> Commit(value),
        }
        if let configure = input.ConfigureEntry {
            let originalHandle = entry.Handle
            let originalOnKeyDown = entry.OnKeyDown
            let originalReadOnly = entry.ReadOnly
            configure.Invoke(input, entry)
            if entry.Handle != originalHandle {
                throw InvalidOperationException("TokenInput owns Handle; configure TokenInputInput instead of changing it in ConfigureEntry")
            }
            if entry.OnKeyDown != originalOnKeyDown {
                throw InvalidOperationException("TokenInput owns OnKeyDown; configure TokenInputInput instead of changing it in ConfigureEntry")
            }
            if entry.ReadOnly != originalReadOnly {
                throw InvalidOperationException("TokenInput owns ReadOnly; set TokenInputInput.ReadOnly instead of changing it in ConfigureEntry")
            }
        }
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
        entry.Handle = editor
        entry.Disabled = input.Disabled
        entry.ReadOnly = input.ReadOnly
        entry.Focusable = !input.Disabled
        entry.OnKeyDown = KeyDown
        let entryAccessibility = if let configured = entry.Accessibility { Accessibility{...configured} } else { Accessibility{} }
        entryAccessibility.Role = AccessibilityRole.TextInput
        entryAccessibility.Name = input.AccessibilityName ?? theme.Text("Tokens")
        entryAccessibility.ReadOnly = input.ReadOnly
        entry.Accessibility = entryAccessibility
        frame.Children.Add(
            Cell.Mount[TouchTextEditingInput, TouchTextEditing](
                "editor",
                TouchTextEditingInput{
                    Content: Container{FlexGrow: 1, MinWidth: 100, entry},
                    Editor: editor,
                    RootStyle: Style{FlexGrow: 1, MinWidth: 100},
                }
            )
        )
        root.Children.Add(frame)
        if !input.Disabled && !input.ReadOnly && draft.Length > 0 {
            let items = input.Suggestions ?? []string{}
            let matches = List[int32]()
            for index in 0 ... items.Length {
                if items[index].IndexOf(draft, StringComparison.OrdinalIgnoreCase) >= 0 {
                    matches.Add(index)
                }
            }
            let key((int32) -> string) = (index int32) -> items[index] + "\0" + index.ToString()
            let build((int32) -> Blob) = (index int32) -> {
                let value = items[index]
                let action = Button{
                    Height: theme.ControlHeight,
                    Padding: 6,
                    TransitionMs: theme.TransitionMs,
                    TransitionEasing: Easing.EaseOut,
                    TransitionProperties: theme.InteractionTransitions,
                    Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: theme.Text("Add {0}", value)},
                    OnClick: () -> {
                        Commit(value)
                        editor.Focus()
                    },
                    Text{Content: value, Color: theme.TextColor},
                }
                theme.ApplyInteraction(action, InteractionFamily.Button)
                WidgetKeyBindings.BindActivation(action)
                return action
            }
            let suggestions = VirtualRows[int32](
                matches, theme.ControlHeight, key, build, followEnd: false, version: nil, state: nil
            )
            suggestions.Key = "suggestions"
            suggestions.Gap = 2
            suggestions.Height = Math.Min(240.0, matches.Count * (theme.ControlHeight + 2))
            root.Children.Add(suggestions)
        }
        return root
    }

    private func Changed(value string) {
        if current.Disabled || current.ReadOnly {
            return
        }
        selected = -1
        let separators = (current.Separators ?? ",;\n").ToCharArray()
        if value.IndexOfAny(separators) >= 0 {
            Commit(value)
        } else {
            draft = value
            Rebuild()
        }
    }

    private func Commit(value string) {
        if current.Disabled || current.ReadOnly {
            return
        }
        let tokens = List[string](current.Value ?? []string{})
        for part in value.Split((current.Separators ?? ",;\n").ToCharArray(), StringSplitOptions.RemoveEmptyEntries) {
            let token = part.Trim()
            if token.Length > 0 {
                tokens.Add(token)
            }
        }
        draft = ""
        selected = -1
        if tokens.Count != (current.Value?.Length ?? 0) {
            if let callback = current.OnChange {
                InvokeInputCallback(callback, tokens.ToArray())
            }
        }
        Rebuild()
    }

    internal func Select(index int32) {
        selected = index
        editor.Focus()
        Rebuild()
    }

    internal func Remove(index int32) {
        if current.Disabled || current.ReadOnly {
            return
        }
        let tokens = List[string](current.Value ?? []string{})
        if index < 0 || index >= tokens.Count {
            return
        }
        tokens.RemoveAt(index)
        selected = -1
        if let callback = current.OnChange {
            InvokeInputCallback(callback, tokens.ToArray())
        }
        editor.Focus()
        Rebuild()
    }

    private func KeyDown(event KeyEvent) {
        if current.Disabled || current.ReadOnly {
            return
        }
        if event.Key == Key.Backspace && draft.Length == 0 && (current.Value?.Length ?? 0) > 0 {
            event.PreventDefault()
            event.StopPropagation()
            if selected >= 0 {
                Remove(selected)
            } else {
                selected = current.Value!!.Length - 1
                Rebuild()
            }
        } else if event.Key == Key.Escape || event.Key == Key.Left || event.Key == Key.Right {
            selected = -1
            Rebuild()
        }
    }
}

internal data struct TokenChipInput {
    internal var Owner TokenInput
    internal var Position int32
    internal var Label string
    internal var Selected bool
    internal var Invalid bool
    internal var Disabled bool
    internal var ReadOnly bool
}

internal class TokenChip : Cell[TokenChipInput] {
    private var current TokenChipInput
    private let activate Action
    private let remove Action

    public init() {
        activate = () -> current.Owner.Select(current.Position)
        remove = () -> current.Owner.Remove(current.Position)
    }

    protected override func Build(input TokenChipInput) Blob {
        current = input
        return Chip{
            Label: input.Label,
            Selected: input.Selected,
            Invalid: input.Invalid,
            Disabled: input.Disabled,
            Height: WidgetTheme.Read().ControlHeight - 8,
            PaddingHorizontal: 8,
            OnClick: activate,
            OnRemove: input.ReadOnly ? nil: remove,
        }.Build()
    }
}
