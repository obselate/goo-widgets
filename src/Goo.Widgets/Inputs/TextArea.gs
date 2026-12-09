package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// A multiline text editor field with optional label, description, validation state, auto-growth, and controller support.
public data struct TextArea {
    private var key string?
    private var handle ElementHandle?
    private var value string?
    private var controller TextEditorController?
    private var layers IReadOnlyList[TextPresentationLayer]?
    private var placeholder string?
    private var label string?
    private var description string?
    private var error string?
    private var required bool
    private var invalid bool
    private var minimumRows int32?
    private var maximumRows int32?
    private var maxLength int32?
    private var wrap TextWrap?
    private var acceptsTab bool
    private var submitOnEnter bool
    private var inputOptions TextInputOptions?
    private var readOnly bool
    private var disabled bool
    private var onChange Callback[string]
    private var onSubmit Callback[string]
    private var onCancel Callback
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var editorStyle Style?

    /// Creates an empty text area.
    public init() { }

    /// Creates a text area with an optional controlled value, change callback, and placeholder.
    public init(value string?, onChange Callback[string] = default(Callback[string]), placeholder string? = nil) {
        this.value = value
        this.onChange = onChange
        this.placeholder = placeholder
    }

    /// Gets the reconciliation key for the mounted text area cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the inner text editor.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the controlled document text. Nil preserves an external or owned controller's document.
    public prop Value string? {
        get -> value;
        init -> this.value = value
    }
    /// Gets an optional external text editor controller, fixed for one mounted identity and caller-owned.
    public prop Controller TextEditorController? {
        get -> controller;
        init -> controller = value
    }
    /// Gets optional presentation layers attached to the editor document.
    public prop Layers IReadOnlyList[TextPresentationLayer]? {
        get -> layers;
        init -> layers = value
    }
    /// Gets placeholder text shown when the document is empty.
    public prop Placeholder string? {
        get -> placeholder;
        init -> placeholder = value
    }
    /// Gets the visible field label. Nil omits the label.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets supporting text linked to the editor. Nil omits it.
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
    /// Gets the minimum visible row count. Nil defaults to 3.
    public prop MinimumRows int32? {
        get -> minimumRows;
        init -> minimumRows = value
    }
    /// Gets the maximum visible row count for automatic growth. Nil keeps a fixed height.
    public prop MaximumRows int32? {
        get -> maximumRows;
        init -> maximumRows = value
    }
    /// Gets an optional soft character limit displayed as a counter.
    public prop MaxLength int32? {
        get -> maxLength;
        init -> maxLength = value
    }
    /// Gets the text wrapping mode. Nil defaults to Wrap.
    public prop Wrap TextWrap? {
        get -> wrap;
        init -> wrap = value
    }
    /// Gets whether Tab and Shift+Tab edit indentation instead of moving focus.
    public prop AcceptsTab bool {
        get -> acceptsTab;
        init -> acceptsTab = value
    }
    /// Gets whether unmodified Enter invokes OnSubmit instead of inserting a newline.
    public prop SubmitOnEnter bool {
        get -> submitOnEnter;
        init -> submitOnEnter = value
    }
    /// Gets optional software keyboard and autofill hints.
    public prop InputOptions TextInputOptions? {
        get -> inputOptions;
        init -> inputOptions = value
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
    /// Gets the callback invoked when the document text changes.
    public prop OnChange Callback[string] {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets the callback invoked on Enter when SubmitOnEnter is enabled.
    public prop OnSubmit Callback[string] {
        get -> onSubmit;
        init -> onSubmit = value
    }
    /// Gets the callback invoked when Escape is pressed outside an active composition.
    public prop OnCancel Callback {
        get -> onCancel;
        init -> onCancel = value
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
    /// Gets an optional style override applied through BasedOn on the inner text editor.
    public prop EditorStyle Style? {
        get -> editorStyle;
        init -> editorStyle = value
    }

    /// Mounts a stateful text area cell for these props.
    public func Build() Blob -> Cell.Mount[TextArea, TextAreaCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget TextArea) Blob -> widget.Build()
}

internal class TextAreaCell : Cell[TextArea], IDisposable {
    private var controller TextEditorController?
    private var external TextEditorController?
    private var ownsController bool
    private var syncing bool
    private var disposed bool
    private let internalHandle ElementHandle = ElementHandle()
    private let labelHandle ElementHandle = ElementHandle()
    private let descHandle ElementHandle = ElementHandle()
    private let errHandle ElementHandle = ElementHandle()

    public init() { }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        if ownsController {
            controller?.Dispose()
        }
    }

    protected override func Build() Blob {
        if disposed {
            throw ObjectDisposedException("TextArea")
        }
        let tokens = WidgetStyles.Read()
        let props = Props

        let rows = props.MinimumRows ?? 3
        if rows < 1 {
            throw ArgumentOutOfRangeException("MinimumRows")
        }
        if let maxRows = props.MaximumRows && maxRows < rows {
            throw ArgumentOutOfRangeException("MaximumRows")
        }
        if let maxLen = props.MaxLength && maxLen < 0 {
            throw ArgumentOutOfRangeException("MaxLength")
        }

        let editorController TextEditorController = if let existing = controller {
            if props.Controller != external {
                throw ArgumentException("Controller cannot change within one mounted TextArea identity")
            }
            existing
        } else {
            external = props.Controller
            ownsController = external == nil
            let created = external ?? TextEditorController(TextDocument(props.Value ?? ""))
            controller = created
            created
        }

        if let next = props.Value {
            synchronize(editorController, next)
        }

        let count = editorController.Document.Length
        var overLimit = false
        if let maxLen = props.MaxLength {
            overLimit = count > maxLen
        }
        let isInvalid = props.Invalid || props.Error != nil || overLimit
        let effectiveHandle = props.Handle ?? internalHandle
        let hasWrapper = props.Label != nil || props.Description != nil || props.Error != nil || props.MaxLength != nil
        let wrap = props.Wrap ?? TextWrap.Wrap
        let chrome = tokens.ControlPadding * 2.0 + tokens.BorderWidth * 2.0
        let minHeight = float64(rows) * tokens.FontSize * tokens.LineHeight + chrome

        let relations = AccessibilityRelationships{
            LabelledBy: props.Label != nil ? []ElementHandle{labelHandle} : []ElementHandle{},
            DescribedBy: props.Description != nil
            ? (props.Error != nil ? []ElementHandle{descHandle, errHandle} : []ElementHandle{descHandle})
            : (props.Error != nil ? []ElementHandle{errHandle} : []ElementHandle{}),
            ErrorMessage: isInvalid && props.Error != nil ? []ElementHandle{errHandle} : []ElementHandle{},
        }

        let editor = TextEditor{
            Key: "editor",
            Handle: effectiveHandle,
            Controller: editorController,
            DefaultStyle: tokens.TextAreaEditorDefault(isInvalid),
            MinHeight: props.MaximumRows == nil ? minHeight : 0.0,
            Height: props.MaximumRows == nil ? Length.Px(minHeight) : Length.Auto,
            TextWrap: wrap,
            OverflowX: wrap == TextWrap.NoWrap ? Overflow.Scroll : Overflow.Hidden,
            OverflowY: Overflow.Scroll,
            AcceptsTab: props.AcceptsTab,
            ReadOnly: props.ReadOnly,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            Placeholder: props.Placeholder ?? "",
            InputOptions: props.InputOptions,
            Layers: props.Layers ?? []TextPresentationLayer{},
            OnChange: (change TextDocumentChange) -> changed(change),
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.TextEditor,
                Name: props.AccessibilityName ?? props.Label ?? props.Placeholder ?? "",
                Invalid: isInvalid,
                Required: props.Required,
                ReadOnly: props.ReadOnly,
                Multiline: true,
                Relationships: relations,
            },
        }
        if isInvalid {
            editor.BasedOn = tokens.InvalidFieldOverride
        }
        if props.MaximumRows == nil && !hasWrapper {
            editor.Class = props.Class
            if let s = props.Style {
                editor.BasedOn = s
            }
        }
        if let es = props.EditorStyle {
            editor.BasedOn = es
        }

        let control Blob = if let maxRows = props.MaximumRows {
            let growth = Container{
                Width: Length.Percent(100.0),
                MinWidth: 0.0,
                FlexShrink: 0.0,
                Layout: TextAreaGrowth(rows, maxRows, editorController.Document.LineCount, chrome, minHeight),
                editor,
            }
            if !hasWrapper {
                growth.Class = props.Class
                if let s = props.Style {
                    growth.BasedOn = s
                }
            }
            growth
        } else {
            editor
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
            let counterText = "${count} / ${maxLen}"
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

    private func changed(change TextDocumentChange) {
        if syncing || disposed {
            SkipRebuild()
            return
        }
        if let editorController = controller {
            Props.OnChange.Invoke(editorController.Document.GetText())
        }
    }

    private func handleKeyDown(e KeyEvent) bool {
        guard let editorController = controller else {
            return false
        }
        if !Props.Disabled && !Props.ReadOnly && Props.SubmitOnEnter
        && (e.Key == Key.Enter || e.Key == Key.KeypadEnter)
        && !e.Modifiers.HasShift && !e.Modifiers.HasCtrl && !e.Modifiers.HasAlt && !e.Modifiers.HasSuper
        && editorController.Composition == nil {
            e.PreventDefault()
            e.StopPropagation()
            Props.OnSubmit.Invoke(editorController.Document.GetText())
            return true
        }
        if !Props.Disabled && e.Key == Key.Escape
        && !e.Modifiers.HasCtrl && !e.Modifiers.HasAlt && !e.Modifiers.HasSuper
        && editorController.Composition == nil && !Props.OnCancel.IsEmpty {
            e.PreventDefault()
            e.StopPropagation()
            Props.OnCancel.Invoke()
            return true
        }
        return false
    }

    private func synchronize(owned TextEditorController, next string) {
        let before = owned.Document.GetText()
        if before == next {
            return
        }
        let selection = owned.Selection
        var prefix int32
        while prefix < before.Length && prefix < next.Length && before[prefix] == next[prefix] {
            prefix++
        }
        if prefix > 0 && prefix < before.Length && Char.IsLowSurrogate(before[prefix]) {
            prefix--
        }
        var suffix int32
        while suffix < before.Length - prefix
        && suffix < next.Length - prefix
        && before[before.Length - suffix - 1] == next[next.Length - suffix - 1] {
            suffix++
        }
        if suffix > 0 && Char.IsLowSurrogate(before[before.Length - suffix]) {
            suffix--
        }
        syncing = true
        try {
            owned.Document.Apply(
                TextChange(
                    TextRange(prefix, before.Length - prefix - suffix),
                    next.Substring(prefix, next.Length - prefix - suffix)
                )
            )
            let anchor = Math.Min(selection.Anchor.Offset, next.Length)
            let active = Math.Min(selection.Active.Offset, next.Length)
            try {
                owned.Selection = TextSelection(
                    TextPosition(anchor, selection.Anchor.Affinity),
                    TextPosition(active, selection.Active.Affinity)
                )
            } catch (_ ArgumentException) { }
        } finally {
            syncing = false
        }
    }
}

internal class TextAreaGrowth(
    MinimumRows int32,
    MaximumRows int32,
    Lines int32,
    Chrome float64,
    Minimum float64
) : LayoutAlgorithm {
    public func Measure(context LayoutContext, available LayoutSize) LayoutSize {
        let unwrapped = context.MeasureChild(0, LayoutSize(Double.PositiveInfinity, Double.PositiveInfinity))
        let pitch = Math.Max(0.0, unwrapped.Height - Chrome) / float64(Math.Max(1, Lines))
        let minimum = Math.Max(Minimum, float64(MinimumRows) * pitch + Chrome)
        let maximum = Math.Max(minimum, float64(MaximumRows) * pitch + Chrome)
        let size = context.MeasureChild(0, LayoutSize(available.Width, Double.PositiveInfinity))
        return LayoutSize(
            Double.IsFinite(available.Width) ? available.Width : size.Width,
            Math.Min(available.Height, Math.Clamp(size.Height, minimum, maximum))
        )
    }

    public func Arrange(context LayoutContext, finalSize LayoutSize) {
        context.ArrangeChild(0, ElementRect(0.0, 0.0, finalSize.Width, finalSize.Height))
    }
}
