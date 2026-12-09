package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Selects the surface styling for a card.
public enum CardVariant {
    /// Uses a rounded panel surface.
    Card;
    /// Uses a square-cornered panel surface.
    Panel;
    /// Uses a transparent bordered surface.
    Frame;
    /// Uses a recessed surface.
    Well
}

/// A titled surface that renders as a static group or a clickable button.
public data struct Card {
    private var key string?
    private var handle ElementHandle?
    private var variant CardVariant
    private var title string?
    private var subtitle string?
    private var headerAction Blob?
    private var content Blob?
    private var children IReadOnlyList[Blob]?
    private var footer Blob?
    private var onClick Callback
    private var disabled bool
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty card.
    public init() { }

    /// Initializes a card with body content.
    public init(content Blob) {
        this.content = content
    }

    /// Initializes a card with a title and body content.
    public init(title string, content Blob) {
        this.title = title
        this.content = content
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the mounted element handle.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the surface variant.
    public prop Variant CardVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets or initializes the header title.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets or initializes the header subtitle.
    public prop Subtitle string? {
        get -> subtitle;
        init -> subtitle = value
    }
    /// Gets or initializes trailing header content.
    public prop HeaderAction Blob? {
        get -> headerAction;
        init -> headerAction = value
    }
    /// Gets or initializes the primary body content.
    public prop Content Blob? {
        get -> content;
        init -> content = value
    }
    /// Gets or initializes additional body children rendered after Content.
    public prop Children IReadOnlyList[Blob]? {
        get -> children;
        init -> children = value
    }
    /// Gets or initializes trailing footer content.
    public prop Footer Blob? {
        get -> footer;
        init -> footer = value
    }
    /// Gets or initializes the click callback. When set, the card renders as a Button.
    public prop OnClick Callback {
        get -> onClick;
        init -> onClick = value
    }
    /// Gets or initializes whether a clickable card rejects activation.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the accessible name override.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override layered over the default style and theme classes.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this card.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let variantClass string? = switch variant {
            case CardVariant.Card: "card"
            case CardVariant.Panel: "panel"
            case CardVariant.Well: "well"
            default: nil
        }
        let mergedClass = WidgetStyles.MergeClass(variantClass, className)
        let accessibleName = accessibilityName ?? title ?? ""

        if onClick.IsEmpty {
            let defaultStyle = switch variant {
                case CardVariant.Panel: tokens.PanelDefault
                case CardVariant.Frame: tokens.FrameDefault
                case CardVariant.Well: tokens.WellDefault
                default: tokens.CardDefault
            }
            let root = Column{
                Key: key,
                Handle: handle,
                DefaultStyle: defaultStyle,
                Class: mergedClass,
                BasedOn: style,
                Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: accessibleName},
            }
            addSections(root.Children, tokens)
            return root
        }

        let buttonStyle = switch variant {
            case CardVariant.Panel: tokens.PanelButtonDefault
            case CardVariant.Frame: tokens.FrameButtonDefault
            case CardVariant.Well: tokens.WellButtonDefault
            default: tokens.CardButtonDefault
        }
        let root = Button{
            Key: key,
            Handle: handle,
            DefaultStyle: buttonStyle,
            Class: mergedClass,
            BasedOn: style,
            FlexDirection: FlexDirection.Column,
            AlignItems: AlignItems.Stretch,
            JustifyContent: JustifyContent.Start,
            Disabled: disabled,
            OnClick: disabled ? Callback.Empty : onClick,
            Cursor: disabled ? Cursor.Default : Cursor.Pointer,
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: accessibleName},
        }
        addSections(root.Children, tokens)
        return root
    }

    /// Converts a card into a Goo element tree.
    public func operator implicit(widget Card) Blob -> widget.Build()

    private func addSections(target IList[Blob], tokens WidgetTokens) {
        if title != nil || subtitle != nil || headerAction != nil {
            let header = Row{AlignItems: AlignItems.Center, Gap: tokens.ControlGap}
            let titles = Column{FlexGrow: 1.0, MinWidth: 0.0, Gap: tokens.Spacing}
            if let heading = title {
                titles.Add(Text{Content: heading, DefaultStyle: Style{FontWeight: tokens.HeadingFontWeight},})
            }
            if let sub = subtitle {
                titles.Add(Text{Content: sub, DefaultStyle: tokens.MutedTextDefault, Class: "muted",})
            }
            header.Add(titles)
            if let action = headerAction {
                header.Add(action)
            }
            target.Add(header)
        }
        if let body = content {
            target.Add(body)
        }
        if let items = children {
            for child in items {
                target.Add(child)
            }
        }
        if let bottom = footer {
            target.Add(bottom)
        }
    }
}
