package Goo.Widgets

import Goo
import System

/// Selects the default footer actions, emphasis, and focus behavior for a dialog.
public enum DialogPreset {
    /// Renders only caller-provided header, content, and footer slots.
    Custom;
    /// Renders Cancel and primary Confirm buttons and focuses Cancel first by default.
    Confirm;
    /// Renders Cancel and danger Delete buttons and focuses Cancel first by default.
    Destructive;
    /// Renders Cancel and primary Save buttons for form submission flows.
    Form
}

/// Controls which user dismissal gestures can close a modal dialog.
public enum DialogDismissPolicy {
    /// Allows Escape for all presets and backdrop clicks for Custom dialogs.
    Default;
    /// Allows dismissal via both Escape and clicking the modal scrim.
    EscapeAndBackdrop;
    /// Allows dismissal via Escape while ignoring clicks on the modal scrim.
    EscapeOnly;
    /// Ignores Escape and scrim clicks so only explicit dialog actions close it.
    Explicit
}

/// Presents a modal dialog surface with focus containment, semantic presets, and dismiss policy.
public data struct Dialog {
    private var key string?
    private var handle ElementHandle?
    private var isOpen bool
    private var preset DialogPreset
    private var tone Tone
    private var dismissPolicy DialogDismissPolicy
    private var fullscreen bool
    private var initialFocus ElementHandle?
    private var title string?
    private var header Blob?
    private var content Blob?
    private var footer Blob?
    private var cancelText string?
    private var confirmText string?
    private var confirmDisabled bool
    private var onOpenChange Action[bool]?
    private var onCancel Action?
    private var onConfirm Action?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty dialog.
    public init() { }

    /// Creates a dialog with open state, title, body content, and an optional open-change callback.
    public init(isOpen bool, title string, content Blob, onOpenChange Action[bool]? = nil) {
        this.isOpen = isOpen
        this.title = title
        this.content = content
        this.onOpenChange = onOpenChange
    }

    /// Gets the reconciliation key for the mounted dialog cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the dialog surface column.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets whether the modal dialog is open.
    public prop Open bool {
        get -> isOpen;
        init -> isOpen = value
    }
    /// Gets the dialog preset controlling default footer buttons and initial focus.
    public prop Preset DialogPreset {
        get -> preset;
        init -> preset = value
    }
    /// Gets the semantic tone used for the default title glyph.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets the policy controlling Escape and modal scrim dismissal.
    public prop DismissPolicy DialogDismissPolicy {
        get -> dismissPolicy;
        init -> dismissPolicy = value
    }
    /// Gets whether the dialog expands to fill the entire viewport.
    public prop Fullscreen bool {
        get -> fullscreen;
        init -> fullscreen = value
    }
    /// Gets the element handle to focus first when the dialog opens.
    public prop InitialFocus ElementHandle? {
        get -> initialFocus;
        init -> initialFocus = value
    }
    /// Gets the dialog title text shown when Header is nil.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets a custom header element that replaces the default title row when non-nil.
    public prop Header Blob? {
        get -> header;
        init -> header = value
    }
    /// Gets the main body content of the dialog.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets a custom footer element that replaces any preset footer row when non-nil.
    public prop Footer Blob? {
        get -> footer;
        init -> footer = value
    }
    /// Gets the label for the preset cancel button. Nil defaults to "Cancel".
    public prop CancelText string? {
        get -> cancelText;
        init -> cancelText = value
    }
    /// Gets the label for the preset confirm button. Nil uses the preset default.
    public prop ConfirmText string? {
        get -> confirmText;
        init -> confirmText = value
    }
    /// Gets whether the preset confirm button is disabled.
    public prop ConfirmDisabled bool {
        get -> confirmDisabled;
        init -> confirmDisabled = value
    }
    /// Gets the callback invoked with false when the dialog requests closing.
    public prop OnOpenChange Action[bool]? {
        get -> onOpenChange;
        init -> onOpenChange = value
    }
    /// Gets the callback invoked on cancel button activation or allowed dismissal gestures.
    public prop OnCancel Action? {
        get -> onCancel;
        init -> onCancel = value
    }
    /// Gets the callback invoked when the preset confirm button is activated.
    public prop OnConfirm Action? {
        get -> onConfirm;
        init -> onConfirm = value
    }
    /// Gets the accessible name for the dialog. Nil falls back to Title, then "Dialog".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional theme class names merged onto the dialog surface.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the dialog surface.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Mounts a stateful dialog cell for these props.
    public func Build() Blob -> Cell.Mount[Dialog, DialogCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Dialog) Blob -> widget.Build()
}

internal class DialogCell : Cell[Dialog] {
    private let cancelHandle ElementHandle = ElementHandle()

    public init() { }

    protected override func Build() Blob {
        if !Props.Open {
            return Container{Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }

        let tokens = WidgetStyles.Read()
        var effectiveInitialFocus = Props.InitialFocus

        let surface = Column{
            Handle: Props.Handle,
            DefaultStyle: tokens.DialogSurfaceDefault(Props.Fullscreen),
            Class: WidgetStyles.MergeClass("overlay", Props.Class),
            Style: Props.Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Dialog,
                Modal: true,
                Name: Props.AccessibilityName ?? Props.Title ?? "Dialog",
            },
        }

        if let customHeader = Props.Header {
            surface.Add(customHeader)
        } else if let titleText = Props.Title && !String.IsNullOrWhiteSpace(titleText) {
            let effectiveTone = Props.Tone != Tone.Neutral
            ? Props.Tone
            : (Props.Preset == DialogPreset.Destructive ? Tone.Danger : Tone.Neutral)
            if effectiveTone != Tone.Neutral {
                let glyph = switch effectiveTone {
                    case Tone.Info: ControlGlyphs.Info
                    case Tone.Success: ControlGlyphs.CheckCircle
                    case Tone.Warning: ControlGlyphs.Warning
                    default: ControlGlyphs.Error
                }
                let iconShape = ControlGlyphs.Icon(glyph, 20.0, tokens.ToneColor(effectiveTone))
                iconShape.FlexShrink = 0.0
                surface.Add(
                    Row{
                        Key: "header",
                        Width: Length.Percent(100.0),
                        Gap: tokens.ControlGap,
                        AlignItems: AlignItems.Center,
                        FlexShrink: 0.0,
                        iconShape,
                        Text{
                            Key: "title",
                            Content: titleText,
                            DefaultStyle: tokens.HeadingTextDefault,
                            FlexGrow: 1.0,
                            FlexShrink: 1.0,
                            MinWidth: 0.0,
                        },
                    }
                )
            } else {
                surface.Add(
                    Text{Key: "title", Content: titleText, DefaultStyle: tokens.HeadingTextDefault, FlexShrink: 0.0,}
                )
            }
        }

        if let body = Props.Content {
            surface.Add(
                Column{
                    Key: "body",
                    Width: Length.Percent(100.0),
                    FlexGrow: Props.Fullscreen ? 1.0 : 0.0,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    MinHeight: 0.0,
                    OverflowY: Overflow.Scroll,
                    body,
                }
            )
        }

        if let customFooter = Props.Footer {
            surface.Add(customFooter)
        } else if Props.Preset != DialogPreset.Custom {
            let attachCancelHandle = Props.InitialFocus == nil
            && (Props.Preset == DialogPreset.Confirm || Props.Preset == DialogPreset.Destructive)
            if attachCancelHandle {
                effectiveInitialFocus = cancelHandle
            }
            let confirmVariant = Props.Preset == DialogPreset.Destructive
            ? ButtonVariant.Danger
            : ButtonVariant.Primary
            let defaultConfirmText = switch Props.Preset {
                case DialogPreset.Destructive: "Delete"
                case DialogPreset.Form: "Save"
                default: "Confirm"
            }
            surface.Add(
                Row{
                    Key: "footer",
                    Width: Length.Percent(100.0),
                    Gap: tokens.ControlGap,
                    JustifyContent: JustifyContent.End,
                    AlignItems: AlignItems.Center,
                    FlexShrink: 0.0,
                    ActionButton{
                        Key: "cancel",
                        Handle: attachCancelHandle ? cancelHandle : nil,
                        Content: Props.CancelText ?? "Cancel",
                        Variant: ButtonVariant.Outline,
                        OnClick: () -> requestCancel(),
                    }.Build(),
                    ActionButton{
                        Key: "confirm",
                        Content: Props.ConfirmText ?? defaultConfirmText,
                        Variant: confirmVariant,
                        Disabled: Props.ConfirmDisabled,
                        OnClick: Props.ConfirmDisabled || Props.OnConfirm == nil
                        ? nil
                        : () -> Dispatch(Props.OnConfirm),
                    }.Build(),
                }
            )
        }

        return Portal{
            DefaultStyle: tokens.ModalPortalDefault,
            ZIndex: 40,
            Padding: Props.Fullscreen ? 0.0 : tokens.PanelPadding,
            FocusScope: FocusScopeOptions(true, true, effectiveInitialFocus),
            OnDismiss: (reason PopupDismissReason) -> handleDismiss(reason),
            surface,
        }
    }

    private func handleDismiss(reason PopupDismissReason) {
        let canEscape = Props.DismissPolicy != DialogDismissPolicy.Explicit
        let canBackdrop = Props.DismissPolicy == DialogDismissPolicy.EscapeAndBackdrop
        || (Props.DismissPolicy == DialogDismissPolicy.Default && Props.Preset == DialogPreset.Custom)
        if (reason == PopupDismissReason.Escape && canEscape)
        || (reason == PopupDismissReason.OutsideInteraction && canBackdrop) {
            requestCancel()
        }
    }

    private func requestCancel() {
        if Props.OnCancel != nil {
            Dispatch(Props.OnCancel)
        } else {
            Dispatch(Props.OnOpenChange, false)
        }
    }
}
