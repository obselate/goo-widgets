package Goo.Widgets

import Goo

/// Selects banner surface presentation.
public enum BannerVariant {
    /// Shows a tinted bordered surface.
    Filled;
    /// Shows a transparent surface with a leading accent rule.
    Rule;
    /// Shows a compact frameless message.
    Inline;
    /// Shows a contextual bar on a panel surface.
    Bar
}

/// Displays a semantic message with optional title, rich body, icon, action, and dismiss button.
public data struct Banner {
    private var key string?
    private var handle ElementHandle?
    private var variant BannerVariant
    private var tone Tone
    private var title string?
    private var content string?
    private var body Blob?
    private var icon Blob?
    private var action Blob?
    private var onDismiss Callback
    private var dismissLabel string?
    private var live bool?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty banner.
    public init() { }

    /// Creates a banner with message text and an optional semantic tone.
    public init(content string, tone Tone = Tone.Neutral) {
        this.content = content
        this.tone = tone
    }

    /// Gets the reconciliation key for the root element.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root element.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the surface presentation variant.
    public prop Variant BannerVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets the semantic color tone resolved through the active theme.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets the optional heading shown above the message body.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets the plain message text shown when Body is nil.
    public prop Content string? {
        get -> content;
        init -> content = value
    }
    /// Gets rich message content that replaces plain Content when provided.
    public prop Body Blob? {
        get -> body;
        init -> body = value
    }
    /// Gets a custom leading icon that overrides the default tone glyph.
    public prop Icon Blob? {
        get -> icon;
        init -> icon = value
    }
    /// Gets an optional trailing action slot displayed before any dismiss button.
    public prop Action Blob? {
        get -> action;
        init -> action = value
    }
    /// Gets the callback invoked when the dismiss button is activated. An empty callback hides the button.
    public prop OnDismiss Callback {
        get -> onDismiss;
        init -> onDismiss = value
    }
    /// Gets the accessible label for the dismiss button. Nil uses "Dismiss".
    public prop DismissLabel string? {
        get -> dismissLabel;
        init -> dismissLabel = value
    }
    /// Gets whether accessibility live announcements are enabled. Nil means true.
    public prop Live bool? {
        get -> live;
        init -> live = value
    }
    /// Gets the accessible name. Nil falls back to Title, then Content.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes merged onto the root element.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through BasedOn on the root element.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo banner tree.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let defaultStyle = switch Variant {
            case BannerVariant.Rule: tokens.BannerRuleDefault(Tone)
            case BannerVariant.Inline: tokens.BannerInlineDefault(Tone)
            case BannerVariant.Bar: tokens.BannerBarDefault(Tone)
            default: tokens.BannerFilledDefault(Tone)
        }
        let semanticClass = Variant == BannerVariant.Filled ? tokens.SoftToneClass(Tone) : nil
        let mergedClass = WidgetStyles.MergeClass(semanticClass, Class)
        let isDanger = Tone == Tone.Danger
        let role = isDanger ? AccessibilityRole.Alert : AccessibilityRole.Status
        let liveMode = if Live != false {
            isDanger ? AccessibilityLive.Assertive : AccessibilityLive.Polite
        } else {
            AccessibilityLive.Off
        }

        let root = Row{
            Key: Key,
            Handle: Handle,
            DefaultStyle: defaultStyle,
            Class: mergedClass,
            BasedOn: Style,
            AlignItems: AlignItems.Center,
            Accessibility: Accessibility{
                Role: role,
                Live: liveMode,
                Name: AccessibilityName ?? Title ?? Content ?? "",
            },
        }

        if let leading = Icon {
            root.Add(leading)
        } else if Tone != Tone.Neutral && Variant != BannerVariant.Bar {
            let glyph = switch Tone {
                case Tone.Info: ControlGlyphs.Info
                case Tone.Success: ControlGlyphs.CheckCircle
                case Tone.Warning: ControlGlyphs.Warning
                default: ControlGlyphs.Error
            }
            let iconShape = ControlGlyphs.Icon(glyph, 18.0, tokens.ToneColor(Tone))
            iconShape.FlexShrink = 0.0
            root.Add(iconShape)
        }

        let middle = Column{FlexGrow: 1.0, FlexShrink: 1.0, MinWidth: 0.0, Gap: tokens.Spacing,}
        if let heading = Title {
            middle.Add(Text{Content: heading, FontWeight: tokens.HeadingFontWeight})
        }
        if let customBody = Body {
            middle.Add(customBody)
        } else if let text = Content {
            middle.Add(Text{Content: text})
        }
        root.Add(middle)

        if let trailing = Action {
            root.Add(trailing)
        }

        if !OnDismiss.IsEmpty {
            root.Add(
                Button{
                    Key: "dismiss",
                    DefaultStyle: tokens.DismissButtonDefault,
                    Class: "ghost",
                    FlexShrink: 0.0,
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    Cursor: Cursor.Pointer,
                    OnClick: OnDismiss,
                    Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: DismissLabel ?? "Dismiss",},
                    ControlGlyphs.Icon(ControlGlyphs.Close, 16.0),
                }
            )
        }

        return root
    }

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Banner) Blob -> widget.Build()
}
