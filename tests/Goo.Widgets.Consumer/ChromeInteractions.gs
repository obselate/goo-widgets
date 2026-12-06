package Goo.Widgets.Consumer

import Goo
import Goo.Widgets
import Goo.Widgets.Icons
import Goo.Widgets.Layout
import Goo.Widgets.Navigation
import Hexa.NET.SDL3
import Microsoft.Win32.SafeHandles
import System
import System.Collections.Generic
import System.IO
import System.Threading
import System.Threading.Tasks

func ChromeContractControl(
    input WindowChrome,
    command WindowChromeAction,
    content Blob,
    action Action?, prepared Button) {
    prepared.Accessibility = Accessibility{Description: "Custom control"}
    prepared.Children.Clear()
    prepared.Children.Add(Text{Content: "wrong"})
}

func ChromeContractRoot(input WindowChrome, children[]Blob, prepared Container) {
    prepared.OnPointerDown = (e PointerEvent) -> { }
    prepared.Children = children
}

func WindowChromeContracts() {
    for input in []WindowChrome{
        WindowChrome{ConfigureControl: (input, command, content, action, control) -> control.OnClick = () -> {}},
        WindowChrome{ConfigureRoot: (input, children, root) -> root.Focusable = true},
    } {
        var rejected = false
        try { input.Build() }
        catch (error InvalidOperationException) {
            rejected = error.Message.StartsWith("WindowChrome owns ")
        }
        Require(rejected, "Chrome accepted a change to a widget-owned field")
    }
    let row = (WindowChrome{ConfigureRoot: ChromeContractRoot, ConfigureControl: ChromeContractControl}.Build() as Container)!!
    Require(
        !row.Focusable && row.Children.Count == 4,
        "Chrome changed the factory child order or became a focusable drag region"
    )
    Require(row.OnPointerDown != nil, "Stateless chrome discarded the root factory's pointer handler")
    for child in row.Children {
        if child is Button {
            Require(
                child.Disabled &&
                    !child.Focusable &&
                    child.OnClick == nil &&
                    child
                    .Accessibility
                    ?.Role == AccessibilityRole.Button && child.Accessibility?.Description == "Custom control",
                "A custom chrome control bypassed action availability or semantics"
            )
            Require(
                child.Children.Count == 1 && child.Children[0] is Text,
                "Chrome discarded the configured control content"
            )
        }
    }
}

internal class ChromePaintHost : Cell {
    internal let Stock ElementHandle = ElementHandle()
    internal let Custom ElementHandle = ElementHandle()

    public override func Build() Blob {
        let root = Container{Width: Percent(100), Height: Percent(100)}
        for custom in []bool{false, true} {
            var chrome = WindowChrome{
                ShowMinimize: false,
                ShowMaximize: false,
                OnClose: () -> { },
                Height: 40.0,
                ControlWidth: 48.0,
                BackgroundColor: Color.Rgb(32, 32, 32),
                ControlColor: Color.White,
                CloseHoverBackgroundColor: Color.Rgb(255, 128, 192),
                ConfigureRoot: (input WindowChrome, children []Blob, prepared Container) -> {
                    prepared.Handle = custom ? Custom: Stock
                    prepared.Height = input.Height!!
                    prepared.FlexDirection = FlexDirection.Row
                    prepared.AlignItems = AlignItems.Center
                    prepared.BackgroundColor = input.BackgroundColor!!
                },
            }
            if custom {
                chrome.CreateControlContent = (input WindowChrome, command WindowChromeAction) ->
                    MaterialIcons.Create("close", 18.0, Color.Rgb(0, 128, 255))
            }
            root.Children.Add(chrome.Build())
        }
        return root
    }
}

func ChromePaint(window Window, row ElementHandle, foreground Color, background Color) {
    let image = ThemeCapture(window)
    let box = row.BorderBox
    let closeX = box.X + box.Width - 48.0
    Require(
        ThemePoint(image, window, closeX + 24.0, box.Y + box.Height / 2.0, foreground)
        && ThemePoint(image, window, closeX + 3.0, box.Y + 3.0, background),
        "Chrome painted the wrong icon foreground or control background."
    )
}

func ChromePaintInteractions() {
    let host = ChromePaintHost()
    let window = Window{Title: "Chrome icon paint verification", Size: LayoutSize(320, 200), Root: host}
    let inkOnAccent = Theme{BasedOn: ConsumerThemes.Ink(), FrameTheme: SystemTheme.Dark}
    inkOnAccent.SetColor("on-accent", Color.Black)
    ConsumerThemes.Attach(window, inkOnAccent)
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 15)
        let id = OnlyNativeWindow()
        let normal = Color.Rgb(32, 32, 32)
        let hover = Color.Rgb(255, 128, 192)
        let custom = Color.Rgb(0, 128, 255)
        MouseMove(id, 5.0F, 150.0F)
        PumpFrames(window, 3)
        ChromePaint(window, host.Stock, Color.White, normal)
        ChromePaint(window, host.Custom, custom, normal)
        for row in []ElementHandle{host.Stock, host.Custom} {
            let box = row.BorderBox
            MouseMove(id, float32(box.X + box.Width - 45.0), float32(box.Y + 3.0))
            PumpFrames(window, 3)
            ChromePaint(window, row, row == host.Stock ? Color.Black: custom, hover)
            CaptureIssueProof(window, row == host.Stock ? "chrome-stock-hover": "chrome-custom-hover")
            MouseMove(id, 5.0F, 150.0F)
            PumpFrames(window, 3)
            ChromePaint(window, row, row == host.Stock ? Color.White: custom, normal)
        }
        CaptureIssueProof(window, "chrome-hover-reset")
        Console.WriteLine("PASS captured chrome normal tint, black close icon on pink, hover reset and custom tint")
    })
}

internal class ChromeHost : Cell {
    internal var Host Window?
    internal var OverrideActions bool = true
    internal var NativeBinding bool = true
    internal var EnableDoubleClick bool = true
    internal var ShowChrome bool = true
    internal var Commands int32
    internal var EmbeddedClicks int32
    internal var MenuFactories int32
    internal var LastCommand string = "Ready"
    internal var MenuInput MenuInput
    internal let Blank ElementHandle = ElementHandle()
    internal let Embedded ElementHandle = ElementHandle()
    internal let BodyButton ElementHandle = ElementHandle()
    internal let Overlay ElementHandle = ElementHandle()
    internal let Controls Dictionary[WindowChromeAction, Button] = Dictionary[WindowChromeAction, Button]()
    private func Minimize() {
        LastCommand = "Minimize callback"
        Commands++
        Rebuild()
    }

    private func Maximize() {
        Host!!.State = WindowState.Maximized
        LastCommand = "Maximize callback"
        Commands++
        Rebuild()
    }

    private func Restore() {
        Host!!.State = WindowState.Normal
        LastCommand = "Restore callback"
        Commands++
        Rebuild()
    }

    private func Close() {
        LastCommand = "Close callback"
        Commands++
        Rebuild()
    }

    private func Control(input WindowChrome, command WindowChromeAction, content Blob, action Action?, button Button) {
        button.Handle = ElementHandle()
        button.Width = input.ControlWidth!!
        button.Height = input.Height!!
        button.Padding = 0.0
        button.BackgroundColor = Color.Transparent
        button.AlignItems = AlignItems.Center
        button.JustifyContent = JustifyContent.Center
        button.Children.Clear()
        button.Children.Add(Text{Content: "Custom control"})
        Controls[command] = button
    }

    private func Root(input WindowChrome, children[]Blob, prepared Container) {
        children[1].Handle = Blank
        prepared.Height = input.Height!!
        prepared.FlexDirection = FlexDirection.Row
        prepared.AlignItems = AlignItems.Center
        prepared.BackgroundColor = Color.Parse("#18181b")
        prepared.Children = children
    }

    private func Menu(input WindowChrome, prepared MenuInput) MenuInput {
        MenuFactories++
        MenuInput = prepared
        return prepared with{Width = 225.0}
    }

    public override func Build() Blob {
        let root = Container{
            Handle: Overlay,
            Width: Percent(100),
            Height: Percent(100),
            BackgroundColor: Color.Parse("#101216"),
            Color: Color.Parse("#e4e4e7")
        }
        if ShowChrome {
            let window = Host!!
            var chromeInput = WindowChrome{
                OverlayHost: Overlay,
                EnableDoubleClick: EnableDoubleClick,
                EnableContextMenu: true,
                Height: 40.0,
                ControlWidth: 48.0,
                ConfigureRoot: Root,
                ConfigureControl: Control,
                CreateMenu: Menu,
                LeadingContent: Container{
                    FlexDirection: FlexDirection.Row,
                    AlignItems: AlignItems.Center,
                    Gap: 20.0,
                    Padding: Edges{Left: 12.0},
                    Text{Content: "Window chrome", FontSize: 14.0},
                    Button{
                        Handle: Embedded,
                        Width: 120.0,
                        Height: 28.0,
                        BackgroundColor: Color.Parse("#373044"),
                        OnClick: () -> {
                            EmbeddedClicks++
                            Rebuild()
                        },
                        Text{Content: "Embedded control", FontSize: 12.0}
                    }
                },
            }
            if NativeBinding {
                chromeInput.Host = window
            } else {
                chromeInput.IsMaximized = window.State == WindowState.Maximized
            }
            if OverrideActions {
                chromeInput.OnMinimize = Minimize
                chromeInput.OnMaximize = Maximize
                chromeInput.OnRestore = Restore
                chromeInput.OnClose = Close
            }
            let chrome = chromeInput.Build()
            chrome.Key = "chrome"
            root.Children.Add(chrome)
        }
        root.Children.Add(
            Container{
                Key: "body",
                FlexGrow: 1.0,
                AlignItems: AlignItems.Center,
                JustifyContent: JustifyContent.Center,
                Gap: 18.0,
                Text{Content: Host?.State.ToString() ?? "Normal", FontSize: 36.0, FontWeight: 700.0},
                Text{
                    Content: LastCommand + " · embedded: " + EmbeddedClicks.ToString(),
                    FontSize: 18.0,
                    Color: Color.Parse("#a5b4fc")
                },
                Button{
                    Handle: BodyButton,
                    Width: 160.0,
                    Height: 36.0,
                    BackgroundColor: Color.Parse("#27272a"),
                    Text{Content: "Body focus target"}
                }
            }
        )
        return root
    }
}

func ChromeSeat(command string) {
    Require(
        Environment.GetEnvironmentVariable("WAYLAND_DISPLAY") == "goo-widgets",
        "Chrome native input requires the isolated compositor"
    )
    let input = Environment.GetEnvironmentVariable("GOO_WIDGET_INPUT_COMMAND_FD")
    let output = Environment.GetEnvironmentVariable("GOO_WIDGET_INPUT_ACK_FD")
    Require(input != nil && output != nil, "Chrome native input seat is missing")
    using let writer = StreamWriter(FileStream(SafeFileHandle(nint(Int32.Parse(input!!)), false), FileAccess.Write))
    using let reader = StreamReader(FileStream(SafeFileHandle(nint(Int32.Parse(output!!)), false), FileAccess.Read))
    writer.WriteLine(command)
    writer.Flush()
    Require(reader.ReadLine() == "ok", "Native input seat rejected a command")
}

func ChromeNativeDoubleClick(window Window) {
    ChromeSeat("move 600 20")
    PumpFrames(window, 1)
    let sender = Task.Run(
        () -> {
            for click in 0 ... 2 {
                ChromeSeat("button 272 1")
                Thread.Sleep(40)
                ChromeSeat("button 272 0")
                Thread.Sleep(70)
            }
        }
    )
    while !sender.IsCompleted {
        window.Pump(0.016)
    }
    sender.GetAwaiter().GetResult()
    PumpFrames(window, 10)
}

func ChromeInteractions() {
    RunContracts(WindowChromeContracts)
    let host = ChromeHost()
    let semantics = SearchListSemantics()
    let window = Window{
        Title: "Window chrome verification",
        Size: LayoutSize(1400, 900),
        Decorated: false,
        Root: host,
        AccessibilityAdapter: semantics
    }
    host.Host = window
    window.StateChanged += (state WindowState) -> host.Rebuild()
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 25)
        let id = OnlyNativeWindow()
        Require(
            host.Blank.IsMounted && host.Embedded.IsMounted && host.Controls.Count == 3,
            "Custom chrome root lost its required children"
        )
        Require(window.State == WindowState.Normal, "Chrome fixture did not start normal")
        Require(window.RequestActivation() == WindowOperationResult.Accepted, "Chrome activation request failed")
        WaitVirtual(window, () -> window.IsVisible && window.IsFocused)
        ChromeSeat("move 200 20")
        PumpFrames(window, 3)
        ChromeSeat("button 272 1")
        PumpFrames(window, 3)
        ChromeSeat("button 272 0")
        PumpFrames(window, 8)
        if host.EmbeddedClicks != 1 || host.Commands != 0 {
            throw InvalidOperationException(
                "Native embedded input failed: EmbeddedClicks=" + host.EmbeddedClicks.ToString()
                + ", Commands=" + host.Commands.ToString() + ", EmbeddedBounds=" + host.Embedded.BorderBox.ToString()
                + ", RootBounds=" + host.Overlay.BorderBox.ToString()
                + ", IsVisible=" + window.IsVisible.ToString() + ", IsFocused=" + window.IsFocused.ToString()
            )
        }
        host.EmbeddedClicks = 0
        host.Rebuild()
        PumpFrames(window, 5)
        CaptureIssueProof(window, "chrome-initial")
        ChromeNativeDoubleClick(window)
        Require(
            window.State == WindowState.Maximized && host.Commands == 1 && host.LastCommand == "Maximize callback",
            "Native titlebar double-click did not use the maximize override"
        )
        CaptureIssueProof(window, "chrome-maximized")
        ChromeNativeDoubleClick(window)
        Require(
            window.State == WindowState.Normal && host.Commands == 2 && host.LastCommand == "Restore callback",
            "Native titlebar double-click did not restore through the callback"
        )
        CaptureIssueProof(window, "chrome-normal")
        CompositeClick(window, host.Embedded)
        CompositeClick(window, host.Embedded)
        Require(
            host.EmbeddedClicks == 2 && host.Commands == 2 && window.State == WindowState.Normal,
            "Embedded titlebar clicks triggered the blank gesture"
        )
        CompositeClick(window, host.Controls[WindowChromeAction.Maximize].Handle!!)
        PumpFrames(window, 25)
        Require(
            window.State == WindowState.Maximized && host.Commands == 3,
            "Custom maximize control bypassed the resolved callback"
        )
        CompositeClick(window, host.Controls[WindowChromeAction.Restore].Handle!!)
        PumpFrames(window, 25)
        Require(window.State == WindowState.Normal && host.Commands == 4, "Custom restore control failed")
        Require(host.Embedded.Focus(), "Embedded titlebar control could not focus")
        SelectorKey(id, SDLScancode.F10, SDLKeymod.Shift)
        PumpFrames(window, 20)
        let menu = FindSemantics(semantics.Tree?.Root, "Window commands")
        Require(
            menu != nil &&
                host
                .MenuInput
                .Open &&
                host
                .MenuInput
                .Items!![0].Disabled &&
                !host
                .MenuInput
                .Items!![2].Disabled,
            "Keyboard window menu did not reflect normal-state actions"
        )
        CaptureIssueProof(window, "chrome-keyboard-menu")
        SendKey(id, SDLScancode.Escape)
        PumpFrames(window, 12)
        Require(
            !host.MenuInput.Open && OverlayFocus(semantics, "Embedded control"),
            "Window menu dismissal did not restore focus"
        )
        ChromeSeat("move 600 20")
        PumpFrames(window, 3)
        ChromeSeat("button 273 1")
        PumpFrames(window, 3)
        ChromeSeat("button 273 0")
        PumpFrames(window, 20)
        Require(
            host.MenuInput.Open && host.MenuInput.WindowPoint != nil,
            "Native right-click did not open a pointer-positioned command menu"
        )
        CaptureIssueProof(window, "chrome-pointer-menu")
        SendKey(id, SDLScancode.End)
        SendKey(id, SDLScancode.Return)
        PumpFrames(window, 15)
        Require(
            !host.MenuInput.Open && host.LastCommand == "Close callback" && host.Commands == 5 && window.IsOpen,
            "Window command menu bypassed the close override or failed dismissal"
        )
        host.OverrideActions = false
        host.Rebuild()
        PumpFrames(window, 10)
        ChromeNativeDoubleClick(window)
        Require(
            window.State == WindowState.Maximized && host.Commands == 5,
            "Native titlebar host default did not maximize"
        )
        Require(host.Embedded.Focus(), "Maximized chrome control could not focus")
        SendKey(id, SDLScancode.Application)
        PumpFrames(window, 20)
        Require(
            host.MenuInput.Open && !host.MenuInput.Items!![0].Disabled && host.MenuInput.Items!![2].Disabled,
            "Menu key did not open maximized-state commands"
        )
        CaptureIssueProof(window, "chrome-maximized-menu")
        let body = host.BodyButton.BorderBox
        ChromeSeat(
            "move " + int32(body.X + body.Width / 2.0).ToString()
            + " " + int32(body.Y + body.Height / 2.0).ToString()
        )
        PumpFrames(window, 3)
        ChromeSeat("button 272 1")
        PumpFrames(window, 3)
        ChromeSeat("button 272 0")
        PumpFrames(window, 12)
        Require(!host.MenuInput.Open, "Window menu outside-click dismissal failed")
        Require(!OverlayFocus(semantics, "Embedded control"), "Window menu outside-click restored trigger focus")
        ChromeNativeDoubleClick(window)
        Require(
            window.State == WindowState.Normal && host.Commands == 5,
            "Native titlebar host default did not restore"
        )
        host.OverrideActions = true
        host.EnableDoubleClick = false
        host.Rebuild()
        PumpFrames(window, 10)
        let before = host.Commands
        ChromeNativeDoubleClick(window)
        Require(host.Commands == before, "Disabled custom double-click handling invoked an override")
        window.State = WindowState.Normal
        PumpFrames(window, 20)
        host.ShowChrome = false
        host.Rebuild()
        PumpFrames(window, 15)
        Require(!host.Blank.IsMounted && host.BodyButton.Focus(), "Chrome removal retained a menu focus scope")
    })
    ChromeCallbackInteractions()
    ChromePaintInteractions()
    Console.WriteLine(
        "PASS: native titlebar double-click/default/override, custom controls, embedded input, native pointer and keyboard menus, state transitions, focus restoration and removal"
    )
}

func ChromeCallbackInteractions() {
    let host = ChromeHost{NativeBinding: false}
    let window = Window{Title: "Callback-only chrome verification", Size: LayoutSize(1000, 640), Root: host}
    host.Host = window
    window.StateChanged += (state WindowState) -> host.Rebuild()
    RunNativeWindow(window, () -> {
        window.Open()
        PumpFrames(window, 20)
        Require(host.Blank.IsMounted, "Callback-only chrome failed before overlay bounds were measured")
        let id = OnlyNativeWindow()
        let box = host.Blank.BorderBox
        let x = float32(box.X + box.Width * 0.5)
        let y = float32(box.Y + box.Height * 0.5)
        MouseMove(id, x, y)
        for click in 0 ... 2 {
            MouseButton(id, x, y, true)
            MouseButton(id, x, y, false)
        }
        PumpFrames(window, 20)
        Require(
            host.Commands == 1 && window.State == WindowState.Maximized,
            "Callback-only chrome did not use the shared pointer click count"
        )
        Require(host.Embedded.Focus(), "Callback-only embedded control could not focus")
        SendKey(id, SDLScancode.Application)
        PumpFrames(window, 15)
        Require(
            host.MenuInput.Open && host.MenuInput.Viewport?.Width > 0.0,
            "Callback-only chrome menu did not use measured overlay bounds"
        )
        CaptureIssueProof(window, "chrome-callback-menu")
        SendKey(id, SDLScancode.Escape)
        PumpFrames(window, 10)
        Require(!host.MenuInput.Open, "Callback-only menu did not dismiss")
    })
}
