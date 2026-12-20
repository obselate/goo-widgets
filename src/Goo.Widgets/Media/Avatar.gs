package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Displays a circular avatar with an optional image source, fallback content, and presence dot.
public data struct Avatar {
    private var key string?
    private var source ImageSource?
    private var fallbackText string?
    private var fallback Blob?
    private var size float64?
    private var fit ContentFit?
    private var presence StatusState?
    private var tone Tone
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes a default empty avatar.
    public init() { }

    /// Initializes a text-fallback avatar with an optional size in logical pixels.
    public init(fallbackText string, size float64? = nil) {
        this.fallbackText = fallbackText
        this.size = size
    }

    /// Initializes an image avatar with optional fallback text and size in logical pixels.
    public init(source ImageSource, fallbackText string? = nil, size float64? = nil) {
        this.source = source
        this.fallbackText = fallbackText
        this.size = size
    }

    /// Gets or initializes the stable key within the sibling list.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the image source.
    public prop Source ImageSource? {
        get -> source;
        init -> source = value
    }
    /// Gets or initializes the fallback text shown when Source is nil or fails to load.
    public prop FallbackText string? {
        get -> fallbackText;
        init -> fallbackText = value
    }
    /// Gets or initializes custom fallback content used instead of FallbackText.
    public prop Fallback Blob? {
        get -> fallback;
        init -> fallback = value
    }
    /// Gets or initializes the avatar width and height in logical pixels. Nil uses 40.
    public prop Size float64? {
        get -> size;
        init -> size = value
    }
    /// Gets or initializes how the avatar image fits its circle. Nil uses Cover.
    public prop Fit ContentFit? {
        get -> fit;
        init -> fit = value
    }
    /// Gets or initializes an optional presence state rendered as a corner dot.
    public prop Presence StatusState? {
        get -> presence;
        init -> presence = value
    }
    /// Gets or initializes the semantic color tone resolved through the active theme.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets or initializes the accessible name. Nil hides the avatar as decorative.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes extra space-separated theme class tokens applied to the avatar circle.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes an optional style override applied through Element.Style.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this avatar.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        return BuildElement(tokens, tokens.AvatarDefault)
    }

    /// Converts an Avatar directly into a Goo Blob tree.
    public func operator implicit(widget Avatar) Blob -> widget.Build()

    internal func BuildElement(tokens WidgetTokens, defaultStyle Style) Element {
        let resolvedSize = Size ?? 40.0
        let fallbackBlob Blob = Fallback ?? Text{Content: FallbackText ?? ""}
        let child Blob = if let imageSource = Source {
            Image{
                Source: imageSource,
                Fit: Fit ?? ContentFit.Cover,
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                Fallback: fallbackBlob,
            }
        } else {
            fallbackBlob
        }
        let hasPresence = Presence != nil
        let circleSemantics = if hasPresence {
            Accessibility{Role: AccessibilityRole.None, Hidden: true}
        } else if let name = AccessibilityName {
            Accessibility{Role: AccessibilityRole.Image, Name: name}
        } else {
            Accessibility{Role: AccessibilityRole.None, Hidden: true}
        }
        let circle = Container{
            Key: hasPresence ? nil : Key,
            DefaultStyle: Style{
                BasedOn: defaultStyle,
                Width: resolvedSize,
                Height: resolvedSize,
                BorderRadius: resolvedSize / 2.0,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
            },
            Class: WidgetStyles.MergeClass(tokens.SoftToneClass(Tone), Class),
            Style: Style,
            Accessibility: circleSemantics,
            child,
        }
        if let presence = Presence {
            let marker = BuildPresence(tokens, resolvedSize)!!
            marker.End = 0.0
            let wrapperSemantics = if let name = AccessibilityName {
                Accessibility{Role: AccessibilityRole.Image, Name: "${name}, ${presence}"}
            } else {
                Accessibility{Role: AccessibilityRole.None, Hidden: true}
            }
            return Container{
                Key: Key,
                Position: PositionType.Relative,
                Overflow: Overflow.Visible,
                Width: resolvedSize,
                Height: resolvedSize,
                Accessibility: wrapperSemantics,
                circle,
                marker,
            }
        }
        return circle
    }

    internal func BuildPresence(tokens WidgetTokens, resolvedSize float64) Container? {
        guard let presence = Presence else {
            return nil
        }
        return Container{
            Position: PositionType.Absolute,
            Bottom: 0.0,
            Width: resolvedSize / 4.0,
            Height: resolvedSize / 4.0,
            BorderRadius: resolvedSize / 8.0,
            BorderWidth: tokens.BorderWidth * 2.0,
            BorderColor: tokens.Panel,
            BackgroundColor: tokens.ToneColor(tokens.StatusTone(presence)),
            Accessibility: Accessibility{Role: AccessibilityRole.None, Hidden: true},
        }
    }
}

/// Displays a row of overlapping avatars with an overflow counter and optional item selection.
public data struct AvatarGroup {
    private var key string?
    private var items IReadOnlyList[Avatar]?
    private var max int32?
    private var size float64?
    private var overlap float64?
    private var onSelect Action[int32]?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty avatar group.
    public init() { }

    /// Initializes an avatar group with items and an optional visible item cap.
    public init(items IReadOnlyList[Avatar], max int32? = nil) {
        this.items = items
        this.max = max
    }

    /// Gets or initializes the stable key within the sibling list.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the avatars in display order.
    public prop Items IReadOnlyList[Avatar]? {
        get -> items;
        init -> items = value
    }
    /// Gets or initializes the maximum number of visible avatars before showing an overflow count. Nil uses 5.
    public prop Max int32? {
        get -> max;
        init -> max = value
    }
    /// Gets or initializes the square size of each avatar in logical pixels. Nil uses 40.
    public prop Size float64? {
        get -> size;
        init -> size = value
    }
    /// Gets or initializes the horizontal overlap between adjacent avatars in logical pixels. Nil uses 12.
    public prop Overlap float64? {
        get -> overlap;
        init -> overlap = value
    }
    /// Gets or initializes the callback invoked with the zero-based index when an avatar is activated.
    public prop OnSelect Action[int32]? {
        get -> onSelect;
        init -> onSelect = value
    }
    /// Gets or initializes the accessible group name override.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes extra space-separated theme class tokens applied to the group root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes an optional style override applied through Element.Style.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this avatar group.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let resolvedSize = Size ?? 40.0
        let resolvedOverlap = Overlap ?? 12.0
        let itemCount = Items?.Count ?? 0
        let count = Math.Min(itemCount, Math.Max(0, Max ?? 5))
        let displayed = count + (itemCount > count ? 1 : 0)
        let root = Row{
            Key: Key,
            DefaultStyle: Style{
                AlignItems: AlignItems.Center,
                Position: PositionType.Relative,
                Overflow: Overflow.Visible,
                Width: displayed == 0 ? 0.0 : resolvedSize * float64(displayed) - resolvedOverlap * float64(displayed - 1),
                Height: resolvedSize,
            },
            Class: Class,
            Style: Style,
            Accessibility: Accessibility{Role: AccessibilityRole.Group, Name: AccessibilityName ?? "People",},
        }
        let onSelect = OnSelect
        for index in 0 ... count {
            let item = Items!![index]
            let avatar = (
                item with{Key = nil, Size = resolvedSize, AccessibilityName = nil, Presence = nil,}
            ).BuildElement(tokens, tokens.AvatarRingDefault)
            avatar.FlexShrink = 0.0
            let offset = index == 0 ? 0.0 : -resolvedOverlap
            if let cb = onSelect {
                let itemIndex = index
                let button = Button{
                    MarginStart: offset,
                    FlexShrink: 0.0,
                    Padding: 0.0,
                    BorderWidth: 0.0,
                    BorderRadius: resolvedSize / 2.0,
                    BackgroundColor: Color.Transparent,
                    Cursor: Cursor.Pointer,
                    FocusStyle: tokens.FocusStyle,
                    OnClick: () -> cb(itemIndex),
                    Accessibility: Accessibility{
                        Role: AccessibilityRole.Button,
                        Name: item.AccessibilityName ?? item.FallbackText ?? "Person",
                    },
                    avatar,
                }
                root.Children.Add(button)
            } else {
                avatar.MarginStart = offset
                root.Children.Add(avatar)
            }
        }
        if itemCount > count {
            let more = Avatar{FallbackText: "+${itemCount - count}", Size: resolvedSize,}.BuildElement(
                tokens,
                tokens.AvatarRingDefault
            )
            more.FlexShrink = 0.0
            more.MarginStart = count == 0 ? 0.0 : -resolvedOverlap
            root.Children.Add(more)
        }
        for index in 0 ... count {
            if let marker = Items!![index].BuildPresence(tokens, resolvedSize) {
                marker.Start = float64(index) * (resolvedSize - resolvedOverlap) + resolvedSize * 0.75
                root.Children.Add(marker)
            }
        }
        return root
    }

    /// Converts an AvatarGroup directly into a Goo Blob tree.
    public func operator implicit(widget AvatarGroup) Blob -> widget.Build()
}
