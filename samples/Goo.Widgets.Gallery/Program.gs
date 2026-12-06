package Goo.Widgets.Gallery

import Goo
import Goo.Widgets
import Goo.Widgets.Gallery.Pages.Layout
import Goo.Widgets.Layout
import System.Diagnostics
import System.IO
import System.Threading

func VerifyGallery(registry GalleryRegistry) {
    let gallery = Gallery(registry, 0)
    let window = Window{Title: "Goo Widgets gallery verification", Size: LayoutSize(1100, 800), Root: gallery}
    gallery.AttachWindow(window)
    window.Open()
    try {
        for index in 0 ... registry.Count() {
            gallery.Show(index)
            for frame in 0 ... 5 {
                window.Pump(0.016)
                Thread.Sleep(16)
            }
            Console.WriteLine("PASS: " + registry.CurrentPage(index).Name())
        }
    } finally {
        window.RequestClose()
        window.Pump(0.0)
    }
    if window.IsOpen {
        throw InvalidOperationException("Gallery window did not close.")
    }
}

func RequestedValue(args[]string, option string) string? {
    for index in 0 ... args.Length {
        if args[index] == option {
            if index + 1 >= args.Length || args[index + 1].StartsWith("--") {
                throw ArgumentException(option + " requires a value.")
            }
            return args[index + 1]
        }
    }
    return nil
}

func PumpFrames(window Window, frames int32) {
    for frame in 0 ... frames {
        window.Pump(0.016)
        Thread.Sleep(16)
    }
}

func ScreenshotName(page GalleryPage) string {
    let name = page.GetType().Name
    if name.EndsWith("Page") {
        return name.Substring(0, name.Length - 4)
    }
    return name
}

func GooCliExecutable() string {
    let configured = Environment.GetEnvironmentVariable("GOO_CLI")
    if configured != nil && configured != "" {
        return configured
    }
    let toolName = if OperatingSystem.IsWindows() {
        "goo.exe"
    } else {
        "goo"
    }
    let userTool = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
        ".dotnet",
        "tools",
        toolName
    )
    if File.Exists(userTool) {
        return userTool
    }
    return "goo"
}

func CaptureProcess(path string) Process {
    let executable = GooCliExecutable()
    let info = if Path.GetExtension(executable).Equals(".dll", StringComparison.OrdinalIgnoreCase) {
        let dotnet = ProcessStartInfo("dotnet")
        dotnet.ArgumentList.Add(executable)
        dotnet
    } else {
        ProcessStartInfo(executable)
    }
    info.UseShellExecute = false
    info.ArgumentList.Add("capture")
    info.ArgumentList.Add("--pid")
    info.ArgumentList.Add(Environment.ProcessId.ToString())
    info.ArgumentList.Add("--latest")
    info.ArgumentList.Add("--output")
    info.ArgumentList.Add(path)
    return Process.Start(info) ?? throw InvalidOperationException("Could not start Goo capture.")
}

func CaptureAttempt(window Window, path string) bool {
    using let process = CaptureProcess(path)
    let deadline = Environment.TickCount64 + 15000
    while !process.HasExited {
        window.Pump(0.016)
        Thread.Sleep(16)
        if Environment.TickCount64 > deadline {
            process.Kill()
            process.WaitForExit()
            throw TimeoutException("Goo capture timed out: " + path)
        }
    }
    return process.ExitCode == 0
}

func CaptureWindow(window Window, path string) {
    let temporary = path + ".tmp.png"
    try {
        for attempt in 0 ... 5 {
            if File.Exists(temporary) {
                File.Delete(temporary)
            }
            if CaptureAttempt(window, temporary) {
                File.Move(temporary, path, true)
                return
            }
            PumpFrames(window, 10)
        }
        throw InvalidOperationException("Goo capture failed after retries: " + path)
    } finally {
        if File.Exists(temporary) {
            File.Delete(temporary)
        }
    }
}

func CaptureGallery(registry GalleryRegistry, directory string, requestedPage string?, mode ThemeMode, fullShell bool, rightToLeft bool) {
    Directory.CreateDirectory(directory)
    let first = if requestedPage != nil {
        registry.IndexOf(requestedPage)
    } else {
        0
    }
    let end = if requestedPage != nil {
        first + 1
    } else {
        registry.Count()
    }
    let gallery = Gallery(registry, first, !fullShell)
    gallery.RightToLeft = rightToLeft
    let window = Window{
        Title: "Goo Widgets gallery screenshots",
        Size: LayoutSize(fullShell ? 1280: 1100, 800),
        Root: gallery
    }
    gallery.AttachWindow(window)
    window.ThemeMode = mode
    window.Open()
    try {
        using let diagnostics = DevTools.Attach(window)
        for index in first ... end {
            gallery.Show(index)
            window.Size = LayoutSize(window.Size.Width, float64(800) / window.UiScale)
            PumpFrames(window, 30)
            if !fullShell {
                let card = gallery.CardHandle.BorderBox
                window.Size = LayoutSize(window.Size.Width, float64(int32(Math.Max(420.0, Math.Ceiling(card.Y + card.Height + 41.0)))) / window.UiScale)
                PumpFrames(window, 30)
            }
            let page = registry.CurrentPage(index)
            let path = Path.Combine(directory, ScreenshotName(page) + ".png")
            CaptureWindow(window, path)
            Console.WriteLine("CAPTURED: " + path)
        }
    } finally {
        window.RequestClose()
        window.Pump(0.0)
    }
    if window.IsOpen {
        throw InvalidOperationException("Gallery screenshot window did not close.")
    }
}

class Spotlight(Page GalleryPage) : Cell {
    public override func Build() Blob -> Container{
        Width: Percent(100.0),
        Height: Percent(100.0),
        Padding: 24.0,
        Gap: 20.0,
        BackgroundColor: Color.Parse("#09090b"),
        FlexDirection: FlexDirection.Column,
        Container{
            FlexDirection: FlexDirection.Column,
            Gap: 4.0,
            Text{Content: "Goo Widgets", FontSize: 26.0, FontWeight: 700, Color: Color.Parse("#fafafa")},
            Text{Content: Page.Name(), FontSize: 14.0, Color: Color.Parse("#a1a1aa")},
        },
        Container{FlexGrow: 1.0, AlignItems: AlignItems.Center, JustifyContent: JustifyContent.Center, Page.Build(),},
    }
}

func SpotlightWidth(page GalleryPage) int32 {
    if page.Name() == "Color picker" {
        return 600
    }
    if page.Name() == "Checkbox" {
        return 640
    }
    if page.Name() == "Slider" {
        return 640
    }
    return 800
}

func SpotlightHeight(page GalleryPage) int32 {
    if page.Name() == "Color picker" {
        return 560
    }
    if page.Name() == "Checkbox" {
        return 220
    }
    if page.Name() == "Slider" {
        return 430
    }
    return 600
}

func CaptureSpotlight(registry GalleryRegistry, directory string, requestedPage string) {
    Directory.CreateDirectory(directory)
    let page = registry.CurrentPage(registry.IndexOf(requestedPage))
    let width = SpotlightWidth(page)
    let height = SpotlightHeight(page)
    let window = Window{
        Title: "Goo Widgets spotlight: " + page.Name(),
        Size: LayoutSize(width, height),
        Root: Spotlight(page),
    }
    window.Theme = GalleryTheme.Default()
    window.ThemeMode = ThemeMode.Dark
    window.Open()
    try {
        using let diagnostics = DevTools.Attach(window)
        PumpFrames(window, 30)
        let path = Path.Combine(directory, ScreenshotName(page) + ".png")
        CaptureWindow(window, path)
        Console.WriteLine("CAPTURED: " + path)
    } finally {
        window.RequestClose()
        window.Pump(0.0)
    }
    if window.IsOpen {
        throw InvalidOperationException("Spotlight screenshot window did not close.")
    }
}

func Main(args[]string) {
    let font = File.ReadAllBytes(Path.Combine(AppContext.BaseDirectory, "Fonts", "VendSans.ttf"))
    using let regular = FontSource("Vend Sans", 400, false, font, 0u, []FontVariation{FontVariation("wght", 400.0F)})
    using let medium = FontSource("Vend Sans", 500, false, font, 0u, []FontVariation{FontVariation("wght", 500.0F)})
    using let semibold = FontSource("Vend Sans", 600, false, font, 0u, []FontVariation{FontVariation("wght", 600.0F)})
    regular.Register()
    medium.Register()
    semibold.Register()
    let registry = CreateRegistry()
    if args.Length == 1 && args[0] == "--verify" {
        VerifyGallery(registry)
        return
    }
    let requestedPage = RequestedValue(args, "--page")
    let appearance = RequestedValue(args, "--theme")
    let mode = appearance == "light" ? ThemeMode.Light: ThemeMode.Dark
    let rightToLeft = Array.IndexOf(args, "--rtl") >= 0
    if Array.IndexOf(args, "--glass") >= 0 {
        Application.Configure("Goo Widgets Gallery", "0.1.0", "com.obselate.goo-widgets.gallery")
        let shell = GlassShell()
        let window = Window{Title: "Goo Widgets glass", Size: LayoutSize(1200, 760), Root: shell}
        shell.Host = window
        WindowChrome.ReplaceTitlebar(window)
        let glass = mode == ThemeMode.Light ? GalleryTheme.BoneGlass(): GalleryTheme.InkGlass()
        window.Theme = appearance == "native" ? GalleryTheme.Native(): glass
        window.ThemeMode = mode
        Application.Run(window)
        return
    }
    if let directory = RequestedValue(args, "--shell-screenshots") {
        Application.Configure("Goo Widgets Gallery", "0.9.0", "com.obselate.goo-widgets.gallery")
        CaptureGallery(registry, directory, requestedPage, mode, true, rightToLeft)
        return
    }
    if let spotlightDirectory = RequestedValue(args, "--spotlight") {
        if let title = requestedPage {
            Application.Configure("Goo Widgets Gallery", "0.1.0", "com.obselate.goo-widgets.gallery")
            CaptureSpotlight(registry, spotlightDirectory, title)
            return
        }
        throw ArgumentException("--spotlight requires --page.")
    }
    if let screenshotDirectory = RequestedValue(args, "--screenshots") {
        Application.Configure("Goo Widgets Gallery", "0.1.0", "com.obselate.goo-widgets.gallery")
        CaptureGallery(registry, screenshotDirectory, requestedPage, mode, false, rightToLeft)
        return
    }
    var initialIndex int32
    if let title = requestedPage {
        initialIndex = registry.IndexOf(title)
    }
    Application.Configure("Goo Widgets Gallery", "0.1.0", "com.obselate.goo-widgets.gallery")
    let gallery = Gallery(registry, initialIndex)
    gallery.RightToLeft = rightToLeft
    let window = Window{
        Title: "Goo Widgets Gallery", Size: LayoutSize(1440, 900), MinSize: LayoutSize(960, 640), Root: gallery,
        IconPng: File.ReadAllBytes(Path.Combine(AppContext.BaseDirectory, "Assets", "GooMark.png"))
    }
    gallery.AttachWindow(window)
    window.ThemeMode = mode
    Application.Run(window)
}
