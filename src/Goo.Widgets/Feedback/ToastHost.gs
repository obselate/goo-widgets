package Goo.Widgets

import Goo
import System
import System.Collections.Generic
import System.Diagnostics

/// Selects the viewport corner where toast notifications stack.
public enum ToastPlacement {
    /// Positions the toast stack in the bottom-right corner.
    BottomRight;
    /// Positions the toast stack in the bottom-left corner.
    BottomLeft;
    /// Positions the toast stack in the top-right corner.
    TopRight;
    /// Positions the toast stack in the top-left corner.
    TopLeft
}

/// Represents one transient toast notification rendered by a ToastHost.
public data struct ToastItem {
    private var id string = ""
    private var title string = ""
    private var description string?
    private var tone Tone
    private var actionLabel string?
    private var onAction Action?
    private var duration TimeSpan?

    /// Creates an empty toast item.
    public init() { }

    /// Creates a toast item with an identifier, title, optional description, and semantic tone.
    public init(id string, title string, description string? = nil, tone Tone = Tone.Neutral) {
        this.id = id ?? ""
        this.title = title ?? ""
        this.description = description
        this.tone = tone
    }

    /// Gets the unique stable identifier for this toast item.
    public prop Id string {
        get -> id;
        init -> id = value ?? ""
    }
    /// Gets the primary notification title text.
    public prop Title string {
        get -> title;
        init -> title = value ?? ""
    }
    /// Gets optional secondary description text shown below the title.
    public prop Description string? {
        get -> description;
        init -> description = value
    }
    /// Gets the semantic tone controlling accent border and icon styling.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets an optional action button label displayed before the dismiss button.
    public prop ActionLabel string? {
        get -> actionLabel;
        init -> actionLabel = value
    }
    /// Gets the callback invoked when the optional action button is activated.
    public prop OnAction Action? {
        get -> onAction;
        init -> onAction = value
    }
    /// Gets the auto-dismiss duration. Nil defaults to 5 seconds. Zero disables auto-dismiss.
    public prop Duration TimeSpan? {
        get -> duration;
        init -> duration = value
    }
}

/// Hosts a non-blocking stack of auto-dismissing toast notifications in the window overlay.
public data struct ToastHost {
    private var key string?
    private var items IReadOnlyList[ToastItem]?
    private var onDismiss Action[string]?
    private var placement ToastPlacement
    private var maxVisible int32?
    private var className string?
    private var style Style?
    private var toastStyle Style?

    /// Creates an empty toast host.
    public init() { }

    /// Creates a toast host with items, an optional dismiss callback, and stack corner placement.
    public init(
        items IReadOnlyList[ToastItem],
        onDismiss Action[string]? = nil,
        placement ToastPlacement = ToastPlacement.BottomRight
    ) {
        this.items = items
        this.onDismiss = onDismiss
        this.placement = placement
    }

    /// Gets the reconciliation key for the mounted toast host cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the current list of toast notifications to present.
    public prop Items IReadOnlyList[ToastItem]? {
        get -> items;
        init -> items = value
    }
    /// Gets the callback invoked with a toast identifier when dismissed by timeout or user action.
    public prop OnDismiss Action[string]? {
        get -> onDismiss;
        init -> onDismiss = value
    }
    /// Gets the corner of the window where toasts stack.
    public prop Placement ToastPlacement {
        get -> placement;
        init -> placement = value
    }
    /// Gets the maximum number of simultaneous visible toasts. Nil defaults to 3.
    public prop MaxVisible int32? {
        get -> maxVisible;
        init -> maxVisible = value
    }
    /// Gets additional theme class names applied to the toast stack column.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the toast stack column.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets an optional style override applied through Element.Style on each toast card.
    public prop ToastStyle Style? {
        get -> toastStyle;
        init -> toastStyle = value
    }

    /// Mounts a stateful toast host cell for these props.
    public func Build() Blob -> Cell.Mount[ToastHost, ToastHostCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget ToastHost) Blob -> widget.Build()
}

internal data struct ToastSlotProps {
    internal var Item ToastItem
    internal var Open bool
    internal var ToastStyle Style?
    internal var OnAction Action?
    internal var OnDismiss Action[string]?
    internal var OnDeparted Action[string]?
}

internal class ToastHostCell : Cell[ToastHost] {
    private let retained List[ToastItem] = List[ToastItem]()
    private let dismissed HashSet[string] = HashSet[string](StringComparer.Ordinal)

    public init() { }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let maxVisible = Math.Max(0, Props.MaxVisible ?? 3)
        let incoming IReadOnlyList[ToastItem] = Props.Items ?? []ToastItem{}

        let allIncomingIds = HashSet[string](StringComparer.Ordinal)
        for i in 0 ... incoming.Count {
            allIncomingIds.Add(incoming[i].Id)
        }
        dismissed.IntersectWith(allIncomingIds)

        let incomingIds = HashSet[string](StringComparer.Ordinal)
        let incomingById = Dictionary[string, ToastItem](StringComparer.Ordinal)
        for i in 0 ... incoming.Count {
            let item = incoming[i]
            if dismissed.Contains(item.Id) || incomingIds.Contains(item.Id) {
                continue
            }
            if incomingIds.Count >= maxVisible {
                break
            }
            incomingIds.Add(item.Id)
            incomingById[item.Id] = item
        }

        let retainedIds = HashSet[string](StringComparer.Ordinal)
        for i in 0 ... retained.Count {
            let existing = retained[i]
            retainedIds.Add(existing.Id)
            if incomingById.TryGetValue(existing.Id, out var updated) {
                retained[i] = updated
            }
        }
        for i in 0 ... incoming.Count {
            let item = incoming[i]
            if incomingIds.Contains(item.Id) && !retainedIds.Contains(item.Id) {
                retained.Add(item)
                retainedIds.Add(item.Id)
            }
        }

        if retained.Count == 0 {
            return Container{Display: Display.None, Accessibility: Accessibility{Hidden: true}}
        }

        let stackColumn = Column{
            DefaultStyle: tokens.ToastStackDefault,
            Class: Props.Class,
            Style: Props.Style,
            HitTestSelf: false,
        }
        for item in retained {
            let isOpen = incomingIds.Contains(item.Id)
            let itemAction = item.OnAction
            stackColumn.Add(
                Cell.Mount[ToastSlotProps, ToastItemCell](
                    ToastSlotProps{
                        Item: item,
                        Open: isOpen,
                        ToastStyle: Props.ToastStyle,
                        OnAction: itemAction != nil ? () -> Dispatch(itemAction) : nil,
                        OnDismiss: (id string) -> handleItemDismiss(id),
                        OnDeparted: (id string) -> handleItemDeparted(id),
                    },
                    item.Id
                )
            )
        }

        let isRight = Props.Placement == ToastPlacement.BottomRight || Props.Placement == ToastPlacement.TopRight
        let isBottom = Props.Placement == ToastPlacement.BottomRight || Props.Placement == ToastPlacement.BottomLeft
        return tokens.PassThroughPortal(
            () -> Portal{
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                BackgroundColor: Color.Transparent,
                HitTestSelf: false,
                ZIndex: 30,
                AlignItems: isRight ? AlignItems.End : AlignItems.Start,
                JustifyContent: isBottom ? JustifyContent.End : JustifyContent.Start,
                stackColumn,
            }
        )
    }

    private func handleItemDismiss(id string) {
        dismissed.Add(id)
        Dispatch(Props.OnDismiss, id)
        Rebuild()
    }

    private func handleItemDeparted(id string) {
        for i in 0 ... retained.Count {
            if retained[i].Id == id {
                retained.RemoveAt(i)
                break
            }
        }
        Rebuild()
    }
}

internal class ToastItemCell : Cell[ToastSlotProps], IDisposable {
    private let opacity Anim[float64]
    private var timer WindowTimer?
    private var durationMs float64
    private var remainingMs float64
    private var fadeMs float64 = 120.0
    private var startedTicks int64
    private var initialized bool
    private var mounted bool
    private var hovered bool
    private var focused bool
    private var closing bool
    private var departing bool
    private var disposed bool

    public init() {
        opacity = Animate(1.0)
        opacity.Completed += (_ MotionCompletionReason) -> onExitCompleted()
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        cancelTimer()
    }

    protected override func Mounted() {
        mounted = true
        if !disposed && !closing && Props.Open && durationMs > 0.0 && !hovered && !focused {
            startTimer()
        }
    }

    protected override func Build() Blob {
        let item = Props.Item
        let durationSpan = item.Duration ?? TimeSpan.FromMilliseconds(5000.0)
        if durationSpan < TimeSpan.Zero {
            throw ArgumentOutOfRangeException("Duration", "Toast Duration must be nonnegative.")
        }
        let duration = durationSpan.TotalMilliseconds

        let tokens = WidgetStyles.Read()
        fadeMs = Math.Max(0.0, tokens.MotionFastMs)
        if !initialized {
            initialized = true
            durationMs = duration
            remainingMs = duration
        } else if duration != durationMs {
            durationMs = duration
            remainingMs = duration
            if duration == 0.0 {
                cancelTimer()
            }
        }

        if !Props.Open && !closing {
            closing = true
            cancelTimer()
            beginExit()
        }

        let card = Row{
            DefaultStyle: tokens.ToastCardDefault(item.Tone),
            Class: WidgetStyles.MergeClass("overlay", nil),
            Style: Props.ToastStyle,
            Animated: AnimatedStyle{Opacity: opacity},
            OnPointerEnter: (_ PointerEvent) -> onPointerEnter(),
            OnPointerLeave: (_ PointerEvent) -> onPointerLeave(),
            OnFocus: (_ FocusEvent) -> onFocus(),
            OnBlur: (_ FocusEvent) -> onBlur(),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Status,
                Live: AccessibilityLive.Polite,
                Name: item.Title,
            },
        }

        if item.Tone != Tone.Neutral {
            let glyph = switch item.Tone {
                case Tone.Info: ControlGlyphs.Info
                case Tone.Success: ControlGlyphs.CheckCircle
                case Tone.Warning: ControlGlyphs.Warning
                default: ControlGlyphs.Error
            }
            let iconShape = ControlGlyphs.Icon(glyph, 18.0, tokens.ToneColor(item.Tone))
            iconShape.FlexShrink = 0.0
            card.Add(iconShape)
        }

        let body = Column{FlexGrow: 1.0, FlexShrink: 1.0, MinWidth: 0.0, Gap: tokens.Spacing * 0.5,}
        body.Add(Text{Content: item.Title, FontWeight: tokens.LabelFontWeight})
        if let desc = item.Description && !String.IsNullOrWhiteSpace(desc) {
            body.Add(Text{Content: desc, DefaultStyle: tokens.MutedTextDefault, Class: "muted"})
        }
        card.Add(body)

        if let actionLabel = item.ActionLabel && !String.IsNullOrWhiteSpace(actionLabel) {
            card.Add(
                ActionButton{
                    Key: "action",
                    Content: actionLabel,
                    Variant: ButtonVariant.Link,
                    Density: Density.Compact,
                    OnClick: () -> invokeAction(),
                }.Build()
            )
        }

        card.Add(
            Button{
                Key: "close",
                DefaultStyle: tokens.DismissButtonDefault,
                Class: "ghost",
                FlexShrink: 0.0,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Cursor: Cursor.Pointer,
                OnClick: () -> dismiss(),
                Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: "Dismiss"},
                ControlGlyphs.Icon(ControlGlyphs.Close, 16.0),
            }
        )

        return card
    }

    private func onPointerEnter() {
        hovered = true
        pauseTimer()
    }

    private func onPointerLeave() {
        hovered = false
        resumeTimer()
    }

    private func onFocus() {
        focused = true
        pauseTimer()
    }

    private func onBlur() {
        focused = false
        resumeTimer()
    }

    private func invokeAction() {
        Dispatch(Props.OnAction)
        dismiss()
    }

    private func dismiss() {
        if disposed || closing {
            return
        }
        closing = true
        cancelTimer()
        beginExit()
        Dispatch(Props.OnDismiss, Props.Item.Id)
    }

    private func beginExit() {
        if departing || disposed {
            return
        }
        departing = true
        opacity.To(0.0, Motion.Tween(TimeSpan.FromMilliseconds(fadeMs), Easing.EaseOut))
    }

    private func onExitCompleted() {
        if disposed || !departing {
            return
        }
        departing = false
        Dispatch(Props.OnDeparted, Props.Item.Id)
    }

    private func startTimer() {
        if !mounted || disposed || closing || hovered || focused || durationMs <= 0.0 {
            return
        }
        cancelTimer()
        if remainingMs <= 0.0 {
            dismiss()
            return
        }
        startedTicks = Stopwatch.GetTimestamp()
        timer = After(TimeSpan.FromMilliseconds(remainingMs), () -> dismiss())
    }

    private func pauseTimer() {
        if timer == nil {
            return
        }
        let elapsedMs = float64(Stopwatch.GetTimestamp() - startedTicks) * 1000.0 / float64(Stopwatch.Frequency)
        remainingMs = Math.Max(0.0, remainingMs - elapsedMs)
        cancelTimer()
    }

    private func resumeTimer() {
        if !mounted || disposed || closing || hovered || focused || durationMs <= 0.0 {
            return
        }
        startTimer()
    }

    private func cancelTimer() {
        timer?.Dispose()
        timer = nil
    }
}
