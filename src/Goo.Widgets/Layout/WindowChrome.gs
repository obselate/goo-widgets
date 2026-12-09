package Goo.Widgets

import Goo
import System

/// Displays a draggable window titlebar with optional leading, title, trailing, and caption controls.
public data struct WindowChrome {
    private var key string?
    private var handle ElementHandle?
    private var title string?
    private var leading Blob?
    private var trailing Blob?
    private var isMaximized bool?
    private var showMinimize bool?
    private var showMaximize bool?
    private var showClose bool?
    private var enableDoubleClick bool?
    private var onMinimize Callback
    private var onMaximize Callback
    private var onRestore Callback
    private var onClose Callback
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates an empty window chrome bar.
    public init() { }

    /// Creates a window chrome bar with a title and optional leading and trailing slots.
    public init(title string, leading Blob? = nil, trailing Blob? = nil) {
        this.title = title
        this.leading = leading
        this.trailing = trailing
    }

    /// Gets or initializes the reconciliation key for the mounted chrome cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the titlebar root.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the title text displayed in the drag region.
    public prop Title string? {
        get -> title;
        init -> title = value
    }
    /// Gets or initializes optional content placed before the title drag region.
    public prop Leading Blob? {
        get -> leading;
        init -> leading = value
    }
    /// Gets or initializes optional content placed before the window caption controls.
    public prop Trailing Blob? {
        get -> trailing;
        init -> trailing = value
    }
    /// Gets or initializes the explicit maximized state. Nil reads the mounted host window state.
    public prop IsMaximized bool? {
        get -> isMaximized;
        init -> isMaximized = value
    }
    /// Gets or initializes whether the minimize caption button is shown. Nil hides it when native controls overlap.
    public prop ShowMinimize bool? {
        get -> showMinimize;
        init -> showMinimize = value
    }
    /// Gets or initializes whether the maximize or restore button is shown. Nil hides it when native controls overlap.
    public prop ShowMaximize bool? {
        get -> showMaximize;
        init -> showMaximize = value
    }
    /// Gets or initializes whether the close caption button is shown. Nil hides it when native controls overlap.
    public prop ShowClose bool? {
        get -> showClose;
        init -> showClose = value
    }
    /// Gets or initializes whether double-clicking blank titlebar space toggles maximize and restore. Nil defaults to true.
    public prop EnableDoubleClick bool? {
        get -> enableDoubleClick;
        init -> enableDoubleClick = value
    }
    /// Gets or initializes an override callback for the minimize action.
    public prop OnMinimize Callback {
        get -> onMinimize;
        init -> onMinimize = value
    }
    /// Gets or initializes an override callback for the maximize action.
    public prop OnMaximize Callback {
        get -> onMaximize;
        init -> onMaximize = value
    }
    /// Gets or initializes an override callback for the restore action.
    public prop OnRestore Callback {
        get -> onRestore;
        init -> onRestore = value
    }
    /// Gets or initializes an override callback for the close action.
    public prop OnClose Callback {
        get -> onClose;
        init -> onClose = value
    }
    /// Gets or initializes the accessible name override. Nil falls back to Title, then "Window titlebar".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names applied to the chrome root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied through BasedOn on the chrome root.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    shared {
        /// Configures the window so custom chrome replaces the native titlebar. Call before Open.
        public func ReplaceTitlebar(window Window) {
            if OperatingSystem.IsMacOS() {
                window.ContentUnderTitlebar = true
            } else {
                window.Decorated = false
            }
        }
    }

    /// Mounts a stateful window chrome cell for these props.
    public func Build() Blob -> Cell.Mount[WindowChrome, WindowChromeCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget WindowChrome) Blob -> widget.Build()
}

internal class WindowChromeCell : Cell[WindowChrome], IDisposable {
    private let internalHandle ElementHandle = ElementHandle()
    private var subscribedHost Window?
    private var disposed bool

    public init() { }

    protected override func Mounted() {
        if disposed {
            return
        }
        if let host = tryHost() {
            if !Object.ReferenceEquals(subscribedHost, host) {
                if let previous = subscribedHost {
                    previous.StateChanged -= handleStateChanged
                    previous.TitlebarDoubleClicked -= handleTitlebarDoubleClicked
                }
                subscribedHost = host
                host.StateChanged += handleStateChanged
                host.TitlebarDoubleClicked += handleTitlebarDoubleClicked
            }
        }
    }

    protected override func Unmounting() {
        Dispose()
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        if let previous = subscribedHost {
            previous.StateChanged -= handleStateChanged
            previous.TitlebarDoubleClicked -= handleTitlebarDoubleClicked
            subscribedHost = nil
        }
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        let host = tryHost()
        let controls = host?.TitlebarControlsRect
        let isMax = resolveMaximized(host)
        let showMin = props.ShowMinimize ?? (controls == nil)
        let showMax = props.ShowMaximize ?? (controls == nil)
        let showClose = props.ShowClose ?? (controls == nil)
        let effectiveHandle = props.Handle ?? internalHandle

        let root = Row{
            DragsWindow: true,
            Handle: effectiveHandle,
            DefaultStyle: tokens.WindowChromeDefault,
            Class: WidgetStyles.MergeClass("panel", props.Class),
            BasedOn: props.Style,
            OnPointerUp: (e PointerEvent) -> handlePointerUp(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: props.AccessibilityName ?? props.Title ?? "Window titlebar",
            },
        }
        if let rect = controls {
            let baseHeight = Math.Max(36.0, tokens.ControlHeight + tokens.Spacing)
            root.Height = Math.Max(baseHeight, rect.Height)
            root.PaddingStart = rect.X + rect.Width
        }

        if let leading = props.Leading {
            root.Add(leading)
        }
        if let title = props.Title {
            root.Add(
                Text{
                    Content: title,
                    FlexGrow: 1.0,
                    FlexShrink: 1.0,
                    MinWidth: 0.0,
                    TextWrap: TextWrap.NoWrap,
                    TextTrimming: TextTrimming.Ellipsis,
                }
            )
        } else {
            root.Add(Container{FlexGrow: 1.0, MinWidth: 0.0, HitTestSelf: false})
        }
        if let trailing = props.Trailing {
            root.Add(trailing)
        }

        if showMin {
            let minDisabled = props.OnMinimize.IsEmpty && host == nil
            let minClick = !props.OnMinimize.IsEmpty
            ? props.OnMinimize
            : (host != nil ? Callback(() -> minimizeWindow()) : Callback.Empty)
            root.Add(
                buildCaptionButton(
                    "minimize",
                    "Minimize",
                    ControlGlyphs.WindowMinimize,
                    false,
                    false,
                    minDisabled,
                    minClick,
                    tokens
                )
            )
        }

        if showMax {
            let usesHostMax = props.OnMaximize.IsEmpty && props.OnRestore.IsEmpty
            if isMax {
                let restoreDisabled = props.OnRestore.IsEmpty && host == nil
                let restoreClick = !props.OnRestore.IsEmpty
                ? props.OnRestore
                : (host != nil ? Callback(() -> restoreWindow()) : Callback.Empty)
                root.Add(
                    buildCaptionButton(
                        "maximize",
                        "Restore",
                        ControlGlyphs.WindowRestore,
                        false,
                        usesHostMax,
                        restoreDisabled,
                        restoreClick,
                        tokens
                    )
                )
            } else {
                let canHostMax = if let w = host {
                    w.Resizable
                } else {
                    false
                }
                let maxDisabled = props.OnMaximize.IsEmpty && !canHostMax
                let maxClick = !props.OnMaximize.IsEmpty
                ? props.OnMaximize
                : (canHostMax ? Callback(() -> maximizeWindow()) : Callback.Empty)
                root.Add(
                    buildCaptionButton(
                        "maximize",
                        "Maximize",
                        ControlGlyphs.WindowMaximize,
                        false,
                        usesHostMax,
                        maxDisabled,
                        maxClick,
                        tokens
                    )
                )
            }
        }

        if showClose {
            let closeDisabled = props.OnClose.IsEmpty && host == nil
            let closeClick = !props.OnClose.IsEmpty
            ? props.OnClose
            : (host != nil ? Callback(() -> closeWindow()) : Callback.Empty)
            root.Add(
                buildCaptionButton(
                    "close",
                    "Close",
                    ControlGlyphs.Close,
                    true,
                    false,
                    closeDisabled,
                    closeClick,
                    tokens
                )
            )
        }

        return root
    }

    private func buildCaptionButton(
        key string,
        name string,
        glyph VectorPath,
        isClose bool,
        maximizesWindow bool,
        disabled bool,
        onClick Callback,
        tokens WidgetTokens
    ) Button -> Button{
        Key: key,
        DefaultStyle: tokens.WindowCaptionButtonDefault(isClose),
        Class: "ghost",
        BasedOn: tokens.WindowCaptionButtonLayout,
        MaximizesWindow: maximizesWindow,
        Disabled: disabled,
        Focusable: !disabled,
        Cursor: disabled ? Cursor.Default : Cursor.Pointer,
        OnClick: disabled ? Callback.Empty : onClick,
        Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: name},
        ControlGlyphs.Icon(glyph, 14.0),
    }

    private func tryHost() Window? {
        try {
            return Host
        } catch (error InvalidOperationException) {
            return nil
        }
    }

    private func resolveMaximized(host Window?) bool {
        if let explicit = Props.IsMaximized {
            return explicit
        }
        if let w = host {
            return w.State == WindowState.Maximized || w.State == WindowState.Fullscreen
        }
        return false
    }

    private func handleStateChanged(state WindowState) {
        if !disposed {
            Rebuild()
        }
    }

    private func handleTitlebarDoubleClicked(point Point) bool {
        if disposed || !(Props.EnableDoubleClick ?? true) {
            return false
        }
        let handle = Props.Handle ?? internalHandle
        if !handle.IsMounted {
            return false
        }
        let box = handle.BorderBox
        if point.X < box.X || point.X > box.X + box.Width || point.Y < box.Y || point.Y > box.Y + box.Height {
            return false
        }
        return toggleMaximize()
    }

    private func handlePointerUp(e PointerEvent) {
        SkipRebuild()
        if !(Props.EnableDoubleClick ?? true) || e.Button != PointerButton.Primary || e.IsFromInteractiveChild
        || e.ClickCount != 2 {
            return
        }
        let _ = toggleMaximize()
    }

    private func toggleMaximize() bool {
        let host = tryHost()
        if resolveMaximized(host) {
            if !Props.OnRestore.IsEmpty {
                Props.OnRestore.Invoke()
                return true
            }
            if let w = host {
                w.State = WindowState.Normal
                return true
            }
            return false
        }
        if !Props.OnMaximize.IsEmpty {
            Props.OnMaximize.Invoke()
            return true
        }
        if let w = host {
            if w.Resizable {
                w.State = WindowState.Maximized
                return true
            }
        }
        return false
    }

    private func minimizeWindow() {
        SkipRebuild()
        if let w = tryHost() {
            w.State = WindowState.Minimized
        }
    }

    private func maximizeWindow() {
        SkipRebuild()
        if let w = tryHost() {
            if w.Resizable {
                w.State = WindowState.Maximized
            }
        }
    }

    private func restoreWindow() {
        SkipRebuild()
        if let w = tryHost() {
            w.State = WindowState.Normal
        }
    }

    private func closeWindow() {
        SkipRebuild()
        if let w = tryHost() {
            w.RequestClose()
        }
    }
}
